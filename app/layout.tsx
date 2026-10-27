import type { Metadata } from "next";
import { DM_Sans, Gilda_Display, Jost } from "next/font/google";
import "./globals.css";

const gilda = Gilda_Display({ variable: "--font-gilda", subsets: ["latin"], weight: "400" });
const dm = DM_Sans({ variable: "--font-dm", subsets: ["latin"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: "600" });

export const metadata: Metadata = {
  title: "Contoh website restoran oleh Sopan",
  robots: { index: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={`${gilda.variable} ${dm.variable} ${jost.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
