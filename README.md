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
