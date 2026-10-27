export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

// White text on light brand colors is unreadable, so pick ink color by luminance.
export function onBrand(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? "#15211e" : "#ffffff";
}
