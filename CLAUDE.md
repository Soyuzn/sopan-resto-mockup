# Sopan Resto Mockup Generator

Konteks permanen untuk Claude Code. Baca file ini dulu di setiap sesi.

## Tujuan

Tim customer Sopan membalas leads pemilik restoran di WhatsApp dengan **link mockup website restoran mereka sendiri**: landing page sederhana + flow checkout. Targetnya cepat (menit, bukan jam) supaya lead belum dingin.

Satu codebase template, banyak restoran. **Tiap restoran = satu file data JSON = satu slug dengan 3 versi mockup** (3 dari 7 template yang paling cocok). Owner bisa berpindah versi lewat tombol di banner atas.

```
https://sopan-resto-mockup.vercel.app/r/<slug>             -> membuka versi utama (template pertama)
https://sopan-resto-mockup.vercel.app/r/<slug>/<template>  -> versi tertentu, misal /r/<slug>/simple
```

Link yang dikirim ke lead cukup `/r/<slug>`. Isi keranjang ikut terbawa saat pindah versi. Link lama `/r/<slug>/checkout` dan `/r/<slug>/konfirmasi` tetap jalan (diarahkan ke versi utama).

## Alur singkat (dari input sampai link)

1. Tim memberi data resto, salah satu dari dua bentuk:
   - **Nama saja (skema a):** riset lewat web search: alamat, jam buka, jenis masakan, menu dan harga, warna brand, dan **logo** (boleh dari Google, lihat Aturan aset). Semua yang tidak pasti masuk `meta.needsConfirmation`.
   - **Nama + menu + harga + produk (skema b):** langsung pakai data itu, tanpa riset kecuali untuk yang benar-benar kosong (misal logo atau alamat).
2. Setelah data terkumpul, **pilih 3 dari 7 template** yang paling cocok (lihat bagian Template), urutkan dari yang paling cocok.
3. Bangun mockup: tulis `data/restaurants/<slug>.json` dengan `templates` berisi 3 template itu, foto dari perpustakaan (`data/library.json`) atau foto owner, logo kalau ada. Template dan aset mengikuti Figma SONAR dan komponen yang sudah ada; jangan ubah komponen di sesi lead.
4. Hasil akhir: slug live di Vercel (`/r/<slug>`) dengan 3 versi, QA lolos, dan draft pesan WA. Tidak perlu menulis laporan (keputusan tim, 28 Oktober 2026).

Repo: `Soyuzn/sopan-resto-mockup` (private), branch `main` auto deploy ke Vercel. Contoh lengkap semua fitur: `/r/contoh` (`data/restaurants/contoh.json`).

## Sumber desain

- Figma file key: `A9Qge7GiORgC0rpzLM4QuW` (file SONAR), page "Campaign / Restoran", section "Dapur Saji / Homepage · Reference reconstructions"
- 7 template, masing-masing punya frame referensi berwarna (5 yang pertama juga punya wireframe abu-abu R1 sampai R5 di `3944:162`, `3944:366`, `3944:570`, `3944:777`, `3944:968`):

| `template` | Frame referensi | Node |
|---|---|---|
| `classic` | 02 · Sofra / Classic warm dining | `3893:833` |
| `luxury` | 01 · Qitchen / Luxury photographic | `3893:91` |
| `simple` | 03 · Savaro / Simple | `3893:1575` |
| `editorial` | 04 · Bramble / Neighbourhood editorial | `3893:1204` |
| `playful` | 05 · StreetWok / Playful | `3893:462` |
| `heritage` | 06 · Kopitiam / Heritage Peranakan | `3971:158` (komponen `3971:170`) |
| `bento` | 07 · Bento / Pastel modular | `3972:257` (komponen `3972:270`) |

  Figma hanya punya versi desktop (1440px). Layout mobile kelima template dirancang sendiri mengikuti visual system yang sama.
- Frame acuan menu classic: node `3911:1339` ("Full menu · two columns / full-width price and action")
  - Section per kategori (Nasi, Mie, Lauk & Camilan, Minuman), judul kategori + jumlah menu
  - Dish row 2 kolom dengan divider tengah
  - Item: foto 104x104 rounded, nama, deskripsi 1 baris, harga, tombol "+ Tambah" (state "Habis" untuk stok kosong)
- Header/hero dan frame checkout ada di page yang sama. Telusuri parent dan sibling frame dari node di atas via Figma MCP sebelum implementasi.
- Aset dari Figma boleh dipakai ulang (ikon, ilustrasi, foto contoh).
- Visual harus konsisten dengan flow SONAR yang sudah ada.

## Template (pilih 3 per resto)

Satu codebase, 7 gaya. Tiap resto mendapat **3 versi**: isi field `templates` di JSON resto dengan 3 template, urut dari yang paling cocok (yang pertama jadi versi utama di `/r/<slug>`). Field lama `template` (satu template) masih didukung, tapi jangan dipakai untuk lead baru. Cart, sheet opsi, checkout, dan konfirmasi sama di semua template, hanya warna, font, dan radiusnya yang mengikuti template. Yang berbeda strukturnya: header, hero, kartu menu, grid, dan tab kategori.

| `template` | Kesan | Cocok untuk | Font judul | `brandColor` default |
|---|---|---|---|---|
| `classic` | Gelap hijau hutan + emas, hangat, serif | Rumah makan keluarga, masakan rumahan Indonesia, harga menengah | Gilda Display | `#b88f4d` |
| `luxury` | Hitam + champagne, foto besar membulat, huruf kapital tipis | Fine dining, resto premium, steak, modern Indonesian, harga tinggi, suasana malam | Forum | `#d2c6a8` |
| `simple` | Putih + satu warna brand kuat, foto menu besar, huruf tebal | Fast casual, ayam goreng/geprek, burger, menu andalan sedikit, brand berwarna mencolok, anak muda | Bricolage Grotesque | `#de392d` |
| `editorial` | Hijau sage lembut, nama resto raksasa di atas foto, foto menu bulat | Kafe, coffee shop, brunch, bistro, makanan sehat, suasana santai | Forum | `#34462e` |
| `playful` | Hitam + merah + neon pink, huruf kondensed besar, kartu krem, ticker berjalan | Street food, mie/wok, bakso, seblak, kaki lima modern, late night, anak muda | Big Shoulders + Tilt Neon | `#d83a29` |
| `heritage` | Krem + teal tua + merah bata, pita ubin Peranakan, foto lengkung jendela ruko, kartu bergaris | Kopitiam, bakmi, nasi hainam, Chinese-Indo, masakan Peranakan, resto keluarga lama | Fraunces + DM Sans | `#0f4c4a` |
| `bento` | Krem terang + tile pastel (pink, butter, mint, lilac), hero grid bento, foto bulat, nav pill | Dessert, es, jajanan manis, minuman, bakery, kafe anak muda, menu warna-warni | Unbounded + Plus Jakarta Sans | `#231f3a` |

Cara memilih (urut dari yang paling menentukan):
1. **Kategori dan kisaran harga.** Harga rata-rata di atas Rp75.000 dan konsep dine-in premium: `luxury`. Kafe atau kopi sebagai menu utama: `editorial`. Satu menu andalan yang jelas (ayam goreng, geprek, burger): `simple`. Mie, bakso, wok, jajanan kaki lima: `playful`. Kopitiam, bakmi, Chinese-Indo, atau resto keluarga yang menonjolkan "sejak dulu": `heritage`. Dessert, es, minuman, bakery, atau jajanan manis: `bento`. Selain itu (rumah makan, warung keluarga, masakan daerah): `classic`.
2. **Warna brand resto** (logo, papan nama, kemasan). Kalau warna brand merah atau oranye terang, `simple` atau `playful` biasanya paling pas. Hijau, krem, atau cokelat: `editorial` atau `classic`. Teal, hijau tua, atau merah bata: `heritage`. Pastel atau warna-warni: `bento`. Hitam, emas, atau monokrom: `luxury`.
3. **Kesan dari foto atau ulasan publik.** Ramai dan muda: `playful`. Tenang dan estetik: `editorial`. Elegan: `luxury`. Tradisional dan hangat: `heritage`. Lucu dan ceria siang hari: `bento`.
4. Kalau ragu, pakai `classic` sebagai salah satu dari tiga.

**Tidak ada pasangan template yang tetap.** Ketiga template dipilih ulang untuk setiap resto, masing-masing berdasarkan kecocokannya dengan bisnis resto itu (kategori, harga, warna brand, kesan, foto yang ada). Template utama adalah yang paling cocok, lalu dua sisanya adalah template berikutnya yang juga cocok untuk resto itu. Jangan menyalin kombinasi dari resto lain atau dari contoh di bawah. Dua resto dengan template utama yang sama bisa mendapat dua template pendamping yang berbeda. Misal dua kopitiam: yang ramai dan muda bisa `["heritage", "playful", "simple"]`, yang tenang dan elegan bisa `["heritage", "luxury", "editorial"]`.

Usahakan ketiganya **berbeda karakter**, supaya owner benar-benar punya pilihan. Contoh di bawah hanya ilustrasi, bukan aturan: ayam goreng kremes `["simple", "playful", "classic"]`, kafe `["editorial", "simple", "luxury"]`, fine dining `["luxury", "editorial", "classic"]`. Urutan menentukan versi yang dibuka pertama. Sebutkan alasan tiap template untuk resto itu di ringkasan akhir sesi.

`brandColor` harus lolos cek kontras di **ketiga** template sekaligus. Warna menengah (tidak terlalu terang, tidak terlalu gelap) biasanya lolos di latar putih, sage, dan hitam. Kalau gagal, geser warna brand sedikit lebih gelap atau lebih terang (contoh: emas `#b88f4d` gagal di `simple`, `#a87d3d` lolos di classic, simple, dan playful).

Sebutkan 3 template, urutannya, dan alasannya di ringkasan akhir sesi (tanpa file laporan).

Aturan per template:
- `brandColor` dipakai untuk harga dan tombol di atas latar template, jadi validator menolak warna yang kontrasnya di bawah 3:1 terhadap latar (misal krem di `simple` yang putih). Kalau warna brand asli resto gagal, pakai versi yang lebih gelap atau lebih terang dari warna yang sama, atau pakai default template.
- `headline` (opsional, maksimal 40 karakter): kalimat pendek untuk hero `luxury`, `simple`, `playful`, `heritage`, dan `bento`. Pakai titik untuk memecah baris di `simple` dan `playful`, misal `"Ayam kremes. Bikin nagih."`. Tanpa `headline`, hero memakai nama resto (`playful` memakai "Hangat. Cepat.").
- `simple` memakai foto menu pertama yang tersedia sebagai foto hero dan sebagai "favorit". Taruh menu andalan di urutan pertama.
- `luxury` memakai foto dua menu pertama yang tersedia untuk tile di samping hero (desktop).
- `playful` menampilkan semua nama menu di ticker dan menu pertama di tiket "MENU PILIHAN". Jam buka di papan neon diambil dari `hours` kalau formatnya "10.00 sampai 21.00".
- `heritage` menulis nama 3 kategori pertama dan `city` di atas judul hero (misal "Kopi · Makanan · Jakarta Barat"), jadi beri nama kategori yang pendek. Tombol keranjang di header memakai `brandColor`.
- `heritage` memakai `heroImage` di bingkai lengkung tegak (5:5,6), jadi pilih foto yang hidangannya di tengah. Harga memakai merah bata template, tombol memakai `brandColor`.
- `bento` memakai `heroImage` di tile foto, menu pertama yang tersedia di tile "Favorit", `hours` di tile jam buka, dan `promo` di tile promo. Tiap kategori dapat warna pastel bergantian (pink, butter, mint, lilac), jadi `brandColor` sebaiknya gelap (tombol dan teks di atas pastel).
- `editorial` menampilkan nama resto sangat besar di tengah foto hero, jadi `heroImage` harus foto suasana atau meja yang tidak terlalu ramai di tengah.

Contoh live (data fiktif, untuk dilihat tim dan untuk QA):
- `/r/contoh`: satu resto dengan 3 versi (`classic`, `simple`, `playful`) dan tombol pindah versi di banner.
- `/r/contoh-heritage` (`heritage`, `playful`, `classic`, brand merah bata `#c8442e`) dan `/r/contoh-bento` (`bento`, `simple`, `editorial`, brand gelap `#231f3a`): masing-masing 3 versi. Kombinasinya dipilih untuk data fiktif itu saja, bukan pasangan baku.
- `/r/contoh-luxury`, `/r/contoh-simple`, `/r/contoh-editorial`, `/r/contoh-playful`: satu template masing-masing.

Kode: token warna dan font per template di `app/globals.css` (`:root:has([data-template=...])`), variant Tailwind `luxury:`, `simple:`, `editorial:`, `playful:`, `classic:`, `heritage:`, `bento:` untuk perbedaan kecil, dan komponen `Hero`, `Header`, `DishCard`, `MenuSection`, `CategoryNav` untuk perbedaan struktur. Daftar template dan warna default di `lib/format.ts` (`TEMPLATES`).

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
   - Footer kecil: "Dibuat dengan [mark Sopan] Sopan"
2. **Checkout flow**
   - Keranjang (drawer/sheet): ubah qty, hapus item, varian pilihan di bawah nama, subtotal
   - Banner promo di atas subtotal (pola "Tambah RpX lagi untuk dapat diskon 55%" seperti GoFood/GrabFood/ShopeeFood) dengan progress bar. Setelah syarat tercapai: "Hore! Diskon 55% dipakai, kamu hemat RpX", lalu subtotal dicoret dan total setelah diskon tampil. Diskon ikut ke checkout, konfirmasi, dan pesan WA.
   - **Confetti** saat user baru saja melewati syarat promo (diskon berubah dari 0 ke lebih dari 0), keluar dari posisi banner, dan banner "pop". Tidak muncul saat halaman dimuat ulang dengan keranjang yang sudah memenuhi syarat. Implementasi: `lib/confetti.ts` (DOM + Web Animations, tanpa library, dirender sebagai popover supaya tampil di atas sheet), dipicu dari `CartProvider`.
   - **Halaman checkout** (`components/Checkout.tsx`). Referensinya checkout SONAR (Bakmi Bintang Gading) yang dikirim tim: kolom kiri berisi form bersection, kolom kanan ringkasan yang menempel saat scroll. Jangan kembali ke form generik.
     - Breadcrumb "Menu › Checkout" dan judul besar
     - Section dengan label kecil kapital: CARA TERIMA PESANAN, DATA PEMESAN, PESANAN KAMU, RINGKASAN PEMBAYARAN, METODE BAYAR
     - Cara terima: 3 kartu dengan ikon + subjudul, urutan Antar "Ongkir dikonfirmasi resto" / Ambil sendiri "Tanpa ongkir" / Makan di tempat. **Antar terpilih secara default.**
     - Antar memunculkan **peta titik lokasi** (`components/DeliveryMap.tsx`), lalu "Alamat lengkap" dan "Detail untuk kurir (opsional)".
       - Peta: embed Google Maps tanpa API key (`maps.google.com/maps?q=...&output=embed`), awalnya berpusat di `address` resto.
       - User memindahkan pin lewat kolom "Cari lokasi" (tombol Cari atau Enter; Enter tidak men-submit form) atau tombol "Gunakan lokasi saat ini" (GPS browser, pesan jelas kalau izin ditolak atau lokasi tidak ketemu).
       - Hasil cari ikut mengisi "Alamat lengkap" kalau masih kosong.
       - Pin tidak bisa digeser (sengaja, supaya tanpa library dan API key). Kalau nanti perlu pin geser atau alamat otomatis dari koordinat, ganti ke Leaflet/OSM atau Maps JavaScript API.
       - Titik lokasi dikirim ke resto sebagai link Google Maps di pesan WA ("Titik lokasi: ...").
       - Peta memakai `address` resto, jadi pastikan `address` di JSON cukup spesifik (nama jalan + kota). Kalau alamat tidak pasti, minimal isi nama kota supaya peta tidak menunjuk tempat yang salah.
     - Data pemesan: Nama dan No. WhatsApp bersebelahan di desktop, lalu "Catatan untuk dapur (opsional)"
     - **Pesanan kamu: tiap item dengan foto produk**, nama, varian, harga baris, Hapus, stepper qty, dan link "+ Tambah menu"
     - Ringkasan: subtotal (jumlah item), diskon promo, ongkir (khusus Antar), total besar. Di bawahnya kartu "Kamu hemat RpX dengan pesan langsung di sini, tanpa potongan aplikasi" kalau diskon aktif, atau banner promo kalau belum.
     - Metode bayar (QRIS mock, Transfer mock) dan tombol "Bayar RpX" dengan ikon kartu. Di mobile, total + Bayar menempel di bawah layar.
     - Tidak dibuat (butuh backend atau API berbayar): pin yang bisa digeser, pilihan kurir dan ongkir otomatis, login.
   - Halaman konfirmasi: badge centang "pop", nomor pesanan dummy, daftar item **dengan foto**, diskon, total, blok bayar mock, tombol "Hubungi via WhatsApp"
3. Banner tipis di atas (`components/DemoBanner.tsx`), selalu memakai identitas Sopan, bukan `brandColor` resto:
   - Gradasi hijau Sopan (`#2E7D2C` ke `#3CA33B`), teks putih, pill putih "CONTOH", lalu "Tampilan website untuk **<nama resto>**, dibuat oleh [logo Sopan putih]". Di mobile ", dibuat" disembunyikan supaya tetap satu baris.
   - **Logo Sopan bisa diklik**, membuka https://www.sopan.id di tab baru.
   - **Tombol pindah versi** ("Lihat gaya: Simpel / Ceria / Klasik") kalau resto punya lebih dari satu template (`components/TemplateSwitcher.tsx`). Tombol membawa ke halaman yang sama di versi lain (menu, checkout, atau konfirmasi). Di mobile tombolnya turun ke baris kedua. Label: classic Klasik, luxury Mewah, simple Simpel, editorial Editorial, playful Ceria, heritage Tempo Dulu, bento Pastel.
   - Watermark outline "S" dari logo Sopan, dan kilau halus yang lewat tiap 6 detik (mati kalau reduce motion).
   - Aset Sopan di `public/sopan/`: `logo-white.svg` (logo lengkap putih), `mark.svg` (S dua warna hijau), `mark-outline.svg` (S garis putih). Jangan dipakai untuk aset resto.

Mobile first. Pemilik resto kemungkinan besar membuka link dari WA di HP.

### Motion (ringan, tanpa library)

CSS ada di `app/globals.css`, ditambah `components/Reveal.tsx` untuk scroll. Semua otomatis mati kalau `prefers-reduced-motion`.
- **Show-up saat halaman muncul**: elemen `.rise` naik dan fade satu per satu, dengan jeda lewat `--d`. Urutannya: judul hero 100ms, tagline 220ms, CTA 340ms, bar info 440ms, chip kategori 520ms. Foto hero `.hero-img` "settle" (zoom 1.08 ke 1). Breadcrumb checkout dan kartu konfirmasi juga `.rise`.
- **Pindah halaman**: `app/r/[slug]/template.tsx` membungkus tiap halaman dengan `.page-enter`, yang hanya mengubah opacity. Jangan pakai transform di wrapper halaman, karena merusak elemen `position: fixed` di dalamnya (bar keranjang, bar Bayar).
- **Item baru saat scroll**: bungkus dengan `<Reveal delay={ms}>`. Komponen ini memakai IntersectionObserver, jadi jalan di semua browser termasuk Safari lama. Item fade + naik 24px saat pertama terlihat. Kartu menu diberi jeda `(index % 4) * 70ms` supaya yang muncul bersamaan tampil berurutan. Section checkout juga memakai Reveal. State tersembunyi hanya berlaku kalau JS aktif (`@media (scripting: enabled)`), jadi konten tidak pernah hilang tanpa JS.
- **Tambah produk**: sheet/drawer slide masuk, badge keranjang dan badge tombol "bump", tombol mengecil sedikit saat ditekan (`.press`).
- **Promo tercapai**: confetti + banner "pop" (lihat Checkout flow).
- Entrance animation memakai fill `backwards`, supaya tidak ada transform yang tertinggal. Jangan menambah animasi panjang atau parallax. Motion harus terasa cepat di HP murah.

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
  "heroImage": "/library/hero-meja-nusantara.webp",
  "templates": ["simple", "playful", "classic"],
  "logo": "Opsional. /restaurants/<slug>/logo.webp",
  "headline": "Opsional. Ayam kremes. Bikin nagih.",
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
- `promo` (opsional): `minSubtotal`, `percent` (1 sampai 100), `maxDiscount` opsional. Tanpa `promo`, banner tidak muncul. Atur `minSubtotal` sekitar 3 sampai 4 kali harga menu rata-rata, supaya satu item saja belum memenuhi syarat dan banner "Tambah RpX lagi" sempat terlihat (QA akan gagal kalau item pertama langsung memenuhi syarat).
- `templates` (1 sampai 3 template berbeda, untuk lead baru selalu 3) dan `headline` (opsional): lihat bagian Template.
- `logo` (opsional): path lokal logo resto. Tampil di header dalam chip putih kecil supaya terbaca di semua template. Tanpa `logo`, header menampilkan nama resto sebagai teks.

Panduan isi opsi dan promo:
- Buat sederhana: maksimal 2 grup per kategori. Pola umum: makanan berbumbu → "Level pedas" (wajib, Rp0) dan "Porsi" (opsional, Jumbo berbayar). Minuman → "Ukuran" (wajib) dan "Gula" atau "Es" (opsional). Camilan biasanya tanpa opsi, supaya tombol tambah langsung membuka keranjang.
- Skema a: opsi generik boleh ditambahkan sebagai contoh, dengan semua tambahan harga Rp0 kecuali ada sumber. Promo boleh diisi sebagai contoh fitur (misal min Rp100.000, 55%, maks Rp30.000 untuk harga menu sekitar Rp25.000 sampai Rp35.000; sesuaikan untuk resto yang lebih mahal). Catat `"options"` dan `"promo"` di `meta.needsConfirmation`.
- Skema b: pakai opsi dan promo dari owner. Kalau owner tidak memberi, opsi generik Rp0 boleh, promo boleh sebagai contoh, dan keduanya dicatat di `needsConfirmation`.

## Aturan aset dan data

- **Jangan download atau pakai foto dari GoFood, GrabFood, ShopeeFood, Google Maps, atau Instagram resto.** Foto di sana milik platform atau fotografer, dan scraping melanggar ToS.
- Info teks publik yang umum (nama, alamat, jam buka, kategori masakan) boleh dicari lewat web search untuk dirangkum, dengan sumber dicatat di `meta.sources`.
- **Logo resto boleh diambil dari Google** (web search atau Google Images), karena mockup ini dibuat untuk resto itu sendiri. Aturannya:
  - Utamakan logo resmi: website resto, akun resmi, atau papan nama. Hindari logo buatan fans, logo yang terpotong, atau logo yang ada watermark-nya.
  - Pilih versi paling tajam (SVG atau PNG transparan kalau ada). Simpan ke `public/restaurants/<slug>/logo.<png|svg|webp>`, kompres PNG ke WebP dengan lebar maks 400px.
  - Isi field `logo` di JSON, catat URL sumbernya di `meta.sources`, dan tambahkan `"logo"` ke `meta.needsConfirmation`.
  - Kalau logo tidak ketemu atau kualitasnya jelek, jangan isi `logo`. Header akan menampilkan nama resto sebagai teks.
  - Izin ini **hanya untuk logo**. Foto makanan tetap tidak boleh diambil dari Google, Google Maps, GoFood, GrabFood, ShopeeFood, atau Instagram.
- **Perpustakaan foto generik** (`public/library/`, daftar di `data/library.json`): 50 foto menu Indonesia umum, 5 foto Italia (pizza, pasta), 5 foto dessert (es krim, tiramisu), dan 6 foto hero (termasuk trattoria, kedai es krim, kopitiam), gaya seragam (piring keramik krem, kain linen, cahaya hangat). Sumbernya gambar AI dari Figma (file "Sopan Resto Mockup · Photo Library", key `mRtxjGnbmmWMcdOb1olZt0`) dan contoh SONAR, jadi aman dipakai tanpa atribusi.
  - Cara pakai: cari menu di `data/library.json` lewat `name` atau `keywords`, lalu tulis path-nya langsung di JSON resto (misal `"image": "/library/soto-ayam.webp"`, `"heroImage": "/library/hero-meja-nusantara.webp"`). Tidak perlu menyalin file.
  - Menu yang tidak ada padanannya: pakai foto paling mirip dari kategori yang sama (misal "Soto Betawi" pakai `soto-ayam`), lalu catat `"image: <nama menu>"` di `meta.needsConfirmation`.
  - Kalau perpustakaan perlu ditambah, itu pekerjaan template (bukan sesi lead): generate di file Figma di atas dengan prompt gaya yang sama, kompres (menu 400px, hero 1200px), lalu tambahkan entri di `data/library.json` Taruh frame baru di section kategori yang sesuai di file Figma itu dan beri nama `<file> → /library/<file>.webp`.
  - File Figma itu dikelompokkan per section kategori (Hero, Nasi, Ayam & bebek, Berkuah, Mie, Seafood, Sayur, Camilan, Minuman, Dessert, Italia, Alternatif). Nama frame = nama file di `public/library/`. 13 foto dari contoh SONAR (misal `nasi-goreng`, `rendang`, `kopi-susu`, `hero-rendang`) tidak ada di file itu, hanya di repo.
- Foto untuk skema a: **pakai perpustakaan dulu**. Cari foto bebas lisensi (Unsplash/Pexels) hanya kalau tidak ada yang cukup mirip.
- Foto untuk skema b: pakai foto dari owner. Kompres ke WebP (`cwebp -q 80 -resize 1200 0`), lebar maks 1200px. Menu yang tidak ada fotonya dari owner boleh pakai perpustakaan.
- Simpan aset khusus resto di `public/restaurants/<slug>/`.
- Validator memeriksa semua path gambar benar-benar ada di `public/`, jadi salah ketik nama foto membuat build gagal.

## Alur kerja per lead

1. Terima input (skema a: nama saja; skema b: nama + menu + harga + produk; lihat `PROMPTS.md`)
2. Kumpulkan/rapikan data (skema a: riset web termasuk logo; skema b: pakai data owner)
3. **Pilih 3 template** (lihat bagian Template), lalu tulis `data/restaurants/<slug>.json` dengan `templates`
4. Siapkan aset gambar: foto dari perpustakaan atau owner, logo ke `public/restaurants/<slug>/`
5. `npm test` dan `npm run build` harus lolos
6. Commit + push ke `main` → Vercel auto deploy (sekitar 40 detik; cek dengan `vercel ls sopan-resto-mockup`). Izin `git add`, `git commit`, `git push`, `npm test`, `npm run build`, `npm run qa` sudah diberikan di `.claude/settings.json`; force push diblokir.
7. QA live: jalankan `npm run qa -- <slug>` setelah deploy Ready (skrip sudah dibungkus `caffeinate` supaya layar Mac tidak tidur di tengah QA). Skripnya (`scripts/qa.mjs`, Playwright dengan Chrome lokal) membaca JSON resto dan menjalankan semua cek di bawah **untuk setiap template** resto itu di 390px (landing juga di 1440px), lalu sekali untuk link `/r/<slug>`, tombol pindah versi, dan link logo Sopan. Screenshot tersimpan di `qa-output/<slug>/<template>-...png` dan skrip keluar dengan error kalau ada yang gagal. Untuk 3 template butuh sekitar 2 sampai 3 menit, jadi jalankan di background. Lihat screenshot `<template>-390-1-landing.png` dan `<template>-390-4-checkout.png` untuk cek visual. Yang dicek:
   - Landing tampil, foto termuat, tidak ada scroll horizontal
   - Tambah menu tanpa opsi: keranjang langsung terbuka
   - Tambah menu dengan opsi: tombol nonaktif sebelum grup wajib dipilih, harga ikut opsi, varian tampil di keranjang
   - Banner promo: sebelum dan sesudah syarat (diskon dan total berubah), confetti muncul tepat saat syarat tercapai
   - Halaman muncul dengan show-up bertahap, dan kartu menu muncul halus saat di-scroll (tidak ada yang tetap tersembunyi)
   - Checkout: Antar terpilih default, peta tampil di area resto, cari alamat memindahkan pin, foto produk tampil di "Pesanan kamu", bar Bayar menempel di bawah layar mobile
   - Ubah qty dan hapus di keranjang, lalu checkout sampai konfirmasi; cek pesan WA berisi varian dan diskon
   - Kalau ada cek yang gagal karena template (bukan data lead), sebutkan sebagai temuan di ringkasan akhir sesi, jangan ubah template
8. Tidak perlu laporan (`REPORT.md` dan `reports/` tidak dipakai lagi untuk lead baru)
9. Kirim: URL live `/r/<slug>` + draft pesan WA singkat untuk tim customer (sebut bahwa ada 3 pilihan gaya yang bisa dipindah lewat tombol di atas)

Jangan ubah komponen template saat mengerjakan lead. Kalau template perlu diubah, sebutkan sebagai temuan di ringkasan akhir sesi, jangan dikerjakan di sesi lead.

## Gaya penulisan

- Copy website dan pesan WA dalam Bahasa Indonesia yang ramah dan singkat
- Hindari em dash dan en dash di semua teks
