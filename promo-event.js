/* ============================================================
   PROMO & EVENT — isi card di bagian "Promo & Event"
   Edit file ini sesuai promo hari ini / minggu ini, lalu upload (timpa).

   Tiap card:
     tag, date, title, text   -> teks yang tampil
     image (opsional)         -> poster/gambar promo, mis. "assets/promo/promo-hari-ini.jpg"
                                 (jika kosong, dipakai ilustrasi bawaan lewat "art")
     art                      -> ilustrasi bawaan: "stage", "promo", atau "collab"
     featured: true           -> card besar (cukup satu)
     video (opsional)         -> link Reel/Post Instagram; card diklik akan memutar video di pop-up (ada tombol WhatsApp di dalamnya, pesan dari field wa)
     thumb (opsional)         -> poster penuh sebagai thumbnail card video (teks card disembunyikan, ada tombol play)
     wa (opsional)            -> pesan WhatsApp saat tombol ditekan
     sampai (opsional)        -> "YYYY-MM-DD", card otomatis hilang setelah tanggal ini
   ============================================================ */
window.PROMO_EVENT = [
  { featured: true, art: "stage", tag: "Event", date: "Segera", title: "Event di Cianjur", text: "Jadwal event dan booth kami diumumkan lewat Instagram. Klik untuk menonton videonya.",
    video: "https://www.instagram.com/reel/DbQlbF6SPGI/", thumb: "assets/promo/thumb-event-cianjur.jpg" },
  { art: "promo", image: "assets/promo/promo-hari-ini.jpg", tag: "Promo", date: "Hari ini", title: "Promo simPATI Plus x KFC",
    text: "Beli paket simPATI Plus, klaim paket 2 Ayam + 1 Nasi KFC hanya Rp30.000 (normal Rp54.500). Klaim lewat aplikasi MyTelkomsel. S&K berlaku.",
    wa: "Halo kak, saya mau tanya promo simPATI Plus x KFC." },
  { art: "collab", tag: "Kerja sama", date: "Setiap saat", title: "Kerja sama acara", text: "Butuh dukungan untuk acara sekolah atau komunitas? Hubungi kami. Klik untuk menonton videonya.",
    video: "https://www.instagram.com/reel/DgL9BsiSAmP/", thumb: "assets/promo/thumb-kerjasama-acara.jpg" }
];
