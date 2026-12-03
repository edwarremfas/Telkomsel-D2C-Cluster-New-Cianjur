/* ============================================================
   PRODUK — isi panel "Pelajari Lebih Lanjut"
   Edit file ini tiap minggu, lalu upload (timpa). Tidak perlu sentuh file lain.

   Nama kunci (misal "Kartu Perdana Telkomsel") harus sama persis
   dengan nama produk di CONFIG.products pada script.js.

   Tiap paket:
     nama, harga, keterangan  -> teks yang tampil
     merek (opsional)         -> mengelompokkan paket di panel (mis. Simpati, by.U)
     harga kosong             -> tampil "Tanya harga"
     mulai, sampai            -> tanggal berlaku "YYYY-MM-DD" (boleh dikosongkan)
   Paket yang tanggal "sampai"-nya sudah lewat otomatis disembunyikan.
   Jika tidak ada paket aktif, panel menampilkan pesan "promo segera hadir".

   gambar (opsional, per produk): poster promo yang tampil di atas panel.

   CATATAN: Kartu Perdana sudah isi asli dari poster; tiga produk lain masih CONTOH.
   ============================================================ */
window.PRODUK = {
  "Kartu Perdana Telkomsel": {
    diperbarui: "2026-12-04",
    gambar: "assets/promo/kartu-perdana.jpg",   // poster promo minggu ini (ganti file/nama sesuai kebutuhan, kosongkan jika tidak ada)
    ringkasan: "Pilih paket favoritmu di Telkomsel. Tetap terhubung, lebih dekat dengan yang kamu sayang.",
    paket: [
      { merek: "Simpati", nama: "Simpati 3GB / 30 hari",  harga: "", keterangan: "Kuota 3GB, masa berlaku 30 hari." },
      { merek: "Simpati", nama: "Simpati 5GB / 14 hari",  harga: "", keterangan: "Kuota 5GB, masa berlaku 14 hari." },
      { merek: "by.U",    nama: "by.U 3GB / 30 hari",     harga: "", keterangan: "Kuota 3GB, masa berlaku 30 hari." },
      { merek: "by.U",    nama: "by.U 5GB / 14 hari + Unlimited 30 hari", harga: "", keterangan: "Kuota 5GB selama 14 hari, plus Unlimited 30 hari." },
      { merek: "Halo",    nama: "Halo Optima 70GB",       harga: "Rp 100.000", keterangan: "Kuota 70GB." }
    ],
    syarat: ["Harga sudah termasuk PPN.", "Registrasi memakai data diri yang sah.", "Ketersediaan mengikuti stok di lokasi."]
  },
  "Paket Data Internet": {
    diperbarui: "2026-12-04",
    ringkasan: "Pilihan kuota harian dan bulanan untuk streaming, belajar, dan bekerja.",
    paket: [
      { nama: "Contoh Paket Data A", harga: "Rp XX.000", keterangan: "Isi kuota dan masa aktif di sini.", mulai: "2026-12-01", sampai: "2026-12-31" }
    ],
    syarat: ["Harga dan kuota mengikuti program Telkomsel yang berlaku."]
  },
  "Telkomsel Orbit": {
    diperbarui: "2026-12-04",
    ringkasan: "Modem WiFi untuk internet di rumah atau kos tanpa pasang kabel.",
    paket: [
      { nama: "Contoh Paket Orbit", harga: "Rp XX.000", keterangan: "Isi perangkat, kuota, dan masa aktif di sini.", mulai: "2026-12-01", sampai: "2026-12-31" }
    ],
    syarat: ["Cek jangkauan sinyal di alamatmu lewat WhatsApp."]
  },
  "Internet Rumah": {
    diperbarui: "2026-12-04",
    ringkasan: "Internet berlangganan untuk rumah. Cek ketersediaan di alamatmu.",
    paket: [
      { nama: "Contoh Paket Rumah", harga: "Rp XX.000 / bulan", keterangan: "Isi kecepatan dan promo pasang di sini.", mulai: "2026-12-01", sampai: "2026-12-31" }
    ],
    syarat: ["Ketersediaan jaringan tergantung alamat pemasangan."]
  }
};
