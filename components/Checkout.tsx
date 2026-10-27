"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { orderKey, useCart, type Order } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import DeliveryMap from "./DeliveryMap";
import { IconBag, IconBike, IconCard, IconCheck, IconDine } from "./icons";
import PromoBanner from "./PromoBanner";
import QtyStepper from "./QtyStepper";
import Reveal from "./Reveal";
import { btnPrimary, card, field } from "./ui";

// Antar first and default, like the delivery apps leads compare us with.
const TYPES = [
  { id: "Antar", hint: "Ongkir dikonfirmasi resto", Icon: IconBike },
  { id: "Ambil sendiri", hint: "Tanpa ongkir", Icon: IconBag },
  { id: "Makan di tempat", hint: "Pesan sekarang, makan di resto", Icon: IconDine },
];
const PAYMENTS = [
  { id: "QRIS", hint: "Scan dari aplikasi bank atau e-wallet" },
  { id: "Transfer bank", hint: "Nomor rekening dikirim resto lewat WhatsApp" },
];

function orderNumber(name: string) {
  const initials = name.split(/\s+/).map((w) => w[0]).join("").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "SP";
  return `${initials}-${Math.floor(1000 + Math.random() * 9000)}`;
}

const labelText = "text-xs font-bold tracking-[0.08em] text-muted uppercase";
const sectionLabel = `mb-4 ${labelText}`;
const label = "mb-1.5 block text-sm font-semibold";

// Layout from the SONAR checkout reference (Figma 3895:2077 + Bakmi Bintang Gading screenshot), in Sofra tokens:
// form sections on the left, sticky payment summary on the right, order list with photos.
export default function Checkout({ restaurantName, restaurantAddress }: { restaurantName: string; restaurantAddress: string }) {
  const { lines, subtotal, discount, total, slug, clear, ready, setQty } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", type: TYPES[0].id, pin: "", address: "", addressDetail: "", note: "", payment: PAYMENTS[0].id });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (!ready || submitted) return null;
  if (lines.length === 0) {
    return (
      <div className={`${card} flex flex-col items-start gap-4`}>
        <p className="text-muted">Keranjang masih kosong. Pilih menu dulu, ya.</p>
        <Link href={`/r/${slug}`} className={btnPrimary}>
          Lihat menu
        </Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    // Same order as the fields on screen, so focus lands on the first error.
    if (form.type === "Antar" && !form.address.trim()) err.address = "Alamat wajib diisi untuk pesanan antar.";
    if (!form.name.trim()) err.name = "Nama wajib diisi.";
    if (!/^(\+?62|0)8\d{7,12}$/.test(form.phone.replace(/[\s-]/g, ""))) err.phone = "Isi nomor WhatsApp yang valid, misal 0812 3456 7890.";
    setErrors(err);
    if (Object.keys(err).length) return document.getElementById(Object.keys(err)[0])?.focus();
    const order: Order = { ...form, number: orderNumber(restaurantName), lines, subtotal, discount, total };
    try {
      localStorage.setItem(orderKey(slug), JSON.stringify(order));
    } catch {}
    setSubmitted(true);
    clear();
    router.push(`/r/${slug}/konfirmasi`);
  };

  const error = (k: string) =>
    errors[k] && (
      <p role="alert" className="mt-1.5 text-sm text-[#f28b82]">
        {errors[k]}
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-4 pb-24 md:grid-cols-[1fr_400px] md:gap-6 md:pb-0 lg:grid-cols-[1fr_440px]">
      <div className="flex flex-col gap-4">
        <Reveal className={card}>
          <h2 className={sectionLabel}>Cara terima pesanan</h2>
          <div role="radiogroup" aria-label="Tipe pesanan" className="grid gap-2 sm:grid-cols-3">
            {TYPES.map(({ id, hint, Icon }) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={form.type === id}
                onClick={() => setForm((f) => ({ ...f, type: id }))}
                className={`press flex items-start gap-3 border px-4 py-3 text-left transition-colors ${form.type === id ? "border-brand bg-brand/10" : "border-line bg-page hover:border-muted"}`}
              >
                <Icon className={`mt-0.5 shrink-0 ${form.type === id ? "text-brand" : "text-muted"}`} />
                <span>
                  <span className="block text-sm font-bold">{id}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </span>
              </button>
            ))}
          </div>

          {form.type === "Antar" && (
            <div className="mt-5 flex flex-col gap-4">
              <DeliveryMap
                fallback={restaurantAddress}
                pin={form.pin}
                // A searched place also fills Alamat lengkap when it's still empty.
                onPin={(pin, place) => setForm((f) => ({ ...f, pin, address: f.address || place || "" }))}
              />
              <div>
                <label htmlFor="address" className={label}>
                  Alamat lengkap
                </label>
                <textarea id="address" rows={3} value={form.address} onChange={set("address")} className={field} placeholder="Nama jalan, nomor rumah, kelurahan, kota" />
                {error("address")}
              </div>
              <div>
                <label htmlFor="addressDetail" className={label}>
                  Detail untuk kurir <span className="font-normal text-muted">(opsional)</span>
                </label>
                <input id="addressDetail" value={form.addressDetail} onChange={set("addressDetail")} className={field} placeholder="Blok, warna pagar, patokan" />
              </div>
              <p className="text-xs text-muted">Ongkir dan kurir dikonfirmasi resto lewat WhatsApp setelah pesanan masuk.</p>
            </div>
          )}
        </Reveal>

        <Reveal delay={60} className={card}>
          <h2 className={sectionLabel}>Data pemesan</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="name" className={label}>
                Nama
              </label>
              <input id="name" autoComplete="name" value={form.name} onChange={set("name")} className={field} placeholder="Nama lengkap" />
              {error("name")}
            </div>
            <div>
              <label htmlFor="phone" className={label}>
                No. WhatsApp
              </label>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={field} placeholder="08xxxxxxxxxx" />
              {error("phone")}
            </div>
            <div className="md:col-span-2">
              <label htmlFor="note" className={label}>
                Catatan untuk dapur <span className="font-normal text-muted">(opsional)</span>
              </label>
              <textarea id="note" rows={2} value={form.note} onChange={set("note")} className={field} placeholder="Misal: tanpa bawang, sambal dipisah" />
            </div>
          </div>
        </Reveal>

        <Reveal delay={120} className={card}>
          <div className="mb-2 flex items-center justify-between">
            <h2 className={labelText}>Pesanan kamu</h2>
            <Link href={`/r/${slug}#menu`} className="text-sm font-semibold text-brand">
              + Tambah menu
            </Link>
          </div>
          <ul className="divide-y divide-line/60">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-3 py-4 md:gap-4">
                <Image src={l.image} alt={l.name} width={80} height={80} className="size-16 shrink-0 rounded-[4px] object-cover md:size-20" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-display text-lg leading-6">{l.name}</p>
                    <p className="shrink-0 text-[15px] font-semibold">{rupiah(l.price * l.qty)}</p>
                  </div>
                  {l.variant && <p className="text-xs text-muted">{l.variant}</p>}
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <button type="button" onClick={() => setQty(l.id, 0)} className="py-2 text-sm font-semibold text-brand">
                      Hapus
                    </button>
                    <QtyStepper qty={l.qty} name={l.name} onChange={(q) => setQty(l.id, q)} className="w-[116px]" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="flex flex-col gap-4 md:sticky md:top-24">
        <Reveal delay={80} className={card}>
          <h2 className={sectionLabel}>Ringkasan pembayaran</h2>
          <dl className="flex flex-col gap-2.5 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal ({lines.reduce((n, l) => n + l.qty, 0)} item)</dt>
              <dd>{rupiah(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">Diskon promo</dt>
                <dd className="text-brand">-{rupiah(discount)}</dd>
              </div>
            )}
            {form.type === "Antar" && (
              <div className="flex justify-between">
                <dt className="text-muted">Ongkir</dt>
                <dd className="text-muted">Dikonfirmasi resto</dd>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-[30px] leading-none">{rupiah(total)}</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={140}>
          {discount > 0 ? (
            <div data-promo className="pop flex items-start gap-3 border border-brand/50 bg-brand/10 p-4 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-onbrand">
                <IconCheck className="size-3.5" />
              </span>
              <p>
                Kamu hemat <b className="text-brand">{rupiah(discount)}</b> dengan pesan langsung di sini, tanpa potongan aplikasi.
              </p>
            </div>
          ) : (
            <PromoBanner />
          )}
        </Reveal>

        <Reveal delay={200} className={card}>
          <h2 className={sectionLabel}>Metode bayar</h2>
          <div className="flex flex-col gap-2">
            {PAYMENTS.map((p) => (
              <label key={p.id} className={`flex cursor-pointer items-start gap-3 border p-3 transition-colors ${form.payment === p.id ? "border-brand bg-brand/10" : "border-line"}`}>
                <input type="radio" name="payment" value={p.id} checked={form.payment === p.id} onChange={set("payment")} className="mt-1 accent-[var(--ds-brand)]" />
                <span>
                  <span className="block text-sm font-semibold">{p.id}</span>
                  <span className="block text-xs text-muted">{p.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </Reveal>

        <div className="hidden flex-col gap-2 md:flex">
          <button type="submit" className={`${btnPrimary} press h-14 w-full gap-2 text-base`}>
            <IconCard /> Bayar {rupiah(total)}
          </button>
          <p className="text-center text-xs text-muted">Ini simulasi pemesanan. Tidak ada pembayaran sungguhan.</p>
        </div>
      </div>

      {/* Mobile: pay bar pinned to the bottom so the total and Bayar are always in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-page px-4 py-3 md:hidden">
        <div className="min-w-0">
          <p className="text-xs text-muted">Total{discount > 0 && <span className="text-brand"> · hemat {rupiah(discount)}</span>}</p>
          <p className="font-display text-xl leading-6">{rupiah(total)}</p>
        </div>
        <button type="submit" className={`${btnPrimary} press ml-auto h-12 gap-2 px-6`}>
          <IconCard /> Bayar
        </button>
      </div>
    </form>
  );
}
