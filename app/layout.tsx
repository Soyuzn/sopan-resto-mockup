import type { Metadata } from "next";
import { Big_Shoulders, Bricolage_Grotesque, DM_Sans, Forum, Gilda_Display, JetBrains_Mono, Jost, Tilt_Neon } from "next/font/google";
import "./globals.css";

const gilda = Gilda_Display({ variable: "--font-gilda", subsets: ["latin"], weight: "400" });
const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: "600" });
// Template-only fonts: no preload, the browser fetches them only on pages whose template uses them.
const forum = Forum({ variable: "--font-forum", subsets: ["latin"], weight: "400", preload: false });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], weight: ["700", "800"], preload: false });
const shoulders = Big_Shoulders({ variable: "--font-shoulders", subsets: ["latin"], weight: "900", preload: false, adjustFontFallback: false });
const neon = Tilt_Neon({ variable: "--font-tilt", subsets: ["latin"], preload: false });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: "500", preload: false });

export const metadata: Metadata = {
  title: "Contoh website restoran oleh Sopan",
  robots: { index: false },
};

const fonts = [gilda, dm, jost, forum, bricolage, shoulders, neon, mono].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Font variables live on <html> because the template tokens (--ds-font-display) are resolved at :root.
    <html lang="id" className={fonts}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
