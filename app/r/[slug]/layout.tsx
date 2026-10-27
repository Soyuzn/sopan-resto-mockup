import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DemoBanner from "@/components/DemoBanner";
import { CartProvider } from "@/lib/cart";
import { onBrand } from "@/lib/format";
import { getRestaurant, listSlugs } from "@/lib/restaurant";

export const dynamicParams = false;

export function generateStaticParams() {
  return listSlugs().map((slug) => ({ slug }));
}

type Props = { children: React.ReactNode; params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRestaurant((await params).slug);
  return r ? { title: `${r.name} · ${r.city}`, description: r.tagline } : {};
}

export default async function RestaurantLayout({ children, params }: Props) {
  const r = getRestaurant((await params).slug);
  if (!r) notFound();
  const theme = { "--ds-brand": r.brandColor, "--ds-onbrand": onBrand(r.brandColor) } as React.CSSProperties;
  return (
    // data-template switches the token set in globals.css (:root:has([data-template=...])).
    <div style={theme} data-template={r.template ?? "classic"} className="min-h-dvh bg-page text-ink">
      <DemoBanner name={r.name} />
      <CartProvider slug={r.slug} promo={r.promo}>{children}</CartProvider>
    </div>
  );
}
