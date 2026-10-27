# Perbandingan Skema a vs Skema b

Skema a: Ayam Goreng Kremes Charista (nama saja, riset web). Skema b: Dapur Amali (nama, menu, harga, foto dari owner).
Angka dihitung dari usage token tiap panggilan model, jumlah tool call, dan jam tiap langkah di transkrip Claude Code. Waktu menunggu user tidak dihitung. Biaya memakai harga API Opus 5.5 ($4 input, $20 output, $8 tulis cache 1 jam, $0,20 baca cache per juta token).

| Aspek | Skema a (Charista) | Skema b (Dapur Amali) |
|---|---|---|
| Durasi | **19,5 menit** (sesi awal 8,5 + revisi template 6,5 + revisi logo 4,5) | **11 menit** |
| Token total | 6,72 juta input / 32.119 output | 4,67 juta input / 18.964 output |
| Biaya (setara API) | **US$3,13** (sesi awal 1,65 + revisi template 0,92 + revisi logo 0,56) | **US$2,07** |
| Panggilan model | 56 | 37 |
| Tool call | 74 | 44 |
| Web search / fetch | 12 | 0 |
| Template | 1 versi di sesi awal, 2 versi ditambah saat revisi | 3 versi langsung (luxury, classic, editorial) |
| Akurasi data | Sedang: harga dari direktori 2023, jam buka dan cabang dipilih dari sumber yang berbeda, WA placeholder | Tinggi untuk menu dan harga (dari owner); alamat, jam, WA placeholder karena resto belum buka |
| Kualitas foto | Generik dari perpustakaan (17 dari 24 cocok langsung) | Foto asli owner (5 dari 5), di-crop; 1 foto kemasan |
| Logo | Logo resmi dari tim Sopan saat revisi | Tidak ada, header memakai nama resto |
| Siap kirim tanpa edit | 4 dari 5 | 4 dari 5 |
| Intervensi manual | 2 putaran revisi: tambah 2 template, lalu logo resmi dari tim | Tidak ada |

## Catatan
- Untuk hasil yang setara (3 versi, QA lolos), skema b lebih cepat dan lebih murah karena selesai dalam satu jalan. Skema a dikerjakan dalam tiga tahap: sesi awal, lalu dua putaran revisi.
- Sebagian besar biaya di kedua skema berasal dari pembacaan cache konteks (CLAUDE.md, prompt sistem) di tiap panggilan model, jadi jumlah panggilan model paling menentukan biaya.
- Skema a lebih banyak tool call karena riset web dan dua putaran revisi. Skema b lebih banyak membaca gambar (foto owner) dan menjalankan QA 3 template dua kali (sekitar 2,5 menit per jalan).
- Pelajaran: siapkan semua input (3 template, logo) sejak awal supaya lead selesai dalam satu jalan seperti skema b, dan kerjakan revisi lead di sesi tersendiri.
- Angka biaya adalah setara harga API. Di paket langganan Claude, pemakaian ini memotong kuota, bukan tagihan per token.

## Dashboard
Versi visual dengan grafik: https://claude.ai/artifact/PoezBDPsjF5eN81tAsbyEx
