# Laporan: Dapur Amali, Skema b

## Ringkasan
- URL live: https://sopan-resto-mockup.vercel.app/r/dapur-amali
- Template dipilih (3, urut dari versi utama) + alasan: `luxury`, `classic`, `editorial`.
  1. `luxury` (versi utama): harga rata-rata jauh di atas Rp75.000 (Sop Buntut Rp240.000, Brisket Rp575.000), dan foto dari buku menu owner terkesan premium (beludru merah tua, nampan perak, mangkuk keramik). Dua foto menu pertama (Sop Djanda, Sop Buntut) jadi tile hero.
  2. `classic`: inti menunya masakan rumahan Indonesia (sop, opor). Gelap hijau + emas cocok dengan nuansa kayu dan perak di foto.
  3. `editorial`: alternatif yang lebih terang dan santai, sesuai pola fine dining di CLAUDE.md (`luxury`, `editorial`, `classic`).
  - `brandColor` `#9c7638` (emas tua dari aksen buku menu). Kontras: luxury 4,75, classic 3,99, editorial 3,43. Emas default `#b88f4d` gagal di editorial (2,45).
- Status: Selesai dengan catatan (QA 91/91 PASS di ketiga versi; alamat, jam, WA masih placeholder karena resto belum buka)
- Jam mulai: 02:47 (28 Okt 2026)
- Jam selesai: 02:58 (28 Okt 2026)
- Durasi total: sekitar 11 menit

## Usage
Diukur dari transkrip lokal Claude Code (`~/.claude/projects/.../59d7efc8-*.jsonl`), hanya prompt pertama (02:47 sampai 02:58). Pertanyaan lanjutan setelah laporan tidak dihitung.
- Token input / output: 4,67 juta input (78 tanpa cache, 97.554 tulis cache, 4.571.874 baca cache) / 18.964 output
- Biaya: setara API sekitar US$2,07 (Opus 5.5: input $4, output $20, tulis cache 1 jam $8, baca cache $0,20 per juta token). Di paket langganan ini memotong kuota, bukan tagihan.
- Jumlah turn: 1 prompt user, 37 panggilan model
- Jumlah tool call: 44
- Jumlah web search / fetch: 0 (sesuai instruksi, resto belum buka)

## Waktu per tahap
| Tahap | Durasi |
|---|---|
| Kumpulkan data | ~2 menit (baca prompt, REPORT.md, 6 foto) |
| Siapkan aset | ~3 menit (crop 6 foto, 1 kali crop ulang) |
| Tulis JSON | ~2 menit |
| Build + deploy | ~2 menit |
| QA live | ~6 menit (2 kali jalan @ ~2,5 menit; jalan kedua setelah ganti headline) |

## Kualitas data
- Jumlah menu yang tampil: 5 menu dalam 3 kategori (Sop, Opor, Daging Asap)
- Jumlah foto yang relevan: 5 dari 5 dari owner, ditambah hero dari foto Sop Djanda. 4 foto hidangan, 1 foto kemasan (brisket).
- Field di needsConfirmation: city, address, hours, whatsapp, description, options, promo, brandColor, foto Sop Djanda, nama Opor Sapi Asap, nama Sop Buntut, foto Smoked Beef Brisket
- Data yang kemungkinan salah:
  - Sop Djanda: foto sop bening dengan sambal ijo dicocokkan berdasarkan dugaan (tidak ada label di foto).
  - Nama di foto buku menu berbeda dari daftar harga: "Opor Susu Sapi Asap" (dipakai: Opor Sapi Asap) dan "Sop Paling Buntut" (dipakai: Sop Buntut).
  - Foto brisket adalah kemasan bermerek "SMOKED HOUSE.ID", bukan Dapur Amali. Perlu dicek apakah produk titipan/reseller, dan apakah owner punya foto brisket yang sudah diiris.
  - Deskripsi ditulis dari isi foto (daging, sambal ijo, telur, bawang goreng, kentang, wortel), belum dicek owner.
  - Kota, alamat, jam buka, WA: placeholder ("Segera hadir", "Alamat menyusul", "Segera buka, November 2026", 6281200000000). Peta checkout berpusat ke "Alamat menyusul", jadi lokasinya belum bermakna.
  - Opsi: "Level pedas" (wajib, Rp0) hanya di kategori Sop. Opor dan Brisket sengaja tanpa opsi: QA memakai menu tanpa opsi pertama untuk tes keranjang, dan kalau itu Brisket (Rp575.000) syarat promo langsung tercapai sehingga cek banner promo gagal.
  - Promo contoh: min Rp200.000 (sekitar 3 kali harga menu yang paling sering dibeli, Rp55.000 sampai Rp65.000), diskon 20%, maks Rp40.000. Persen lebih kecil dari contoh 55% karena ada menu ratusan ribu.
- Sumber yang dipakai: owner (daftar harga dan 5 foto di folder CASE 2)

## Masalah
- Langkah yang gagal / diulang: crop pertama Opor Sapi Asap masih memuat nomor halaman "19" dan tepi mangkuk lain, Sop Buntut memuat tepi piring opor. Di-crop ulang sebelum commit.
- Intervensi manual dari user: tidak ada
- Temuan untuk template (jangan dikerjakan di sesi ini):
  1. `scripts/qa.mjs` memakai menu tanpa opsi pertama untuk tes keranjang, lalu menguji banner promo. Kalau menu tanpa opsi pertama mahal (di sini Brisket Rp575.000), syarat promo langsung tercapai dan cek gagal. Akibatnya pilihan opsi di data jadi menyesuaikan QA (Opor dibuat tanpa opsi "Porsi"). Lebih baik QA memilih menu tanpa opsi termurah.
  2. Peta checkout (`DeliveryMap`) memakai `address` resto. Untuk resto yang belum punya alamat ("Alamat menyusul"), peta menampilkan peta dunia. Bisa fallback ke `city`, atau sembunyikan peta sampai user mencari lokasi.
  3. Header `editorial` dan bar info menampilkan `city` ("Segera hadir") apa adanya. Tidak salah, tapi untuk resto belum buka mungkin perlu penanda "Segera buka" yang lebih jelas.
- Perubahan data setelah QA pertama: `headline` diganti dari "Segera buka November 2026" ke "Sop, opor, dan daging asap", karena di hero `luxury` headline dan tagline sama-sama menulis "Segera buka November 2026". Info segera buka tetap ada di tagline dan jam buka. QA diulang, 91/91 PASS.

## Penilaian subjektif (1 sampai 5)
- Kemiripan dengan resto asli: 4 (menu, harga, dan foto dari owner; resto belum buka)
- Kualitas visual: 4 (foto owner kuat; foto brisket berupa kemasan, hero desktop luxury sedikit di-upscale karena sumber hanya 903px)
- Siap dikirim ke lead tanpa edit: 4 (alamat dan WA placeholder, foto brisket kemasan bermerek lain)

## Draft pesan WA
Halo Kak, salam kenal dari Sopan 👋

Selamat ya untuk rencana pembukaan Dapur Amali November nanti! Kami sudah buatkan contoh website pemesanan pakai menu dan foto dari Kakak:
https://sopan-resto-mockup.vercel.app/r/dapur-amali

Ada 3 pilihan gaya (Mewah, Klasik, Editorial) yang bisa dipindah lewat tombol di bagian atas halaman. Pelanggan bisa pilih menu, checkout, dan pesanan masuk langsung ke WA resto, tanpa potongan aplikasi.

Alamat, jam buka, dan nomor WA masih kami isi sementara. Boleh Kakak cek dan kabari gaya mana yang paling cocok? Kami siap bantu sampai siap launching 🙏
