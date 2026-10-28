export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

// The 7 SONAR restaurant styles. bg mirrors the token in globals.css; brand is the Figma default.
// label is what the owner sees in the banner's template switcher.
export const TEMPLATES = {
  classic: { bg: "#15211e", brand: "#b88f4d", label: "Klasik" },
  luxury: { bg: "#0b0b0a", brand: "#d2c6a8", label: "Mewah" },
  simple: { bg: "#ffffff", brand: "#de392d", label: "Simpel" },
  editorial: { bg: "#e8ebdd", brand: "#34462e", label: "Editorial" },
  playful: { bg: "#0d0c0b", brand: "#d83a29", label: "Ceria" },
  heritage: { bg: "#f6eedc", brand: "#0f4c4a", label: "Tempo Dulu" },
  bento: { bg: "#fff7ee", brand: "#231f3a", label: "Pastel" },
} as const;
export type Template = keyof typeof TEMPLATES;

// WCAG relative luminance and contrast ratio.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// White text on light brand colors is unreadable, so pick the text color with more contrast.
export const onBrand = (hex: string) => (contrast(hex, "#ffffff") >= contrast(hex, "#111111") ? "#ffffff" : "#111111");

export type Promo = { minSubtotal: number; percent: number; maxDiscount?: number };

export function discountFor(subtotal: number, promo?: Promo) {
  if (!promo || subtotal < promo.minSubtotal) return 0;
  const d = Math.round((subtotal * promo.percent) / 100);
  return promo.maxDiscount ? Math.min(d, promo.maxDiscount) : d;
}
