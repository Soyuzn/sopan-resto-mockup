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
    <div style={theme} className="min-h-dvh bg-page">
      <DemoBanner name={r.name} />
      <CartProvider slug={r.slug} promo={r.promo}>{children}</CartProvider>
    </div>
  );
}
