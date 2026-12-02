import { notFound } from "next/navigation";
import CartBar from "@/components/CartBar";
import CartSheet from "@/components/CartSheet";
import CategoryNav from "@/components/CategoryNav";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import OptionSheet from "@/components/OptionSheet";
import InfoBar from "@/components/InfoBar";
import MenuSection from "@/components/MenuSection";
import type { Template } from "@/lib/format";
import { getRestaurant } from "@/lib/restaurant";

export default async function RestaurantPage({ params }: { params: Promise<{ slug: string; template: string }> }) {
  const p = await params;
  const r = getRestaurant(p.slug);
  if (!r) notFound();
  const template = p.template as Template; // validated by the [template] layout
  return (
    <>
      <div className="relative">
        <Header name={r.name} logo={r.logo} plainLogo={r.logoPlain} template={template} overlay={template === "editorial"} place={r.city} />
        <Hero r={r} template={template} />
      </div>
      <main>
        <InfoBar r={r} />
        <div id="menu" className="scroll-mt-16 md:scroll-mt-[72px]">
          <CategoryNav categories={r.categories} />
          <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 pt-3 pb-6 md:gap-6 md:px-16">
            {r.categories.map((c, i) => (
              <MenuSection key={c.name} category={c} index={i} template={template} restaurant={r.name} />
            ))}
          </div>
        </div>
      </main>
      <Footer r={r} />
      <CartBar />
      <CartSheet name={r.name} />
      <OptionSheet />
    </>
  );
}
