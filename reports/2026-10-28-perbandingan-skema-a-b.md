# Perbandingan Skema a vs Skema b

Skema a: Ayam Goreng Kremes Charista (nama saja, riset web). Skema b: Dapur Amali (nama, menu, harga, foto dari owner).
Token dan biaya diukur dari transkrip lokal Claude Code, hanya prompt pertama tiap sesi. Biaya dihitung dengan harga API Opus 5.5 ($4 input, $20 output, $8 tulis cache 1 jam, $0,20 baca cache per juta token).

| Aspek | Skema a (Charista) | Skema b (Dapur Amali) |
|---|---|---|
| Durasi | ~32 menit (01:00 sampai 01:32, termasuk 2 QA ulang) | ~11 menit (02:47 sampai 02:58) |
| Token total | 3,30 juta input (97% baca cache) / 15.719 output | 4,67 juta input (98% baca cache) / 18.964 output |
| Biaya (setara API) | ~US$1,65 | ~US$2,07 |
| Tool call | 40 (28 panggilan model) | 44 (37 panggilan model) |
| Web search / fetch | 7 | 0 |
| Template | 1 versi saat sesi (3 versi ditambahkan belakangan) | 3 versi langsung (luxury, classic, editorial) |
| Akurasi data | Sedang: harga dari direktori 2023, jam buka dan cabang dipilih dari sumber yang berbeda-beda, WA placeholder | Tinggi untuk menu dan harga (dari owner); alamat, jam, WA placeholder karena resto belum buka |
| Kualitas foto | Generik dari perpustakaan (17 dari 24 cocok langsung) | Foto asli owner (5 dari 5), perlu crop; 1 foto kemasan |
| Siap kirim tanpa edit | 4 dari 5 | 4 dari 5 |
| Intervensi manual | Tidak ada (logo resmi diberikan tim setelah sesi) | Tidak ada |

## Catatan
- Skema b lebih cepat (11 vs 32 menit) karena tanpa riset, dan QA lolos di percobaan pertama. Skema a kehilangan waktu di QA ulang (deskripsi kepanjangan, Chrome tertutup karena layar tidur).
- Skema b sedikit lebih mahal karena membaca 6 foto owner (gambar menambah konteks), membuat 3 versi, dan menjalankan QA 3 template dua kali. Sebagian besar biaya di kedua sesi berasal dari pembacaan cache konteks (CLAUDE.md, prompt sistem) di tiap panggilan model, jadi jumlah panggilan model paling menentukan biaya.
- Perbandingan belum sepenuhnya setara: skema a dikerjakan sebelum sistem 3 template ada, jadi biayanya untuk 1 versi.
- Angka biaya adalah setara harga API. Di paket langganan Claude, pemakaian ini memotong kuota, bukan tagihan per token.
