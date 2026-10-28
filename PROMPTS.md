# Prompt Sesi

Jalankan tiap sesi di sesi Claude Code yang **baru** (`/clear` atau terminal baru) supaya konteks dan hasil pengukuran tidak tercampur.

---

## Sesi 0: Bangun template (sekali saja, tidak masuk perbandingan)

Status: **selesai**, live di https://sopan-resto-mockup.vercel.app/r/contoh. Sudah termasuk sheet opsi menu, keranjang otomatis terbuka saat tambah, banner promo + confetti, checkout bersection dengan foto produk, motion show-up dan scroll reveal, serta 7 template (classic, luxury, simple, editorial, playful, heritage, bento). Tiap resto mendapat 3 versi dalam satu slug, dengan tombol pindah versi dan logo Sopan yang mengarah ke sopan.id di banner. Contoh live: /r/contoh (3 versi), /r/contoh-luxury, /r/contoh-simple, /r/contoh-editorial, /r/contoh-playful, /r/contoh-heritage, /r/contoh-bento (lihat CLAUDE.md).

```
Baca CLAUDE.md. Bangun template Next.js sesuai dokumen itu.

1. Telusuri Figma file A9Qge7GiORgC0rpzLM4QuW mulai dari node 3911:1339, lalu parent dan sibling-nya, untuk header, hero, menu, keranjang, dan checkout. Ambil design context dan aset yang dibutuhkan.
2. Implementasi landing + checkout flow, mobile first.
3. Buat satu data contoh di data/restaurants/contoh.json memakai isi menu dari frame Figma.
4. Pastikan build lolos, push, dan deploy ke Vercel.
5. Laporkan URL live dan daftar komponen yang dibuat.

Tanya dulu kalau ada yang ambigu sebelum mulai coding.
```

---

## Sesi 1: Skema a (nama brand saja)

```
Baca CLAUDE.md dan REPORT.md. Kerjakan satu lead dengan SKEMA A.

Input:
- Nama restoran: Ayam Goreng Kremes Charista
- Kota: belum diketahui. Temukan lewat web search. Kalau ada beberapa cabang, pilih satu cabang yang datanya paling lengkap, sebut cabang itu di tagline atau alamat, dan catat "cabang" di meta.needsConfirmation.

Cari info publik (nama, alamat, jam buka, jenis masakan, menu populer, kisaran harga, warna brand) lewat web search. Cari juga logo resto lewat Google mengikuti aturan logo di CLAUDE.md. Jangan ambil foto dari platform delivery, Google, atau Google Maps. Pakai foto dari perpustakaan data/library.json (lihat CLAUDE.md); hanya kalau tidak ada yang mirip, pakai foto bebas lisensi. Tandai semua data yang tidak pasti di meta.needsConfirmation.

Template: pilih 3 dari 7 template yang paling cocok mengikuti bagian "Template" di CLAUDE.md (kategori, kisaran harga, warna brand, kesan resto), urut dari yang paling cocok. Isi field templates dengan ketiganya, brandColor yang lolos cek kontras di ketiga template, dan headline. Tulis 3 template, urutan, dan alasannya di laporan.

Opsi menu dan promo (ikuti "Panduan isi opsi dan promo" di CLAUDE.md):
- Tambahkan opsi sederhana per kategori: level pedas untuk makanan berbumbu, ukuran untuk minuman. Tambahan harga Rp0 kecuali ada sumber.
- Isi promo contoh (min Rp100.000, diskon 55%, maks Rp30.000) supaya banner promo tampil.
- Catat "options" dan "promo" di meta.needsConfirmation.

Ikuti alur kerja per lead di CLAUDE.md sampai live, termasuk QA langkah 6 dengan npm run qa -- <slug> (semua cek harus PASS), lalu isi laporan sesuai REPORT.md di reports/<tanggal>-<slug>-skema-a.md.
Jangan ubah komponen template. Kalau ada yang perlu diubah di template, catat sebagai temuan di laporan.
Catat jam mulai sekarang, dan catat jam selesai saat laporan ditulis.

```

---

## Sesi 2: Skema b (data dari owner)

```
Baca CLAUDE.md dan REPORT.md. Kerjakan satu lead dengan SKEMA B.

Input:
- Nama restoran: <NAMA>
- Kota: <KOTA>
- Menu: <tempel daftar menu + harga>
- Foto: <lampirkan atau sebut path file, minimal 3>
- Info lain (opsional): alamat, jam buka, nomor WA
- Varian/opsi menu (opsional): <misal level pedas, ukuran minuman, beserta tambahan harga>
- Promo (opsional): <misal diskon 20% min belanja Rp100.000>

Gunakan hanya data dari input ini. Jangan melakukan web search kecuali untuk hal yang benar-benar kosong, dan catat kalau melakukannya. Menu tanpa foto dari owner boleh memakai foto perpustakaan `data/library.json`.

Template: pilih 3 dari 7 template yang paling cocok mengikuti bagian "Template" di CLAUDE.md (kategori, kisaran harga, warna brand, kesan resto), urut dari yang paling cocok. Isi field templates dengan ketiganya, brandColor yang lolos cek kontras di ketiga template, dan headline. Tulis 3 template, urutan, dan alasannya di laporan.

Opsi menu dan promo (ikuti "Panduan isi opsi dan promo" di CLAUDE.md):
- Kalau owner memberi varian (level pedas, ukuran, topping) dan promo, pakai persis seperti itu.
- Kalau tidak ada, tambahkan opsi generik Rp0 dan promo contoh, lalu catat "options" dan "promo" di meta.needsConfirmation.

Ikuti alur kerja per lead di CLAUDE.md sampai live, termasuk QA langkah 6 dengan `npm run qa -- <slug>` (semua cek harus PASS), lalu isi laporan sesuai REPORT.md.
Catat jam mulai sekarang.
```

---

## Supaya perbandingan adil

- Pakai restoran yang sama untuk sesi 1 dan 2
- Template tidak diubah di antara kedua sesi
- Model dan setting Claude Code sama
- Jangan bantu manual di tengah sesi; kalau terpaksa, catat sebagai intervensi
