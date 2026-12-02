"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { orderKey, useCart, type Order } from "@/lib/cart";
import { rupiah } from "@/lib/format";
import { resolvePin, roadKm, shippingFor, type Delivery } from "@/lib/geo";
import type { Branch } from "@/lib/restaurant";
import { processLabel } from "@/lib/schedule";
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
export default function Checkout({
  restaurantName,
  restaurantAddress,
  branches,
  delivery,
  dineIn = true,
}: {
  restaurantName: string;
  restaurantAddress: string;
  branches?: Branch[];
  delivery?: Delivery;
  dineIn?: boolean;
}) {
  const { lines, subtotal, discount, total, slug, base, clear, ready, setQty, schedule, status, warnClosed, branch: branchName, setBranch, allowedBranches } = useCart();
  const types = dineIn ? TYPES : TYPES.filter((t) => t.id !== "Makan di tempat");
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", type: TYPES[0].id, pin: "", address: "", addressDetail: "", note: "", payment: PAYMENTS[0].id });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // With branches: distance (km) from the customer's pin to each branch, and which branch is chosen.
  const [geo, setGeo] = useState<{ state: "idle" | "loading" | "ok" | "fail"; km?: number[] }>({ state: "idle" });
  const branchIdx = Math.max(0, branches?.findIndex((b) => b.name === branchName) ?? 0);
  const allowedKey = allowedBranches.join("|");
  useEffect(() => {
    if (!branches || form.type !== "Antar" || !form.pin) return;
    let live = true;
    setGeo({ state: "loading" });
    resolvePin(form.pin)
      .then((pt) => {
        if (!live) return;
        if (!pt) return setGeo({ state: "fail" });
        const km = branches.map((b) => roadKm(pt, b));
        setGeo({ state: "ok", km });
      })
      .catch(() => live && setGeo({ state: "fail" }));
    return () => {
      live = false;
    };
  }, [form.pin, form.type, branches]);

  // Nearest branch that sells everything in the cart becomes the chosen one.
  useEffect(() => {
    if (!branches || geo.state !== "ok" || !geo.km) return;
    const ok = branches.map((b, i) => i).filter((i) => allowedKey.split("|").includes(branches[i].name));
    if (ok.length) setBranch(branches[ok.reduce((a, i) => (geo.km![i] < geo.km![a] ? i : a), ok[0])].name);
  }, [geo, allowedKey, branches, setBranch]);

  // Second warning (the first is on add to cart): the order form itself, when the shop is closed.
  useEffect(() => {
    if (ready) warnClosed("form");
  }, [ready, warnClosed]);

  if (!ready || submitted) return null;
  if (lines.length === 0) {
    return (
      <div className={`${card} flex flex-col items-start gap-4`}>
        <p className="text-muted">Keranjang masih kosong. Pilih menu dulu, ya.</p>
        <Link href={base} className={btnPrimary}>
          Lihat menu
        </Link>
      </div>
    );
  }

  const branch = branches?.[branchIdx];
  const nearest = geo.km ? geo.km.indexOf(Math.min(...geo.km)) : -1;
  const shipping = branches && delivery && form.type === "Antar" && geo.state === "ok" && geo.km ? shippingFor(geo.km[branchIdx], delivery) : null;
  const grand = total + (shipping ?? 0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    // Same order as the fields on screen, so focus lands on the first error.
    if (form.type === "Antar" && !form.address.trim()) err.address = "Alamat wajib diisi untuk pesanan antar.";
    if (!form.name.trim()) err.name = "Nama wajib diisi.";
    if (!/^(\+?62|0)8\d{7,12}$/.test(form.phone.replace(/[\s-]/g, ""))) err.phone = "Isi nomor WhatsApp yang valid, misal 0812 3456 7890.";
    setErrors(err);
    if (Object.keys(err).length) return document.getElementById(Object.keys(err)[0])?.focus();
    const order: Order = {
      ...form,
      number: orderNumber(restaurantName),
      lines,
      subtotal,
      discount,
      total: grand,
      branch: branch?.name,
      shipping: shipping ?? undefined,
      processNote: schedule && status === "closed" ? processLabel(schedule, new Date()) : undefined,
    };
    try {
      localStorage.setItem(orderKey(slug), JSON.stringify(order));
    } catch {}
    setSubmitted(true);
    clear();
    router.push(`${base}/konfirmasi`);
  };

  const error = (k: string) =>
    errors[k] && (
      <p role="alert" className="mt-1.5 text-sm text-error">
        {errors[k]}
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-4 pb-24 md:grid-cols-[1fr_400px] md:gap-6 md:pb-0 lg:grid-cols-[1fr_440px]">
      <div className="flex flex-col gap-4">
        <Reveal className={card}>
          <h2 className={sectionLabel}>Cara terima pesanan</h2>
          <div role="radiogroup" aria-label="Tipe pesanan" className={`grid gap-2 ${types.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {types.map(({ id, hint: baseHint, Icon }) => {
              const hint = branches && id === "Antar" ? "Ongkir dari cabang terdekat" : baseHint;
              return (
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
              );
            })}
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
                <textarea id="address" rows={3} value={form.address} onChange={set("address")}
                  // With branches, a typed address also moves the pin so the nearest branch and ongkir get calculated.
                  onBlur={() => branches && !form.pin && form.address.trim() && setForm((f) => ({ ...f, pin: f.address.trim() }))}
                  className={field}
                  placeholder="Nama jalan, nomor rumah, kelurahan, kota"
                />
                {error("address")}
              </div>
              <div>
                <label htmlFor="addressDetail" className={label}>
                  Detail untuk kurir <span className="font-normal text-muted">(opsional)</span>
                </label>
                <input id="addressDetail" value={form.addressDetail} onChange={set("addressDetail")} className={field} placeholder="Blok, warna pagar, patokan" />
              </div>
              {!branches && <p className="text-xs text-muted">Ongkir dan kurir dikonfirmasi resto lewat WhatsApp setelah pesanan masuk.</p>}
            </div>
          )}
        </Reveal>

        {branches && delivery && (
          <Reveal delay={30} className={card}>
            <h2 className={sectionLabel}>{form.type === "Antar" ? "Cabang pengirim" : form.type === "Ambil sendiri" ? "Cabang ambil pesanan" : "Cabang"}</h2>
            <div role="radiogroup" aria-label="Pilih cabang" className="flex flex-col gap-2">
              {branches.map((b, i) => (
                <button
                  key={b.name}
                  type="button"
                  role="radio"
                  aria-checked={branchIdx === i}
                  disabled={!allowedBranches.includes(b.name)}
                  onClick={() => setBranch(b.name)}
                  className={`press flex items-start justify-between gap-3 border px-4 py-3 text-left transition-colors disabled:opacity-50 ${branchIdx === i ? "border-brand bg-brand/10" : "border-line bg-page hover:border-muted"}`}
                >
                  <span>
                    <span className="block text-sm font-bold">
                      {b.name}
                      {form.type === "Antar" && nearest === i && <span className="ml-2 bg-brand px-1.5 py-0.5 text-[11px] text-onbrand">Terdekat</span>}
                    </span>
                    <span className="block text-xs text-muted">{b.address}</span>
                    {!allowedBranches.includes(b.name) && <span className="mt-1 block text-xs font-semibold">Ada menu di keranjangmu yang tidak tersedia di cabang ini.</span>}
                  </span>
                  {form.type === "Antar" && geo.state === "ok" && geo.km && (
                    <span className="shrink-0 text-right text-xs">
                      <span className="block text-muted">± {geo.km[i].toFixed(1).replace(".", ",")} km</span>
                      <span className="block font-semibold">{rupiah(shippingFor(geo.km[i], delivery))}</span>
                    </span>
                  )}
                </button>
              ))}
            </div>
            {form.type === "Antar" && (
              <p className="mt-3 text-xs text-muted" aria-live="polite">
                {geo.state === "loading"
                  ? "Menghitung cabang terdekat..."
                  : geo.state === "ok"
                    ? "Cabang terdekat dipilih otomatis dari titik lokasimu. Ongkir perkiraan, bisa berubah sedikit."
                    : geo.state === "fail"
                      ? "Lokasi belum ketemu. Pilih cabang manual, ongkir dikonfirmasi resto."
                      : "Cari alamatmu atau pakai lokasi saat ini di peta, lalu cabang terdekat dan ongkir terhitung otomatis."}
              </p>
            )}
          </Reveal>
        )}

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
            <Link href={`${base}#menu`} className="text-sm font-semibold text-brand">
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
                <dd className={shipping === null ? "text-muted" : ""}>{shipping === null ? (branches && geo.state !== "fail" ? "Isi lokasi dulu" : "Dikonfirmasi resto") : rupiah(shipping)}</dd>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-4">
              <dt className="font-semibold">Total</dt>
              <dd className="font-display text-[30px] leading-none">{rupiah(grand)}</dd>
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
            <IconCard /> Bayar {rupiah(grand)}
          </button>
          <p className="text-center text-xs text-muted">Ini simulasi pemesanan. Tidak ada pembayaran sungguhan.</p>
        </div>
      </div>

      {/* Mobile: pay bar pinned to the bottom so the total and Bayar are always in reach. */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-page px-4 py-3 md:hidden">
        <div className="min-w-0">
          <p className="text-xs text-muted">Total{discount > 0 && <span className="text-brand"> · hemat {rupiah(discount)}</span>}</p>
          <p className="font-display text-xl leading-6">{rupiah(grand)}</p>
        </div>
        <button type="submit" className={`${btnPrimary} press ml-auto h-12 gap-2 px-6`}>
          <IconCard /> Bayar
        </button>
      </div>
    </form>
  );
}
