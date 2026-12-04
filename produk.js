/* ============================================================
   PRODUK — isi panel "Pelajari Lebih Lanjut"
   Edit file ini tiap minggu, lalu upload (timpa). Tidak perlu sentuh file lain.

   Nama kunci (misal "Kartu Perdana Telkomsel") harus sama persis
   dengan nama produk di CONFIG.products pada script.js.

   Tiap paket:
     nama, harga, keterangan  -> teks yang tampil
     merek (opsional)         -> mengelompokkan paket di panel (mis. Simpati, by.U)
     hargaCoret (opsional)    -> harga lama yang dicoret
     harga kosong             -> tampil "Tanya harga"
     mulai, sampai            -> tanggal berlaku "YYYY-MM-DD" (boleh dikosongkan)
   Paket yang tanggal "sampai"-nya sudah lewat otomatis disembunyikan.
   Jika tidak ada paket aktif, panel menampilkan pesan "promo segera hadir".

   gambar (opsional, per produk): poster promo yang tampil di atas panel.

   CATATAN: semua produk sudah berisi dari poster (Kartu Perdana, Paket Data, Orbit, Internet Rumah).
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
    ]
  },
  "Paket Data Internet": {
    diperbarui: "2026-12-04",
    ringkasan: "Pilihan kuota harian dan bulanan untuk streaming, belajar, dan bekerja.",
    judulPilihan: "Pilih kartu",
    // Dua tombol logo. Isi paket tiap kartu di bawah (kosong = tampil "segera hadir").
    pilihan: [
      { nama: "Simpati", logo: "assets/logo/simpati.jpg", warna: "#FF0020", diperbarui: "2026-12-04",
        gambar: "assets/promo/paket-data-simpati.jpg",
        ringkasan: "Promo internet hemat, pilih kuota sesuai kebutuhan.",
        paket: [
        { nama: "ShopeePay Hot Promo 7 GB", harga: "Rp 32.000", keterangan: "Masa aktif 7 hari." },
        { nama: "Super Seru Flash Sale 65 GB", harga: "Rp 100.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Flash Sale 100 GB", harga: "Rp 125.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Promo 80 GB", harga: "Rp 130.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Promo 100 GB", harga: "Rp 160.000", hargaCoret: "Rp 165.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Promo 140 GB", harga: "Rp 190.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Promo 250 GB", harga: "Rp 260.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Promo 750 GB", harga: "Rp 450.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Combo 31 GB", harga: "Rp 90.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Internet 36 GB", harga: "Rp 95.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Internet 33 GB", harga: "Rp 90.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Super Seru Internet 7 GB", harga: "Rp 20.000", keterangan: "Masa aktif 5 hari." },
        { nama: "Super Seru Promo 7 GB", harga: "Rp 22.000", keterangan: "Masa aktif 7 hari." }
        ] },
      { nama: "by.U", logo: "assets/logo/byu.jpg", warna: "#01C4F4", diperbarui: "2026-12-04",
        gambar: "assets/promo/paket-data-byu.jpg",
        ringkasan: "Internet sesuai gaya kamu: bebas pilih paketnya, bebas beraktivitas.",
        paket: [
        { nama: "Paling Untung 7 GB", harga: "Rp 15.000", keterangan: "Masa aktif 7 hari." },
        { nama: "Paling Untung 8 GB", harga: "Rp 15.000", keterangan: "Masa aktif 5 hari." },
        { nama: "Paling Untung 12 GB", harga: "Rp 12.000", keterangan: "Masa aktif 2 hari." },
        { nama: "Google One Lite 7 GB", harga: "Rp 45.000", keterangan: "Masa aktif 30 hari." },
        { nama: "Paling Untung 17 GB", harga: "Rp 50.000", keterangan: "Masa aktif 28 hari." },
        { nama: "Paling Untung 12 GB", harga: "Rp 50.000", keterangan: "Masa aktif 30 hari." },
        { nama: "Paling Untung 13 GB", harga: "Rp 20.000", keterangan: "Masa aktif 5 hari." }
        ] }
    ]
  },
  "Telkomsel Orbit": {
    diperbarui: "2026-12-04",
    gambar: "assets/promo/orbit.jpg",
    ringkasan: "Internet rumah lebih fleksibel. Koneksi stabil, aktivitas makin lancar.",
    paket: [
      { nama: "Modem HKM Orbit X1 B100", harga: "Rp 395.000", keterangan: "" },
      { nama: "Modem HKM Orbit Pro", harga: "Rp 1.059.000", keterangan: "" },
      { nama: "Modem 4G Pro 3 Orbit Max H1", harga: "Rp 2.350.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star Lite", harga: "Rp 579.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star 2", harga: "Rp 679.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star G1", harga: "Rp 409.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star H1", harga: "Rp 539.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star H2", harga: "Rp 549.000", keterangan: "" },
      { nama: "Modem HKM Orbit Star H3", harga: "Rp 419.000", keterangan: "" },
      { nama: "Modem HKM Orbit G1 5G", harga: "Rp 2.090.000", keterangan: "" },
      { nama: "Modem HKM Orbit Pro G1", harga: "Rp 899.000", keterangan: "" },
      { nama: "Modem HKM Orbit MiFi H1", harga: "Rp 649.000", keterangan: "" },
      { nama: "Modem HKM Orbit MiFi H2", harga: "Rp 669.000", keterangan: "" },
      { nama: "Modem HKM Orbit MiFi N1", harga: "Rp 539.000", keterangan: "" },
      { nama: "Modem HKM Orbit MiFi N2", harga: "Rp 590.000", keterangan: "" },
      { nama: "Modem HKM Orbit MiFi N3", harga: "Rp 609.000", keterangan: "" }
    ]
  },
  "Internet Rumah": {
    diperbarui: "2026-12-04",
    gambar: "assets/promo/internet-rumah.jpg",
    ringkasan: "IndiHome by Telkomsel. Biaya awal hanya 99 ribu! Pilih paket sesuai kebutuhan keluarga. Cek ketersediaan di alamatmu.",
    paket: [
      { merek: "Internet", nama: "Internet 75 Mbps", harga: "Rp 240.000", keterangan: "Kecepatan 75 Mbps, bisa naik hingga 200 Mbps (berlaku 90 hari). Bonus: Vision+, Disney+ Hotstar, Viu, MAXstream" },
      { merek: "Internet", nama: "Internet 100 Mbps", harga: "Rp 270.000", keterangan: "Kecepatan 100 Mbps, bisa naik hingga 300 Mbps (berlaku 180 hari). Bonus: Vision+, Disney+ Hotstar, Viu, MAXstream" },
      { merek: "Internet", nama: "Internet 150 Mbps", harga: "Rp 300.000", keterangan: "Kecepatan 150 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Vision+, Disney+ Hotstar, Viu, MAXstream" },
      { merek: "Internet", nama: "Internet 200 Mbps", harga: "Rp 325.000", keterangan: "Kecepatan 200 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Vision+, Disney+ Hotstar, Viu, MAXstream" },
      { merek: "Internet", nama: "Internet 300 Mbps", harga: "Rp 475.000", keterangan: "Kecepatan 300 Mbps, bisa naik hingga 500 Mbps (berlaku 300 hari). Bonus: Netflix, Vision+, Disney+ Hotstar, MAXstream" },
      { merek: "Internet + Game", nama: "Internet + Game 75 Mbps", harga: "Rp 290.000", keterangan: "Kecepatan 75 Mbps, bisa naik hingga 200 Mbps (berlaku 90 hari). Bonus: Free Fire, PUBG, Metalake, Kuvede + 2 benefit game lainnya" },
      { merek: "Internet + Game", nama: "Internet + Game 100 Mbps", harga: "Rp 320.000", keterangan: "Kecepatan 100 Mbps, bisa naik hingga 300 Mbps (berlaku 180 hari). Bonus: Free Fire, PUBG, Metalake, Kuvede + 2 benefit game lainnya" },
      { merek: "Internet + Game", nama: "Internet + Game 150 Mbps", harga: "Rp 350.000", keterangan: "Kecepatan 150 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Free Fire, PUBG, Metalake, Kuvede + 2 benefit game lainnya" },
      { merek: "Internet + Game", nama: "Internet + Game 200 Mbps", harga: "Rp 375.000", keterangan: "Kecepatan 200 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Free Fire, PUBG, Metalake, Kuvede + 2 benefit game lainnya" },
      { merek: "Internet + Game", nama: "Internet + Game 300 Mbps", harga: "Rp 525.000", keterangan: "Kecepatan 300 Mbps, bisa naik hingga 500 Mbps (berlaku 300 hari). Bonus: Free Fire, PUBG, Metalake, Kuvede + 2 benefit game lainnya" },
      { merek: "Internet + Movie Complete", nama: "Internet + Movie Complete 75 Mbps", harga: "Rp 350.000", keterangan: "Kecepatan 75 Mbps, bisa naik hingga 200 Mbps (berlaku 90 hari). Bonus: Netflix, Vidio, Vision+, Disney+ Hotstar + 5 aplikasi lainnya" },
      { merek: "Internet + Movie Complete", nama: "Internet + Movie Complete 100 Mbps", harga: "Rp 380.000", keterangan: "Kecepatan 100 Mbps, bisa naik hingga 300 Mbps (berlaku 180 hari). Bonus: Netflix, Vidio, Vision+, Disney+ Hotstar + 5 aplikasi lainnya" },
      { merek: "Internet + Movie Complete", nama: "Internet + Movie Complete 150 Mbps", harga: "Rp 410.000", keterangan: "Kecepatan 150 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Netflix, Vidio, Vision+, Disney+ Hotstar + 5 aplikasi lainnya" },
      { merek: "Internet + Movie Complete", nama: "Internet + Movie Complete 200 Mbps", harga: "Rp 435.000", keterangan: "Kecepatan 200 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: Netflix, Vidio, Vision+, Disney+ Hotstar + 5 aplikasi lainnya" },
      { merek: "Internet + Movie Complete", nama: "Internet + Movie Complete 300 Mbps", harga: "Rp 585.000", keterangan: "Kecepatan 300 Mbps, bisa naik hingga 500 Mbps (berlaku 300 hari). Bonus: Netflix, Vidio, Vision+, Disney+ Hotstar + 5 aplikasi lainnya" },
      { merek: "Internet + MAXStream TV", nama: "Internet + MAXStream TV 75 Mbps", harga: "Rp 385.000", keterangan: "Kecepatan 75 Mbps, bisa naik hingga 200 Mbps (berlaku 90 hari). Bonus: MAXstream, 170+ channel TV, Motion. Berikut deposit Rp500 ribu." },
      { merek: "Internet + MAXStream TV", nama: "Internet + MAXStream TV 100 Mbps", harga: "Rp 415.000", keterangan: "Kecepatan 100 Mbps, bisa naik hingga 300 Mbps (berlaku 180 hari). Bonus: MAXstream, 170+ channel TV, Motion. Berikut deposit Rp500 ribu." },
      { merek: "Internet + MAXStream TV", nama: "Internet + MAXStream TV 150 Mbps", harga: "Rp 445.000", keterangan: "Kecepatan 150 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: MAXstream, 170+ channel TV, Motion. Berikut deposit Rp500 ribu." },
      { merek: "Internet + MAXStream TV", nama: "Internet + MAXStream TV 200 Mbps", harga: "Rp 470.000", keterangan: "Kecepatan 200 Mbps, bisa naik hingga 500 Mbps (berlaku 180 hari). Bonus: MAXstream, 170+ channel TV, Motion. Berikut deposit Rp500 ribu." },
      { merek: "Internet + MAXStream TV", nama: "Internet + MAXStream TV 300 Mbps", harga: "Rp 620.000", keterangan: "Kecepatan 300 Mbps, bisa naik hingga 500 Mbps (berlaku 300 hari). Bonus: MAXstream, 170+ channel TV, Motion. Berikut deposit Rp500 ribu." }
    ]
  }
};
