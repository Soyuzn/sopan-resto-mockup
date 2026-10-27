import { notFound } from "next/navigation";
import CartSheet from "@/components/CartSheet";
import Confirmation from "@/components/Confirmation";
import Header from "@/components/Header";
import { getRestaurant } from "@/lib/restaurant";

export default async function ConfirmationPage({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRestaurant((await params).slug);
  if (!r) notFound();
  return (
    <>
      <Header name={r.name} slug={r.slug} template={r.template} />
      <main className="mx-auto max-w-[640px] px-4 py-6 md:py-12">
        <Confirmation slug={r.slug} restaurant={r.name} whatsapp={r.whatsapp} />
      </main>
      <CartSheet name={r.name} />
    </>
  );
}
