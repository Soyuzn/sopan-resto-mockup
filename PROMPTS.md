# Prompt Sesi

Jalankan tiap sesi di sesi Claude Code yang **baru** (`/clear` atau terminal baru) supaya konteks dan hasil pengukuran tidak tercampur.

---

## Sesi 0: Bangun template (sekali saja, tidak masuk perbandingan)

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
- Nama restoran: <NAMA>
- Kota: <KOTA>

Cari info publik (nama, alamat, jam buka, jenis masakan, menu populer, kisaran harga) lewat web search. Jangan ambil foto dari platform delivery atau Google Maps; pakai foto bebas lisensi sesuai jenis makanan. Tandai semua data yang tidak pasti di meta.needsConfirmation.

Ikuti alur kerja per lead di CLAUDE.md sampai live, lalu isi laporan sesuai REPORT.md.
Catat jam mulai sekarang.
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

Gunakan hanya data dari input ini. Jangan melakukan web search kecuali untuk hal yang benar-benar kosong, dan catat kalau melakukannya.

Ikuti alur kerja per lead di CLAUDE.md sampai live, lalu isi laporan sesuai REPORT.md.
Catat jam mulai sekarang.
```

---

## Supaya perbandingan adil

- Pakai restoran yang sama untuk sesi 1 dan 2
- Template tidak diubah di antara kedua sesi
- Model dan setting Claude Code sama
- Jangan bantu manual di tengah sesi; kalau terpaksa, catat sebagai intervensi
