# Template Laporan Sesi

Di akhir sesi, Claude Code menulis laporan ke `reports/<tanggal>-<slug>-skema-<a|b>.md` dengan format di bawah.

## Cara mengukur

**Token dan biaya paling akurat:** jalankan sesi secara headless, outputnya JSON berisi durasi, jumlah turn, usage token, dan biaya.

```bash
claude -p "$(cat prompt-skema-a.txt)" --output-format json > runs/skema-a.json
claude -p "$(cat prompt-skema-b.txt)" --output-format json > runs/skema-b.json
```

Kalau dijalankan interaktif, cek `/cost` (atau usage di akun) tepat sebelum dan sesudah sesi.

## Format laporan

```markdown
# Laporan: <Nama Resto>, Skema <a|b>

## Ringkasan
- URL live:
- Template dipilih (3, urut dari versi utama) + alasan:
- Status: Selesai / Selesai dengan catatan / Gagal
- Jam mulai:
- Jam selesai:
- Durasi total:

## Usage
- Token input / output: (dari JSON headless atau /cost)
- Biaya:
- Jumlah turn:
- Jumlah tool call:
- Jumlah web search / fetch:

## Waktu per tahap
| Tahap | Durasi |
|---|---|
| Kumpulkan data | |
| Siapkan aset | |
| Tulis JSON | |
| Build + deploy | |
| QA live | |

## Kualitas data
- Jumlah menu yang tampil:
- Jumlah foto yang relevan:
- Field di needsConfirmation:
- Data yang kemungkinan salah:
- Sumber yang dipakai:

## Masalah
- Langkah yang gagal / diulang:
- Intervensi manual dari user:
- Temuan untuk template (jangan dikerjakan di sesi ini):

## Penilaian subjektif (1 sampai 5)
- Kemiripan dengan resto asli:
- Kualitas visual:
- Siap dikirim ke lead tanpa edit:

## Draft pesan WA
<pesan singkat untuk tim customer>
```

## Tabel perbandingan akhir (diisi manual setelah 2 sesi)

| Aspek | Skema a | Skema b |
|---|---|---|
| Durasi | | |
| Token total | | |
| Biaya | | |
| Tool call | | |
| Akurasi data | | |
| Kualitas foto | | |
| Siap kirim tanpa edit | | |
| Intervensi manual | | |
