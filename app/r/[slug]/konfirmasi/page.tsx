import { notFound, redirect } from "next/navigation";
import { getRestaurant, templatesOf } from "@/lib/restaurant";

// Old links (before per-template URLs) keep working.
export default async function LegacyKonfirmasi({ params }: { params: Promise<{ slug: string }> }) {
  const r = getRestaurant((await params).slug);
  if (!r) notFound();
  redirect(`/r/${r.slug}/${templatesOf(r)[0]}/konfirmasi`);
}
