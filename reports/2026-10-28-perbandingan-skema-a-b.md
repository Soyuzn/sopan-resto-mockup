# Perbandingan Skema a vs Skema b

Skema a: Ayam Goreng Kremes Charista (nama saja, riset web). Skema b: Dapur Amali (nama, menu, harga, foto dari owner).
Token dan biaya diukur dari transkrip lokal Claude Code, hanya prompt pertama tiap sesi. Biaya dihitung dengan harga API Opus 5.5 ($4 input, $20 output, $8 tulis cache 1 jam, $0,20 baca cache per juta token).

| Aspek | Skema a (Charista) | Skema b (Dapur Amali) |
|---|---|---|
| Durasi | Aktual: 8,5 menit sesi awal + 12,3 menit revisi = **20,8 menit**. Revisi di sesi baru (estimasi): **~19,5 menit** | ~11 menit (02:47 sampai 02:58, termasuk 1 QA ulang) |
| Token total | Sesi awal 3,30 juta input / 15.719 output; revisi 18,5 juta input / 14.880 output | 4,67 juta input (98% baca cache) / 18.964 output |
| Biaya (setara API) | Aktual: US$1,65 + US$4,25 revisi = **US$5,90**. Revisi di sesi baru (estimasi): US$1,65 + ~US$1,48 = **~US$3,13** | ~US$2,07 |
| Tool call | 40 + 31 revisi = 71 (28 + 25 panggilan model) | 44 (37 panggilan model) |
| Web search / fetch | 7 + 5 revisi = 12 | 0 |
| Template | 1 versi saat sesi (3 versi ditambahkan belakangan) | 3 versi langsung (luxury, classic, editorial) |
| Akurasi data | Sedang: harga dari direktori 2023, jam buka dan cabang dipilih dari sumber yang berbeda-beda, WA placeholder | Tinggi untuk menu dan harga (dari owner); alamat, jam, WA placeholder karena resto belum buka |
| Kualitas foto | Generik dari perpustakaan (17 dari 24 cocok langsung) | Foto asli owner (5 dari 5), perlu crop; 1 foto kemasan |
| Siap kirim tanpa edit | 4 dari 5 | 4 dari 5 |
| Intervensi manual | 2 putaran revisi: tambah 2 template, lalu logo resmi dari tim | Tidak ada |

## Catatan
- Revisi Charista (di luar sesi awal) dikerjakan di sesi pembuatan template, dalam 2 putaran: 02:17 sampai 02:25 (tambah 2 template, cari logo, QA 3 versi) dan 02:34 sampai 02:39 (pasang logo resmi dari tim, ganti `brandColor`, QA ulang). Waktu menunggu user di antaranya tidak dihitung.
- Biaya revisi membengkak karena sesi template itu sudah sangat panjang: tiap panggilan model membaca rata-rata ~740 ribu token konteks, dibanding ~120 ribu di sesi lead yang bersih. Kalau revisi dikerjakan di sesi baru, biayanya diperkirakan sekitar US$1,48 dan waktunya sedikit lebih cepat (~11 menit, karena QA tetap jadi bagian terlama).
- Dengan revisi dihitung (bahkan kalau revisi di sesi baru), skema b tetap lebih cepat dan lebih murah untuk hasil yang setara (3 versi, QA lolos), karena dikerjakan sekali jalan.
- Tanpa revisi, durasinya mirip (8,5 vs 11 menit). Skema b tanpa riset web, tetapi menghabiskan waktu untuk melihat dan meng-crop 6 foto owner, lalu menjalankan QA untuk 3 template (masing-masing sekitar 2,5 menit) sebanyak dua kali. Skema a hanya punya 1 template, jadi QA-nya sekitar 1 menit per jalan, meskipun sempat diulang dua kali (deskripsi kepanjangan, Chrome tertutup karena layar tidur).
- Dibanding sesi awal skema a saja, skema b sedikit lebih mahal karena membaca 6 foto owner (gambar menambah konteks), membuat 3 versi, dan menjalankan QA 3 template dua kali. Sebagian besar biaya di kedua sesi berasal dari pembacaan cache konteks (CLAUDE.md, prompt sistem) di tiap panggilan model, jadi jumlah panggilan model paling menentukan biaya.
- Angka biaya adalah setara harga API. Di paket langganan Claude, pemakaian ini memotong kuota, bukan tagihan per token.

## Dashboard
Versi visual dengan grafik: https://claude.ai/artifact/PoezBDPsjF5eN81tAsbyEx
