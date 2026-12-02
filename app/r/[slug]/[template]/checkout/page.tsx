import { notFound } from "next/navigation";
import CartSheet from "@/components/CartSheet";
import Checkout from "@/components/Checkout";
import Header from "@/components/Header";
import PageHeading from "@/components/PageHeading";
import type { Template } from "@/lib/format";
import { getRestaurant } from "@/lib/restaurant";

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string; template: string }> }) {
  const p = await params;
  const r = getRestaurant(p.slug);
  if (!r) notFound();
  return (
    <>
      <Header name={r.name} logo={r.logo} plainLogo={r.logoPlain} template={p.template as Template} />
      <main className="mx-auto max-w-[1440px] px-4 pt-2 pb-10 md:px-16 md:pt-6">
        <PageHeading href={`/r/${r.slug}/${p.template}`} back="Menu" title="Checkout" />
        <Checkout restaurantName={r.name} restaurantAddress={r.address} branches={r.branches} delivery={r.delivery} dineIn={r.dineIn} />
      </main>
      <CartSheet name={r.name} />
    </>
  );
}
