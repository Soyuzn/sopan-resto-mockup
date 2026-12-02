import { notFound } from "next/navigation";
import CartSheet from "@/components/CartSheet";
import Confirmation from "@/components/Confirmation";
import Header from "@/components/Header";
import type { Template } from "@/lib/format";
import { getRestaurant } from "@/lib/restaurant";

export default async function ConfirmationPage({ params }: { params: Promise<{ slug: string; template: string }> }) {
  const p = await params;
  const r = getRestaurant(p.slug);
  if (!r) notFound();
  return (
    <>
      <Header name={r.name} logo={r.logo} plainLogo={r.logoPlain} template={p.template as Template} />
      <main className="mx-auto max-w-[640px] px-4 py-6 md:py-12">
        <Confirmation restaurant={r.name} whatsapp={r.whatsapp} />
      </main>
      <CartSheet name={r.name} />
    </>
  );
}
