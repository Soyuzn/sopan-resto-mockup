"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { orderKey, useCart, type Order } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import { mapsLink } from "./DeliveryMap";
import { IconCheck } from "./icons";
import { btnPrimary, btnSecondary, card } from "./ui";

function waMessage(o: Order, restaurant: string) {
  return [
    `Halo ${restaurant}, saya ${o.name} mau pesan (No. ${o.number}):`,
    ...o.lines.map((l) => `- ${l.qty}x ${l.name}${l.variant ? ` (${l.variant})` : ""} ${rupiah(l.qty * l.price)}`),
    o.discount ? `Diskon promo: -${rupiah(o.discount)}` : "",
    `Total: ${rupiah(o.total)}`,
    `Tipe: ${o.type}`,
    o.branch ? `Cabang: ${o.branch}` : "",
    o.shipping !== undefined ? `Ongkir: ${rupiah(o.shipping)}` : "",
    o.processNote ? `Dipesan saat toko tutup, mohon diproses ${o.processNote}.` : "",
    o.type === "Antar" ? `Alamat: ${o.address}${o.addressDetail ? ` (${o.addressDetail})` : ""}` : "",
    o.type === "Antar" && o.pin ? `Titik lokasi: ${mapsLink(o.pin)}` : "",
    o.note ? `Catatan: ${o.note}` : "",
    `Bayar: ${o.payment}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// Figma "Clean / Confirmation / Desktop" (3895:2494) plus WhatsApp handoff and a mock payment block.
export default function Confirmation({ restaurant, whatsapp }: { restaurant: string; whatsapp: string }) {
  const { slug, base } = useCart();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    try {
      setOrder(JSON.parse(localStorage.getItem(orderKey(slug)) ?? "null"));
    } catch {
      setOrder(null);
    }
  }, [slug]);

  if (order === undefined) return null;
  if (!order) {
    return (
      <div className={`${card} flex flex-col items-start gap-4`}>
        <p className="text-muted">Belum ada pesanan.</p>
        <Link href={base} className={btnPrimary}>
          Lihat menu
        </Link>
      </div>
    );
  }

  return (
    <div className={`${card} rise flex flex-col gap-5 md:p-10`}>
      <div>
        <span className="pop flex size-14 items-center justify-center rounded-full bg-brand text-onbrand" aria-hidden>
          <IconCheck className="size-7" />
        </span>
        <h1 className="mt-4 font-display text-[34px] leading-[42px]">Pesananmu diterima!</h1>
        <p className="mt-1 text-sm font-semibold">
          {order.number} · {restaurant}
        </p>
        <p className="mt-1 text-sm text-muted">{order.processNote ? `Toko sedang tutup, pesananmu diproses ${order.processNote}.` : "Dapur sedang menyiapkan makananmu."}</p>
      </div>

      <ul className="divide-y divide-line/60 border-y border-line/60">
        {order.lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 py-3 text-sm">
            <Image src={l.image} alt="" width={48} height={48} className="size-12 shrink-0 rounded-[4px] object-cover" />
            <span className="flex-1">
              {l.name} <span className="text-muted">× {l.qty}</span>
              {l.variant && <span className="block text-xs text-muted">{l.variant}</span>}
            </span>
            <span className="shrink-0">{rupiah(l.qty * l.price)}</span>
          </li>
        ))}
      </ul>
      {order.discount > 0 && (
        <div className="flex justify-between text-sm">
          <span className="text-muted">Diskon promo</span>
          <span className="text-brand">-{rupiah(order.discount)}</span>
        </div>
      )}
      {order.shipping !== undefined && (
        <div className="flex justify-between text-sm">
          <span className="text-muted">Ongkir{order.branch ? ` dari ${order.branch}` : ""}</span>
          <span>{rupiah(order.shipping)}</span>
        </div>
      )}
      {order.shipping === undefined && order.branch && (
        <div className="flex justify-between text-sm">
          <span className="text-muted">Cabang</span>
          <span>{order.branch}</span>
        </div>
      )}
      <div className="flex items-baseline justify-between">
        <span className="font-semibold">Total</span>
        <span className="font-display text-[28px] text-brand">{rupiah(order.total)}</span>
      </div>

      <div className="flex items-center gap-4 border border-line bg-page p-4">
        {order.payment === "QRIS" && (
          // A QR is always black on white, whatever the template's colors.
          <div aria-hidden className="grid size-20 shrink-0 grid-cols-5 gap-0.5 border border-line bg-white p-1.5">
            {Array.from({ length: 25 }, (_, i) => (
              <span key={i} className={(i * 7) % 3 === 0 || [0, 4, 20].includes(i) ? "bg-black" : ""} />
            ))}
          </div>
        )}
        <div className="text-sm">
          <p className="font-semibold">Bayar via {order.payment}</p>
          <p className="text-muted">
            {order.payment === "QRIS" ? "Contoh QRIS, tidak bisa dipindai." : "Nomor rekening dikirim resto lewat WhatsApp."}
          </p>
        </div>
      </div>

      <p className="text-xs text-muted">Ini simulasi pemesanan. Tidak ada pembayaran atau pengiriman sungguhan.</p>
      <div className="flex flex-col gap-3 md:flex-row">
        <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage(order, restaurant))}`} target="_blank" rel="noopener" className={`${btnPrimary} md:w-auto`}>
          Hubungi via WhatsApp
        </a>
        <Link href={base} className={btnSecondary}>
          Kembali ke menu
        </Link>
      </div>
    </div>
  );
}
