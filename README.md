# Web Telkomsel DS New Cluster Cianjur

Situs statis (HTML/CSS/JS), tanpa build step.

## Yang wajib diganti
Buka `script.js`, edit bagian `CONFIG` paling atas:
- `waNumber` → nomor WA format `628xxxxxxxxxx`
- `waDisplay` → nomor tampilan
- `products` / `events` → isi produk dan promo/event
- `location`, `mapUrl`, `hours`

## Deploy (GitHub → Vercel)
1. Buat repo baru di GitHub, upload semua file ini ke root repo.
2. Buka vercel.com → Add New → Project → pilih repo tersebut.
3. Framework Preset: **Other**. Build Command & Output Directory dikosongkan. Klik Deploy.
4. Setiap push ke GitHub otomatis ter-deploy ulang.

## Logo & gerak
- Logo: `assets/logo/logo-d2c-160.webp` (+360 untuk layar retina), favicon `favicon.png`.
- Animasi ada di bagian bawah `style.css` dan `motion.js`. Semua mati otomatis kalau perangkat memakai "kurangi gerakan".

## Chat tim (klik logo D2C di kiri atas)
- File `chat.js`: daftar `TIM` berisi nama, nomor WhatsApp (format `62xxxxxxxxxx`), dan foto di `assets/team/`.
- Tambah/ubah kontak cukup edit daftar itu; tampilan panel ada di bagian bawah `style.css`.

## Foto artis
- Daftar `artists` di `script.js` (foto di `assets/artists/`). Isi `name` kalau ingin ada keterangan di bawah foto.

## Photobox (menu di pojok kanan atas)
- Menu **Photobox** membuka tampilan baru di alamat `#photobox`. Kembali: tombol Back HP/browser, atau buka menu (garis tiga) lalu pilih **Dashboard**.
- File `photobox.js` (logika kamera, filter, strip foto) dan bagian `.pb` di `index.html` + `style.css`.
- Kamera hanya jalan di alamat **https** (Vercel sudah https) atau localhost. Kalau kamera ditolak, pengunjung bisa memilih 4 foto dari galeri.
- Mengubah teks di strip foto: cari `TELKOMSEL D2C CIANJUR` dan tagline di fungsi `compose()` pada `photobox.js`.

### Bentuk bingkai & teks (Photobox)
- Bentuk: **Strip 2×6** (3–4 foto), **Postcard 4×6** (1, 2, 4, atau 6 foto), **Polaroid 1:1**, **Wide**. Ukuran dan posisi tiap bentuk ada di fungsi `plan()` pada `photobox.js`.
- Teks bingkai (judul, teks bawah, tanggal) bisa diedit pengunjung. Isi awalnya ada di atribut `value` pada `#pbT1`, `#pbT2` di `index.html`.
- Hasil diunduh sebagai JPG. Menambah warna bingkai: tambah baris di `FRAMES` (`photobox.js`) dan satu chip di bagian "Warna bingkai" pada `index.html`.
