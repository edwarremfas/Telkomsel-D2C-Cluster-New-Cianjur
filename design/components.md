# Komponen — Telkomsel DS New Cluster Cianjur

Button
  variants  light (di atas merah), line (outline putih), dark, red, ghost (outline gelap)
  sizes     md (padding 13/24px, font base/600); ghost lebih kecil 10/19px
  states    default, hover (balik warna / gelap), focus-visible (3px ring ink), disabled (belum dipakai)
  tokens    accent, on-accent, ink, radius pill, motion fast
  a11y      <a> untuk link ke WA/halaman, <button> untuk submit; teks jelas, kontras >= 4.5
  used on   hero, produk, promo, form

Nav
  variants  desktop (menu horizontal), mobile (burger + panel turun)
  states    default, menu terbuka (aria-expanded), hover link (garis bawah)
  tokens    accent (bg), on-accent, tinggi 64px sticky
  a11y      tombol burger punya aria-label + aria-expanded + aria-controls; link "Lewati ke konten"

Hero
  tokens    accent (bg), on-accent, display 67px/800, kartu SIM (ink + chip emas + 4 bar sinyal)
  states    animasi bar naik sekali saat load; mati bila prefers-reduced-motion
  a11y      kartu SIM dekoratif (aria-hidden)

Product row
  layout    judul + deskripsi kiri, tombol ghost kanan; mobile ditumpuk
  tokens    border atas ink 2px, pemisah border, text-muted
  states    default, tombol hover/focus

Event row
  layout    tanggal kiri (accent-dark, bold) + judul/teks kanan; mobile ditumpuk
  tokens    surface (band), accent-dark untuk tanggal (accent biasa gagal 4.5:1 di surface)

Form field (input, select, textarea)
  states    default, focus (ring 3px accent), error (pesan danger di bawah form)
  tokens    border-input (3:1+ terhadap bg), radius sm
  a11y      label membungkus input; error role="alert"; tanda "(boleh kosong)" untuk opsional

Floating WhatsApp button
  tokens    accent, shadow float, 56px
  a11y      aria-label "Chat WhatsApp"; hover gelap; fokus terlihat

Footer
  tokens    ink, on-ink-faint (6.88:1)
