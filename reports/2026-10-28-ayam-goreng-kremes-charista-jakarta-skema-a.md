# Laporan: Ayam Goreng Kremes Charista, Skema a

## Ringkasan
- URL live: https://sopan-resto-mockup.vercel.app/r/ayam-goreng-kremes-charista-jakarta
- Status: Selesai dengan catatan (QA 29/29 PASS, beberapa data perlu konfirmasi owner)
- Jam mulai: 01:00 (28 Okt 2026)
- Jam selesai: 01:08
- Durasi total: sekitar 8 menit
- Template dipilih (3, urut dari versi utama) + alasan: `simple`, `classic`, `playful`. Ayam goreng kremes dengan satu menu andalan dan brand oranye kecokelatan paling pas di `simple` (foto menu besar, warna brand kuat); `classic` dipertahankan karena itu versi awal yang sudah dibuat; `playful` sebagai alternatif yang lebih muda dan ramai.

## Pembaruan setelah sesi (28 Okt 2026, di luar pengukuran)
- Sesi asli dibuat sebelum ada sistem 5 template, jadi hanya punya satu versi (`classic`). Setelah template baru selesai, lead ini ditambah 2 template (`simple` sebagai versi utama dan `playful`) dan `headline` "Ayam kremes. Renyah gurih.". Waktu tambahan ini tidak dihitung di durasi di atas.
- URL tetap `/r/ayam-goreng-kremes-charista-jakarta` (membuka versi Simpel). Versi lain: `/simple`, `/classic`, `/playful`, bisa dipindah lewat tombol di banner.
- Logo: dicari lewat Google sesuai aturan baru. Gambar berlabel "logo" di direktori ternyata foto makanan dari GoFood (tidak dipakai), dan foto profil Instagram tidak bisa diambil. Logo masuk `needsConfirmation`; minta file logo dari owner.
- Logo resmi kemudian diberikan tim Sopan: dipotong margin putihnya dan dipasang di header (chip putih, terbaca di ketiga versi). `brandColor` diganti dari tebakan `#B5561C` ke merah logo `#dd1b1b`, lolos cek kontras di ketiga template.

## Usage
Diukur dari transkrip lokal Claude Code (`~/.claude/projects/.../f594119e-*.jsonl`), hanya prompt pertama (kerja 01:00 sampai 01:08, termasuk QA ulang). Penambahan 3 template dan logo setelahnya dikerjakan di sesi lain dan tidak dihitung.
- Token input / output: 3,30 juta input (58 tanpa cache, 87.036 tulis cache, 3.212.275 baca cache) / 15.719 output
- Biaya: setara API sekitar US$1,65 (Opus 5.5: input $4, output $20, tulis cache 1 jam $8, baca cache $0,20 per juta token). Di paket langganan ini memotong kuota, bukan tagihan.
- Jumlah turn: 1 prompt user, 28 panggilan model
- Jumlah tool call: 40
- Jumlah web search / fetch: 7

## Waktu per tahap
| Tahap | Durasi |
|---|---|
| Kumpulkan data | ~2 menit |
| Siapkan aset | 0 (semua dari perpustakaan) |
| Tulis JSON | ~1 menit |
| Build + deploy | ~1 menit (deploy Vercel sekitar 40 detik) |
| QA live | ~4 menit (termasuk 1 perbaikan data dan 2 kali ulang karena Chrome QA tertutup) |

## Kualitas data
- Jumlah menu yang tampil: 24 menu dalam 5 kategori (Paket Nasi, Ayam, Nasi & Mie, Tambahan, Minuman)
- Jumlah foto yang relevan: 17 dari 24 cocok langsung (ayam goreng, geprek, bakar, gudeg, tahu, es teh, es jeruk, es lemon tea). 7 memakai foto paling mirip, dicatat di needsConfirmation.
- Field di needsConfirmation: cabang, whatsapp, hours, price, brandColor, options, promo, menu yang tidak dimasukkan, heroImage, image untuk 7 menu
- Data yang kemungkinan salah:
  - Harga dari direktori yang terakhir diperbarui April 2023. Harga GoFood saat ini lebih tinggi (Paket A Rp34.500 vs Rp29.500), sebagian karena markup platform.
  - Jam buka: Instagram menyebut Senin sampai Sabtu 09.30 sampai 20.00; direktori 2023 menulis Selasa tutup 18.00 dan Rabu 19.00. Dipakai versi Instagram.
  - WhatsApp: placeholder 6281200000000, tidak ditemukan nomor publik.
  - Cabang: dipilih Kampung Melayu (Jl. Otista 1 No. 5) karena datanya paling lengkap. Ada cabang lain di Jl. Otista Raya No.60A, Bidara Cina.
  - Opsi "Potongan: Paha/Dada" berdasarkan nama menu asli ("Paha/Dada"); "Level sambal" dan opsi minuman generik Rp0.
- Sumber yang dipakai:
  - carikulinerindonesia.com (halaman resto Kampung Melayu dan daftar cabang)
  - GoFood (teks harga sebagai pembanding, tanpa foto)
  - Instagram @ayamgorengkremescharista (jam buka, lewat hasil web search)

## Masalah
- Langkah yang gagal / diulang:
  - QA pertama: scroll horizontal di 390px (scrollWidth 479). Penyebab: deskripsi menu panjang. Diatasi di data dengan memendekkan deskripsi (maks 29 karakter), push ulang, lalu PASS.
  - Chrome QA tertutup sendiri dua kali (layar Mac tidur). Lolos setelah dijalankan dengan `caffeinate`.
- Intervensi manual dari user: tidak ada
- Temuan untuk template (jangan dikerjakan di sesi ini):
  1. Grid menu di `MenuSection` tidak punya `grid-cols-1` / `minmax(0,1fr)` di mobile, jadi deskripsi `.truncate` yang panjang melebarkan kolom dan memicu scroll horizontal. Perbaikan: tambah `grid-cols-1` (atau `grid-cols-[minmax(0,1fr)]`) pada grid mobile. Setelah itu deskripsi panjang akan terpotong rapi.
  2. Bar info hero menulis "Buka senin sampai Sabtu", huruf pertama `hours` jadi kecil. Lebih rapi kalau kapitalisasi dibiarkan apa adanya.
  3. `scripts/qa.mjs` rawan gagal kalau layar Mac tidur. Bisa dibungkus `caffeinate -dimsu` di skrip `qa`.

## Penilaian subjektif (1 sampai 5)
- Kemiripan dengan resto asli: 4 (menu dan harga dari sumber nyata, foto generik)
- Kualitas visual: 4
- Siap dikirim ke lead tanpa edit: 4 (nomor WA placeholder hanya muncul di halaman konfirmasi)

## Draft pesan WA
Halo Kak, salam kenal dari Sopan 👋

Kami sudah buatkan contoh website pemesanan untuk Ayam Goreng Kremes Charista:
https://sopan-resto-mockup.vercel.app/r/ayam-goreng-kremes-charista-jakarta

Pelanggan bisa pilih menu, level sambal, paha atau dada, lalu checkout dan pesanan masuk langsung ke WA resto, tanpa potongan aplikasi. Menu dan harga kami ambil dari info publik, jadi mungkin ada yang perlu disesuaikan.

Boleh Kakak cek dan kabari kalau ada yang mau diubah? Kami siap bantu sampai jadi 🙏
