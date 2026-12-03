/* ============================================================
   EDIT DI SINI SAJA — semua isi yang sering berubah ada di CONFIG
   ============================================================ */
const CONFIG = {
  // Nomor WhatsApp format internasional tanpa + / spasi / 0 di depan
  waNumber: "628XXXXXXXXXX",
  waDisplay: "08XX-XXXX-XXXX",
  instagram: "telkomsel_dsnewclustercianjur",
  location: "Cianjur, Jawa Barat",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Cianjur",
  hours: "Setiap hari, 08.00–17.00 WIB",

  products: [
    { name: "Paket Data Internet", desc: "Kuota harian, bulanan, atau khusus streaming dan media sosial." },
    { name: "Kartu Perdana", desc: "Kartu baru lengkap dengan bantuan aktivasi dan registrasi." },
    { name: "Telkomsel Halo", desc: "Layanan pascabayar untuk pemakaian rutin dengan tagihan bulanan." },
    { name: "Telkomsel Orbit", desc: "Modem WiFi untuk internet di rumah atau kos tanpa pasang kabel." },
    { name: "IndiHome", desc: "Internet rumah berlangganan. Cek ketersediaan di alamatmu." }
  ],

  // Ganti dengan promo & event asli. Hapus baris yang tidak dipakai.
  events: [
    { date: "Bulan ini", title: "Promo paket data", text: "Tanya sales untuk penawaran paket terbaru bulan ini." },
    { date: "Segera", title: "Event di Cianjur", text: "Jadwal event dan booth kami diumumkan lewat Instagram." },
    { date: "Setiap saat", title: "Kerja sama acara", text: "Butuh booth atau kerja sama untuk acara sekolah atau komunitas? Hubungi kami." }
  ]
};

/* ============================================================ */
const $ = (s, el = document) => el.querySelector(s);
const waLink = (msg) =>
  `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(msg)}`;

// Produk
$("#products").innerHTML = CONFIG.products.map((p, i) => `
  <li class="row">
    <div class="row-main"><h3>${p.name}</h3><p>${p.desc}</p></div>
    <a class="btn btn-ghost" data-wa="Halo kak, saya mau tanya ${p.name}.">Tanya ${p.name.split(" ")[0]}</a>
  </li>`).join("");

// Event
$("#events").innerHTML = CONFIG.events.map(e => `
  <li class="event">
    <time>${e.date}</time>
    <div><h3>${e.title}</h3><p>${e.text}</p></div>
  </li>`).join("");

// Select form
$("select[name=produk]").innerHTML =
  `<option value="">Pilih kebutuhan</option>` +
  CONFIG.products.map(p => `<option>${p.name}</option>`).join("") +
  `<option>Lainnya</option>`;

// Link & teks kontak
const ig = `https://www.instagram.com/${CONFIG.instagram}/`;
$("#igLink").href = ig;
$("#igText").href = ig;
$("#igText").textContent = "@" + CONFIG.instagram;
$("#waText").textContent = CONFIG.waDisplay;
$("#mapLink").href = CONFIG.mapUrl;
$("#mapLink").textContent = CONFIG.location;
$("#hours").textContent = CONFIG.hours;
$("#year").textContent = new Date().getFullYear();

// Semua tombol data-wa
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = waLink(a.dataset.wa);
  a.target = "_blank";
  a.rel = "noopener";
});

// Form -> WhatsApp
$("#orderForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const nama = f.nama.value.trim();
  const produk = f.produk.value;
  const catatan = f.catatan.value.trim();
  if (!nama || !produk) { $("#formErr").hidden = false; return; }
  $("#formErr").hidden = true;
  let msg = `Halo kak, saya ${nama}. Saya mau tanya ${produk}.`;
  if (catatan) msg += ` Catatan: ${catatan}`;
  window.open(waLink(msg), "_blank", "noopener");
});

// Menu mobile
const burger = $(".burger"), menu = $("#menu");
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
menu.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
});
