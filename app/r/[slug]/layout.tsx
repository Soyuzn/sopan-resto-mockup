import { listSlugs } from "@/lib/restaurant";

export const dynamicParams = false;

export function generateStaticParams() {
  return listSlugs().map((slug) => ({ slug }));
}

export default function SlugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
