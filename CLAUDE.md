# Sopan Resto Mockup Generator

Konteks permanen untuk Claude Code. Baca file ini dulu di setiap sesi.

## Tujuan

Tim customer Sopan membalas leads pemilik restoran di WhatsApp dengan **link mockup website restoran mereka sendiri**: landing page sederhana + flow checkout. Targetnya cepat (menit, bukan jam) supaya lead belum dingin.

Satu codebase template, banyak restoran. Tiap restoran = satu file data JSON = satu URL.

```
https://<project>.vercel.app/r/<slug>
```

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
   - Info: alamat, jam buka, kontak WA
   - Footer kecil: "Dibuat dengan Sopan"
2. **Checkout flow**
   - Keranjang (drawer/sheet): ubah qty, hapus item, subtotal
   - Form: nama, nomor WA, tipe pesanan (Makan di tempat / Ambil sendiri / Antar), catatan
   - Ringkasan + metode bayar (QRIS mock, Transfer mock)
   - Halaman konfirmasi: nomor pesanan dummy + tombol "Hubungi via WhatsApp"
3. Banner tipis di atas: "Contoh tampilan website untuk <nama resto> oleh Sopan"

Mobile first. Pemilik resto kemungkinan besar membuka link dari WA di HP.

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
  "meta": {
    "scheme": "a | b",
    "sources": ["url atau 'owner'"],
    "needsConfirmation": ["field yang belum pasti"]
  }
}
```

Field yang tidak diketahui: isi dengan placeholder yang wajar dan catat di `meta.needsConfirmation`. Jangan mengarang data faktual (alamat, harga, jam buka) seolah-olah pasti.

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
5. Commit + push → Vercel auto deploy
6. Cek halaman live di mobile viewport (landing, tambah item, checkout sampai konfirmasi)
7. Isi laporan sesuai `REPORT.md`
8. Kirim: URL live + draft pesan WA singkat untuk tim customer

Jangan ubah komponen template saat mengerjakan lead. Kalau template perlu diubah, catat di laporan sebagai temuan, jangan dikerjakan di sesi lead.

## Gaya penulisan

- Copy website dan pesan WA dalam Bahasa Indonesia yang ramah dan singkat
- Hindari em dash dan en dash di semua teks
