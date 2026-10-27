import { notFound } from "next/navigation";
import CartSheet from "@/components/CartSheet";
import Checkout from "@/components/Checkout";
import Header from "@/components/Header";
import PageHeading from "@/components/PageHeading";
import { getRestaurant } from "@/lib/restaurant";

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRestaurant((await params).slug);
  if (!r) notFound();
  return (
    <>
      <Header name={r.name} slug={r.slug} template={r.template} />
      <main className="mx-auto max-w-[1440px] px-4 pt-2 pb-10 md:px-16 md:pt-6">
        <PageHeading href={`/r/${r.slug}`} back="Menu" title="Checkout" />
        <Checkout restaurantName={r.name} restaurantAddress={r.address} />
      </main>
      <CartSheet name={r.name} />
    </>
  );
}
