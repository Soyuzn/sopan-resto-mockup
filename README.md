# Sopan Resto Mockup

Template website restoran untuk lead. Satu JSON = satu URL: `/r/<slug>`. Konteks lengkap ada di `CLAUDE.md`.

## Tambah resto baru

1. Salin `data/restaurants/contoh.json` ke `data/restaurants/<slug>.json`. Slug hanya huruf kecil, angka, dan `-`, dan harus sama dengan field `slug`.
2. Foto: pakai perpustakaan dulu (`data/library.json`, tulis path `/library/<nama>.webp` langsung di JSON). Foto owner taruh di `public/restaurants/<slug>/` (WebP, lebar maks 1200px untuk hero, 400px untuk menu):
   ```bash
   cwebp -q 80 -resize 1200 0 foto.jpg -o public/restaurants/<slug>/hero.webp
   ```
3. Pilih 3 template untuk field `templates` (dari classic, luxury, simple, editorial, playful; panduan di CLAUDE.md, contoh 3 versi di `/r/contoh`). Isi JSON. Format penting: `whatsapp` `62812xxxx` (tanpa + atau spasi), `brandColor` hex 6 digit, `price` angka rupiah tanpa titik (`32000`), `available: false` untuk menu habis.
   Opsional: `options` per kategori atau per item (level pedas, ukuran, dan sejenisnya) dan `promo` untuk banner diskon. Formatnya ada di CLAUDE.md, contohnya di `contoh.json`.
4. `npm test && npm run build`. Kalau JSON salah, build gagal dengan daftar field yang perlu diperbaiki.
5. Commit dan push ke `main`. Vercel deploy otomatis ke `https://sopan-resto-mockup.vercel.app/r/<slug>`.
6. `npm run qa -- <slug>` untuk QA live otomatis (screenshot di `qa-output/<slug>/`).

## Perintah

```bash
npm run dev      # http://localhost:3000/r/contoh
npm test         # validasi semua JSON resto dan perpustakaan foto
npm run qa -- contoh                          # QA live di production
npm run qa -- contoh http://localhost:3000    # QA lokal (setelah npm run build && npm start)
npm run build
```

## Struktur

- `app/r/[slug]/` landing, `checkout/`, `konfirmasi/` (semua SSG dari JSON)
- `components/` UI, token warna di `app/globals.css` (dari Figma Sofra `3893:833`)
- `lib/restaurant.ts` tipe + validasi data, `lib/cart.tsx` state keranjang (localStorage per slug)
