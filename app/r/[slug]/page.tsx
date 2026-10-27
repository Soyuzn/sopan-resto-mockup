import { notFound, redirect } from "next/navigation";
import { getRestaurant, templatesOf } from "@/lib/restaurant";

// /r/<slug> is the link we send to leads: open the main (first) template.
export default async function RestaurantRoot({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRestaurant((await params).slug);
  if (!r) notFound();
  redirect(`/r/${r.slug}/${templatesOf(r)[0]}`);
}
