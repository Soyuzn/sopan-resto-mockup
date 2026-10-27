# Sopan Resto Mockup Generator

Konteks permanen untuk Claude Code. Baca file ini dulu di setiap sesi.

## Tujuan

Tim customer Sopan membalas leads pemilik restoran di WhatsApp dengan **link mockup website restoran mereka sendiri**: landing page sederhana + flow checkout. Targetnya cepat (menit, bukan jam) supaya lead belum dingin.

Satu codebase template, banyak restoran. Tiap restoran = satu file data JSON = satu URL.

```
https://sopan-resto-mockup.vercel.app/r/<slug>
```

Repo: `Soyuzn/sopan-resto-mockup` (private), branch `main` auto deploy ke Vercel. Contoh lengkap semua fitur: `/r/contoh` (`data/restaurants/contoh.json`).

## Sumber desain

- Figma file key: `A9Qge7GiORgC0rpzLM4QuW` (file SONAR)
- Frame acuan menu: node `3911:1339` ("Full menu · two columns / full-width price and action")
  - Section per kategori (Nasi, Mie, Lauk & Camilan, Minuman), judul kategori + jumlah menu
  - Dish row 2 kolom dengan divider tengah
  - Item: foto 104x104 rounded, nama, deskripsi 1 baris, harga, tombol "+ Tambah" (state "Habis" untuk stok kosong)
- Header/hero dan frame checkout ada di page yang sama. Telusuri parent dan sibling frame dari node di atas via Figma MCP sebelum implementasi.
- Aset dari Figma boleh dipakai ulang (ikon, ilustrasi, foto contoh).
- Visual harus konsisten dengan flow SONAR yang sudah ada.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Deploy ke Vercel, satu project untuk semua restoran
- Data: `data/restaurants/<slug>.json`, dirender lewat route `/r/[slug]`
- Tidak ada backend. Cart pakai state client. Pembayaran **mock**, tidak ada transaksi nyata.

## Struktur halaman

1. **Landing**
   - Header: logo/nama resto, tombol keranjang dengan badge jumlah item
   - Hero: nama, tagline, foto utama, alamat, jam buka, CTA "Lihat Menu"
   - Menu: layout sesuai frame `3911:1339` (2 kolom desktop, 1 kolom mobile), dikelompokkan per kategori
   - Tombol "+ Tambah": kalau menu punya opsi, buka sheet opsi dulu (lihat di bawah). Kalau tidak, langsung masuk keranjang dan **keranjang langsung terbuka**. Badge angka di tombol menunjukkan jumlah di keranjang.
   - Sheet opsi (referensi pola GoFood "Pilihan Isi / PILIH 1 · WAJIB"): foto, nama, harga, grup pilihan satu-jawaban (level pedas, ukuran, gula, porsi), label WAJIB/OPSIONAL, tambahan harga per pilihan, qty, tombol "Tambah · Rp total". Tombol nonaktif sampai grup wajib terisi. Setelah tambah, keranjang terbuka.
   - Info: alamat, jam buka, kontak WA
   - Footer kecil: "Dibuat dengan Sopan"
2. **Checkout flow**
   - Keranjang (drawer/sheet): ubah qty, hapus item, varian pilihan di bawah nama, subtotal
   - Banner promo di atas subtotal (pola "Tambah RpX lagi untuk dapat diskon 55%" seperti GoFood/GrabFood/ShopeeFood) dengan progress bar. Setelah syarat tercapai: "Hore! Diskon 55% dipakai, kamu hemat RpX", lalu subtotal dicoret dan total setelah diskon tampil. Diskon ikut ke checkout, konfirmasi, dan pesan WA.
   - Form: nama, nomor WA, tipe pesanan (Makan di tempat / Ambil sendiri / Antar), catatan
   - Ringkasan + metode bayar (QRIS mock, Transfer mock)
   - Halaman konfirmasi: nomor pesanan dummy + tombol "Hubungi via WhatsApp"
3. Banner tipis di atas: "Contoh tampilan website untuk <nama resto> oleh Sopan"

Mobile first. Pemilik resto kemungkinan besar membuka link dari WA di HP.

### Motion (ringan, CSS saja)

Semua ada di `app/globals.css`, tanpa library animasi. Otomatis mati kalau `prefers-reduced-motion`.
- Buka halaman / pindah halaman: `app/r/[slug]/template.tsx` membungkus tiap halaman dengan `.page-enter` (fade + naik 16px, 0.45s). Fill mode harus `backwards`, karena transform yang tertinggal merusak elemen `position: fixed` di dalamnya.
- Scroll: `.reveal` (judul kategori, kartu menu, footer) pakai scroll-driven animation (`animation-timeline: view()`). Browser yang belum mendukung langsung menampilkan konten tanpa animasi.
- Tambah produk: sheet/drawer slide masuk, badge keranjang dan badge tombol "bump", tombol mengecil sedikit saat ditekan (`.press`).
- Jangan menambah animasi panjang atau parallax. Motion harus terasa cepat di HP murah.

## Skema data

```json
{
  "slug": "nama-resto-kota",
  "name": "Nama Restoran",
  "tagline": "Satu kalimat pendek",
  "city": "Bandung",
  "address": "Alamat lengkap",
  "hours": "Setiap hari, 10.00 sampai 21.00",
  "whatsapp": "62812xxxxxxx",
  "brandColor": "#hex",
  "heroImage": "/restaurants/<slug>/hero.jpg",
  "categories": [
    {
      "name": "Nasi",
      "options": [
        {
          "name": "Level pedas",
          "required": true,
          "choices": [
            { "name": "Tidak pedas", "price": 0 },
            { "name": "Sedang", "price": 0 },
            { "name": "Pedas", "price": 0 }
          ]
        }
      ],
      "items": [
        {
          "name": "Nasi Goreng Kampung",
          "description": "Ayam, telur mata sapi, dan kerupuk.",
          "price": 32000,
          "image": "/restaurants/<slug>/nasi-goreng.jpg",
          "available": true
        }
      ]
    }
  ],
  "promo": { "minSubtotal": 100000, "percent": 55, "maxDiscount": 30000 },
  "meta": {
    "scheme": "a | b",
    "sources": ["url atau 'owner'"],
    "needsConfirmation": ["field yang belum pasti"]
  }
}
```

Field yang tidak diketahui: isi dengan placeholder yang wajar dan catat di `meta.needsConfirmation`. Jangan mengarang data faktual (alamat, harga, jam buka) seolah-olah pasti.

Format yang divalidasi saat build (`npm test` atau `npm run build` gagal dengan daftar error kalau salah):
- `whatsapp`: `62812...` tanpa `+`/spasi. `brandColor`: hex 6 digit. `price`: angka rupiah tanpa titik.
- `options` (opsional) boleh di level **kategori** (berlaku untuk semua menu di kategori itu) atau di level **item** (menimpa opsi kategori; `"options": []` berarti menu itu tanpa opsi). Tiap grup: `name`, `required`, dan minimal 2 `choices` berisi `{ name, price }`. `price` adalah tambahan harga (0 = gratis). Satu grup = pilih satu.
- `promo` (opsional): `minSubtotal`, `percent` (1 sampai 100), `maxDiscount` opsional. Tanpa `promo`, banner tidak muncul.

Panduan isi opsi dan promo:
- Buat sederhana: maksimal 2 grup per kategori. Pola umum: makanan berbumbu → "Level pedas" (wajib, Rp0) dan "Porsi" (opsional, Jumbo berbayar). Minuman → "Ukuran" (wajib) dan "Gula" atau "Es" (opsional). Camilan biasanya tanpa opsi, supaya tombol tambah langsung membuka keranjang.
- Skema a: opsi generik boleh ditambahkan sebagai contoh, dengan semua tambahan harga Rp0 kecuali ada sumber. Promo boleh diisi sebagai contoh fitur (misal min Rp100.000, 55%, maks Rp30.000). Catat `"options"` dan `"promo"` di `meta.needsConfirmation`.
- Skema b: pakai opsi dan promo dari owner. Kalau owner tidak memberi, opsi generik Rp0 boleh, promo boleh sebagai contoh, dan keduanya dicatat di `needsConfirmation`.

## Aturan aset dan data

- **Jangan download atau pakai foto dari GoFood, GrabFood, ShopeeFood, Google Maps, atau Instagram resto.** Foto di sana milik platform atau fotografer, dan scraping melanggar ToS.
- Info teks publik yang umum (nama, alamat, jam buka, kategori masakan) boleh dicari lewat web search untuk dirangkum, dengan sumber dicatat di `meta.sources`.
- Foto untuk skema a: pakai foto bebas lisensi (Unsplash/Pexels) yang sesuai jenis makanan, atau aset contoh dari Figma.
- Foto untuk skema b: pakai foto dari owner. Kompres ke WebP, lebar maks 1200px.
- Simpan aset di `public/restaurants/<slug>/`.

## Alur kerja per lead

1. Terima input (skema a atau b, lihat `PROMPTS.md`)
2. Kumpulkan/rapikan data → tulis `data/restaurants/<slug>.json`
3. Siapkan aset gambar
4. `npm run build` harus lolos
5. Commit + push ke `main` → Vercel auto deploy (Claude Code perlu izin `git push`; kalau ditolak, catat sebagai intervensi)
6. Cek halaman live di mobile viewport (390px):
   - Landing tampil, foto termuat, tidak ada scroll horizontal
   - Tambah menu tanpa opsi: keranjang langsung terbuka
   - Tambah menu dengan opsi: tombol nonaktif sebelum grup wajib dipilih, harga ikut opsi, varian tampil di keranjang
   - Banner promo: sebelum dan sesudah syarat (diskon dan total berubah)
   - Ubah qty dan hapus di keranjang, lalu checkout sampai konfirmasi; cek pesan WA berisi varian dan diskon
7. Isi laporan sesuai `REPORT.md`
8. Kirim: URL live + draft pesan WA singkat untuk tim customer

Jangan ubah komponen template saat mengerjakan lead. Kalau template perlu diubah, catat di laporan sebagai temuan, jangan dikerjakan di sesi lead.

## Gaya penulisan

- Copy website dan pesan WA dalam Bahasa Indonesia yang ramah dan singkat
- Hindari em dash dan en dash di semua teks
