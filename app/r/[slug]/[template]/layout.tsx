import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClosedDialog from "@/components/ClosedDialog";
import BranchDialog from "@/components/BranchDialog";
import DemoBanner from "@/components/DemoBanner";
import { CartProvider } from "@/lib/cart";
import { onBrand, type Template } from "@/lib/format";
import { getRestaurant, templatesOf } from "@/lib/restaurant";

export const dynamicParams = false;

export async function generateStaticParams({ params }: { params: { slug: string } }) {
  const r = getRestaurant(params.slug);
  return r ? templatesOf(r).map((template) => ({ template })) : [];
}

type Props = { children: React.ReactNode; params: Promise<{ slug: string; template: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRestaurant((await params).slug);
  return r ? { title: `${r.name} · ${r.city}`, description: r.tagline } : {};
}

export default async function TemplateLayout({ children, params }: Props) {
  const { slug, template } = await params;
  const r = getRestaurant(slug);
  const templates = r ? templatesOf(r) : [];
  if (!r || !templates.includes(template as Template)) notFound();
  const theme = { "--ds-brand": r.brandColor, "--ds-onbrand": onBrand(r.brandColor), ...(r.accentColor && { "--ds-accent": r.accentColor }) } as React.CSSProperties;
  return (
    // data-template switches the token set in globals.css (:root:has([data-template=...])).
    <div style={theme} data-template={template} className="min-h-dvh bg-page text-ink">
      <DemoBanner name={r.name} slug={r.slug} current={template as Template} templates={templates} />
      {/* Cart is keyed by slug, so switching template keeps what's in it. */}
      <CartProvider slug={r.slug} base={`/r/${r.slug}/${template}`} promo={r.promo} schedule={r.schedule} autoShipping={!!r.branches} branchNames={r.branches?.map((b) => b.name)}>
        {children}
        <ClosedDialog />
        <BranchDialog />
      </CartProvider>
    </div>
  );
}
