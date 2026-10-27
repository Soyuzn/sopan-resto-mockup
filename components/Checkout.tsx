"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { orderKey, useCart, type Order } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import PromoBanner from "./PromoBanner";
import { btnPrimary, btnSecondary, card, field } from "./ui";

const TYPES = ["Makan di tempat", "Ambil sendiri", "Antar"];
const PAYMENTS = [
  { id: "QRIS", hint: "Scan QR dari aplikasi bank atau e-wallet" },
  { id: "Transfer bank", hint: "Nomor rekening dikirim resto lewat WhatsApp" },
];

function orderNumber(name: string) {
  const initials = name.split(/\s+/).map((w) => w[0]).join("").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "SP";
  return `${initials}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// Structure from Figma "Clean / Checkout / Desktop / ready" (3895:2077), restyled with Sofra tokens.
export default function Checkout({ restaurantName }: { restaurantName: string }) {
  const { lines, subtotal, discount, total, slug, clear, ready } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", type: TYPES[0], address: "", note: "", payment: PAYMENTS[0].id });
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
    if (!form.name.trim()) err.name = "Nama wajib diisi.";
    if (!/^(\+?62|0)8\d{7,12}$/.test(form.phone.replace(/[\s-]/g, ""))) err.phone = "Isi nomor WhatsApp yang valid, misal 0812 3456 7890.";
    if (form.type === "Antar" && !form.address.trim()) err.address = "Alamat wajib diisi untuk pesanan antar.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const order: Order = { ...form, number: orderNumber(restaurantName), lines, subtotal, discount, total };
    try {
      localStorage.setItem(orderKey(slug), JSON.stringify(order));
    } catch {}
    setSubmitted(true);
    clear();
    router.push(`/r/${slug}/konfirmasi`);
  };

  const label = "mb-1.5 block text-sm font-semibold";
  const error = (k: string) => errors[k] && <p role="alert" className="mt-1.5 text-sm text-[#f28b82]">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-4 md:grid-cols-[1fr_440px] md:gap-6">
      <div className="flex flex-col gap-4">
        <section className={card}>
          <h2 className="mb-4 text-base font-semibold">1. Cara terima pesanan</h2>
          <div role="radiogroup" aria-label="Tipe pesanan" className="grid grid-cols-3 gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={form.type === t}
                onClick={() => setForm((f) => ({ ...f, type: t }))}
                className={`min-h-11 border px-2 py-2 text-[13px] font-bold leading-4 md:text-sm ${form.type === t ? "border-brand bg-brand text-onbrand" : "border-line bg-page text-ink"}`}
              >
                {t}
              </button>
            ))}
          </div>
          {form.type === "Antar" && (
            <div className="mt-4">
              <label htmlFor="address" className={label}>
                Alamat pengiriman
              </label>
              <textarea id="address" rows={3} value={form.address} onChange={set("address")} className={field} placeholder="Nama jalan, nomor rumah, patokan" />
              {error("address")}
              <p className="mt-1.5 text-xs text-muted">Ongkir dikonfirmasi oleh resto lewat WhatsApp.</p>
            </div>
          )}
        </section>

        <section className={card}>
          <h2 className="mb-4 text-base font-semibold">2. Data pemesan</h2>
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="name" className={label}>
                Nama
              </label>
              <input id="name" autoComplete="name" value={form.name} onChange={set("name")} className={field} />
              {error("name")}
            </div>
            <div>
              <label htmlFor="phone" className={label}>
                No. WhatsApp
              </label>
              <input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={field} placeholder="0812 3456 7890" />
              {error("phone")}
            </div>
            <div>
              <label htmlFor="note" className={label}>
                Catatan (opsional)
              </label>
              <textarea id="note" rows={2} value={form.note} onChange={set("note")} className={field} placeholder="Misal: tidak pedas, tanpa bawang" />
            </div>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-3 text-base font-semibold">Pesanan kamu</h2>
          <ul className="divide-y divide-line/60">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3 py-2.5 text-sm">
                <span>
                  {l.name} <span className="text-muted">× {l.qty}</span>
                  {l.variant && <span className="block text-xs text-muted">{l.variant}</span>}
                </span>
                <span className="shrink-0">{rupiah(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <Link href={`/r/${slug}`} className="mt-2 inline-block text-sm font-semibold text-brand">
            + Tambah menu
          </Link>
        </section>
      </div>

      <div className="flex flex-col gap-4 md:sticky md:top-6">
        <section className={card}>
          <h2 className="mb-4 text-base font-semibold">3. Metode bayar</h2>
          <div className="flex flex-col gap-2">
            {PAYMENTS.map((p) => (
              <label key={p.id} className={`flex cursor-pointer items-start gap-3 border p-3 ${form.payment === p.id ? "border-brand" : "border-line"}`}>
                <input type="radio" name="payment" value={p.id} checked={form.payment === p.id} onChange={set("payment")} className="mt-1 accent-[var(--ds-brand)]" />
                <span>
                  <span className="block text-sm font-semibold">{p.id}</span>
                  <span className="block text-xs text-muted">{p.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="mb-4 font-display text-2xl">Ringkasan pembayaran</h2>
          <div className="flex justify-between text-sm">
            <span className="text-muted">Subtotal</span>
            <span>{rupiah(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">Diskon promo</span>
              <span className="text-brand">-{rupiah(discount)}</span>
            </div>
          )}
          {form.type === "Antar" && (
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">Ongkir</span>
              <span className="text-muted">Dikonfirmasi resto</span>
            </div>
          )}
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold">Total</span>
            <span className="font-display text-[28px] text-brand">{rupiah(total)}</span>
          </div>
          <div className="mt-4">
            <PromoBanner />
          </div>
        </section>
        <button type="submit" className={`${btnPrimary} press h-12 w-full`}>
          Bayar {rupiah(total)}
        </button>
        <p className="text-xs text-muted">Ini simulasi pemesanan. Tidak ada pembayaran sungguhan.</p>
        <Link href={`/r/${slug}`} className={`${btnSecondary} md:hidden`}>
          Kembali ke menu
        </Link>
      </div>
    </form>
  );
}
