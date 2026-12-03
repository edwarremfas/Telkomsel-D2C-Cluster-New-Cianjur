# Komponen — Telkomsel New Cluster Cianjur (redesign)

Navbar
  variants  desktop (menu horizontal + tombol Pesan), mobile (burger + panel putih)
  states    default, hover link (garis merah), menu terbuka (aria-expanded)
  tokens    bg putih, navy, accent-action (tombol), tinggi 72px sticky
  a11y      burger punya aria-label/aria-expanded/aria-controls; link "Lewati ke konten"

Hero Support Event
  tokens    gradient accent-dark -> accent, on-accent, display italic 800 uppercase
  visual    panggung + lampu + penonton (SVG buatan sendiri), kartu SIM 3D (CSS) dengan ring cahaya
  states    kartu SIM masuk sekali saat load; mati bila prefers-reduced-motion
  a11y      semua visual aria-hidden; teks selalu di atas gradient terang-gelap yang lolos kontras

Button
  variants  white, outline-white (di hero), red, ghost (navy outline), small
  states    default, hover, focus-visible (3px ring navy, putih di area gelap), disabled (belum dipakai)
  tokens    accent-action + on-accent (5.56:1), radius pill, font 600
  a11y      <a> untuk link WA/anchor, <button> untuk submit

Product card (4 produk, konsisten)
  anatomy   panel gambar (surface) + nama + deskripsi + tombol ghost "Pelajari Lebih Lanjut"
  states    default, hover (border navy)
  a11y      ilustrasi punya aria-label; satu <article> per produk

Support service list
  anatomy   ikon Lucide dalam lingkaran + judul + teks, dipisah garis (bukan card)
  a11y      ikon dekoratif; catatan ketersediaan layanan selalu tampil

Promo card
  variants  featured (besar), standar
  anatomy   gambar penuh + overlay navy + tag + judul + teks + tombol putih kecil
  tokens    overlay navy 96% -> 0%, tag accent-action
  a11y      teks putih di atas overlay (>= 7:1)

Form field
  states    default, focus (ring accent 3px), error (pesan accent-dark, role=alert)
  tokens    border-input (3.92:1 terhadap bg), radius sm
  a11y      label membungkus input; opsional diberi tanda "(boleh kosong)"

Footer
  anatomy   brand + layanan + navigasi + kontak, baris legal di bawah
  tokens    navy-deep, on-navy-muted (10.8:1), on-navy-faint (7:1)

Floating WhatsApp button
  tokens    putih + ikon accent, shadow float, 58px; hover merah gelap
  a11y      aria-label "Chat WhatsApp"
