/* ============================================================
   EDIT DI SINI SAJA — isi yang sering berubah ada di CONFIG
   ============================================================ */
const CONFIG = {
  // Nomor WhatsApp format internasional tanpa + / spasi / 0 di depan
  waNumber: "6285322225556",
  waDisplay: "+62 853-2222-5556",
  waName: "Team Leader DS Cluster New Cianjur",
  instagram: "telkomsel_dsnewclustercianjur",
  location: "Cianjur, Jawa Barat",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Cianjur",
  hours: "Setiap hari, 08.00–17.00 WIB",

  // art: sim | data | orbit | home
  products: [
    { name: "Kartu Perdana Telkomsel", art: "sim",   desc: "Kartu baru dengan bantuan aktivasi dan registrasi dari tim kami." },
    { name: "Paket Data Internet",     art: "data",  desc: "Pilihan kuota harian dan bulanan untuk streaming, belajar, dan bekerja." },
    { name: "Telkomsel Orbit",         art: "orbit", desc: "Modem WiFi untuk internet di rumah atau kos tanpa pasang kabel." },
    { name: "Internet Rumah",          art: "home",  desc: "Internet berlangganan untuk rumah. Cek ketersediaan di alamatmu." }
  ],

  // Foto artis/band. Isi name dengan nama artis (boleh dikosongkan, caption otomatis hilang).
  artists: [
    { img: "assets/artists/artis-1.jpg", name: "", alt: "Band empat personel berpakaian hitam" },
    { img: "assets/artists/artis-2.jpg", name: "", alt: "Penyanyi wanita memegang mikrofon" },
    { img: "assets/artists/artis-3.jpg", name: "", alt: "Duo musisi pria berkacamata" },
    { img: "assets/artists/artis-4.jpg", name: "", alt: "Trio musisi dua pria dan satu wanita" },
    { img: "assets/artists/artis-5.jpg", name: "", alt: "Duo musisi pria dan wanita berkacamata hitam" },
    { img: "assets/artists/artis-6.jpg", name: "", alt: "Vokalis bermain gitar di atas panggung" }
  ],

  // icon: wifi | sim | megaphone | users | school
  services: [
    { icon: "wifi",      title: "Dukungan konektivitas internet event", text: "Diskusikan kebutuhan koneksi untuk acaramu bersama tim kami." },
    { icon: "sim",       title: "Kebutuhan kartu perdana dan paket data", text: "Penyediaan kartu perdana dan paket data untuk panitia atau peserta." },
    { icon: "megaphone", title: "Dukungan kegiatan promosi dan aktivasi", text: "Bantuan untuk kegiatan promosi dan aktivasi produk di lokasi acara." },
    { icon: "users",     title: "Solusi komunikasi untuk kegiatan dan acara", text: "Masukan kebutuhan komunikasi sesuai skala dan jenis kegiatan." },
    { icon: "school",    title: "Gandeng kami sebagai vendor acara di sekolahmu", text: "Lebih murah dari vendor pada umumnya, <mark class=\"hl\">tapi gak murahan.</mark>" }
  ],

  // art: promo | stage | collab. featured: true tampil besar. Ganti dengan promo & event asli.
  events: [
    { featured: true, art: "stage", tag: "Event", date: "Segera", title: "Event di Cianjur", text: "Jadwal event dan booth kami diumumkan lewat Instagram." },
    { art: "promo", tag: "Promo", date: "Bulan ini", title: "Promo paket data", text: "Tanyakan penawaran paket terbaru bulan ini ke tim kami." },
    { art: "collab", tag: "Kerja sama", date: "Setiap saat", title: "Kerja sama acara", text: "Butuh dukungan untuk acara sekolah atau komunitas? Hubungi kami." }
  ]
};

/* ====================== ILUSTRASI (SVG buatan sendiri) ====================== */
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const icon = (n, s = 24) => `<svg class="ic" width="${s}" height="${s}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

function crowd(w, h, fill, live) {
  const r = rng(11); let out = "";
  for (let row = 2; row >= 0; row--) {
    const baseY = h - row * 38, op = row === 0 ? 0.92 : row === 1 ? 0.7 : 0.5;
    out += `<g${live ? ` class="crowd-row cr${row}"` : ""} fill="${fill}" stroke="${fill}" opacity="${op}">`;
    for (let x = -20; x < w + 40; x += 44 + r() * 20) {
      const cx = x + r() * 18, hr = 11 + r() * 4, hy = baseY - 68 - r() * 24;
      out += `<circle cx="${cx.toFixed(0)}" cy="${hy.toFixed(0)}" r="${hr.toFixed(1)}" stroke="none"/>`;
      out += `<path stroke="none" d="M${(cx-32).toFixed(0)} ${h+12}Q${(cx-30).toFixed(0)} ${(hy+hr+6).toFixed(0)} ${cx.toFixed(0)} ${(hy+hr+4).toFixed(0)}Q${(cx+30).toFixed(0)} ${(hy+hr+6).toFixed(0)} ${(cx+32).toFixed(0)} ${h+12}Z"/>`;
      if (r() > 0.62) {
        const d = r() > 0.5 ? 1 : -1;
        out += `<path fill="none" stroke-width="7" stroke-linecap="round" d="M${(cx+d*22).toFixed(0)} ${(hy+hr+16).toFixed(0)}L${(cx+d*(34+r()*8)).toFixed(0)} ${(hy-hr-18-r()*10).toFixed(0)}"/>`;
      }
    }
    out += "</g>";
  }
  return out;
}

function stage(w, h, x0, crowdFill, live) {
  const ty = h * 0.13, by = ty + h * 0.075, line = 'stroke="#fff" stroke-opacity=".28" stroke-width="3" fill="none"';
  let s = `<defs><linearGradient id="beam${w}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  const xs = [0.12, 0.3, 0.5, 0.7, 0.88].map(f => x0 + (w - x0) * f);
  xs.forEach((x, i) => {
    const lean = (i - 2) * 70;
    const poly = `<polygon fill="url(#beam${w})" opacity="${i % 2 ? .55 : .8}" points="${x-7},${by} ${x+7},${by} ${x+lean+120},${h} ${x+lean-120},${h}"/>`;
    s += live ? `<g class="beam b${i % 3}" style="transform-origin:${x}px ${by}px;animation-delay:-${(i * 1.3).toFixed(1)}s">${poly}</g>` : poly;
  });
  s += `<path ${line} d="M${x0} ${ty}H${w}M${x0} ${by}H${w}"/>`;
  let z = `M${x0} ${ty}`;
  for (let x = x0; x < w; x += 56) z += `L${x+28} ${by}L${x+56} ${ty}`;
  s += `<path ${line} d="${z}"/>`;
  const tx = w - w * 0.06;
  s += `<path ${line} d="M${tx} ${ty}V${h*0.75}M${tx+44} ${ty}V${h*0.75}"/>`;
  let t = `M${tx} ${ty}`;
  for (let y = ty; y < h * 0.75; y += 56) t += `L${tx+44} ${y+28}L${tx} ${y+56}`;
  s += `<path ${line} d="${t}"/>`;
  xs.forEach((x, i) => { s += `<circle${live ? ` class="lamp" style="animation-delay:-${(i * 0.6).toFixed(1)}s;transform-origin:${x}px ${by+6}px"` : ""} cx="${x}" cy="${by+6}" r="9" fill="#fff" opacity=".9"/>`; });
  if (live) {
    // percikan cahaya naik pelan dari penonton
    const r = rng(7);
    for (let i = 0; i < 14; i++) {
      const px = x0 + r() * (w - x0), py = h * (0.45 + r() * 0.3);
      s += `<circle class="spark" cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${(2 + r() * 2.5).toFixed(1)}" fill="${i % 2 ? "#FFD43B" : "#fff"}" style="animation-delay:-${(r() * 6).toFixed(1)}s;animation-duration:${(4 + r() * 3).toFixed(1)}s"/>`;
    }
  }
  return s + crowd(w, h, crowdFill, live);
}

const GRAD = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const ART = {
  sim: `<svg viewBox="0 0 320 190" role="img" aria-label="Ilustrasi kartu perdana"><defs>${GRAD("gSim","#F2343B","#A90012")}</defs><ellipse cx="160" cy="172" rx="84" ry="8" fill="#172337" opacity=".12"/><g transform="rotate(-8 160 95)"><path fill="url(#gSim)" d="M114 18h62l34 32v112a8 8 0 0 1-8 8h-88a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8Z"/><rect x="124" y="58" width="32" height="25" rx="5" fill="#E3B04B"/><path d="M124 70h32M140 58v25" stroke="#B88A2E" stroke-width="1.5"/><g fill="#fff" opacity=".92"><rect x="126" y="118" width="7" height="10" rx="2"/><rect x="137" y="108" width="7" height="20" rx="2"/><rect x="148" y="96" width="7" height="32" rx="2"/></g><text x="124" y="150" font-size="12" font-weight="800" fill="#fff" font-family="GT Proelium,sans-serif">Telkomsel</text></g></svg>`,
  data: `<svg viewBox="0 0 320 190" role="img" aria-label="Ilustrasi ponsel dengan paket data"><defs>${GRAD("gData","#F2343B","#A90012")}</defs><circle cx="72" cy="62" r="24" fill="#EC1D25" opacity=".12"/><circle cx="256" cy="128" r="32" fill="#172337" opacity=".08"/><rect x="118" y="12" width="84" height="166" rx="15" fill="#172337"/><rect x="124" y="22" width="72" height="146" rx="10" fill="url(#gData)"/><text x="160" y="92" font-size="28" font-weight="800" fill="#fff" text-anchor="middle" font-family="GT Proelium,sans-serif">GB</text><g fill="#fff" opacity=".9"><rect x="138" y="124" width="7" height="10" rx="2"/><rect x="149" y="116" width="7" height="18" rx="2"/><rect x="160" y="108" width="7" height="26" rx="2"/><rect x="171" y="100" width="7" height="34" rx="2"/></g></svg>`,
  orbit: `<svg viewBox="0 0 320 190" role="img" aria-label="Ilustrasi modem WiFi"><ellipse cx="160" cy="172" rx="70" ry="7" fill="#172337" opacity=".12"/><path d="M128 40a46 46 0 0 1 64 0M141 53a28 28 0 0 1 38 0" stroke="#EC1D25" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="108" y="66" width="104" height="100" rx="16" fill="#fff" stroke="#172337" stroke-width="3"/><rect x="108" y="126" width="104" height="10" fill="#EC1D25"/><text x="160" y="105" font-size="15" font-weight="800" fill="#172337" text-anchor="middle" letter-spacing="2" font-family="GT Proelium,sans-serif">ORBIT</text><g fill="#172337"><circle cx="138" cy="151" r="3.5"/><circle cx="152" cy="151" r="3.5"/><circle cx="166" cy="151" r="3.5"/></g></svg>`,
  home: `<svg viewBox="0 0 320 190" role="img" aria-label="Ilustrasi rumah dengan internet"><ellipse cx="160" cy="174" rx="82" ry="7" fill="#172337" opacity=".12"/><path d="M100 98 160 44l60 54v70H100Z" fill="#fff" stroke="#172337" stroke-width="3" stroke-linejoin="round"/><path d="M136 118a34 34 0 0 1 48 0M146 130a18 18 0 0 1 28 0" stroke="#EC1D25" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="160" cy="144" r="5" fill="#EC1D25"/></svg>`,
  promo: `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice"><defs>${GRAD("gP","#A90012","#EC1D25")}</defs><rect width="640" height="400" fill="url(#gP)"/><g fill="#fff"><rect x="410" y="210" width="40" height="110" rx="8" opacity=".35"/><rect x="465" y="160" width="40" height="160" rx="8" opacity=".5"/><rect x="520" y="105" width="40" height="215" rx="8" opacity=".7"/><rect x="575" y="50" width="40" height="270" rx="8" opacity=".9"/></g><g fill="none" stroke="#fff" opacity=".25" stroke-width="3"><circle cx="150" cy="120" r="60"/><circle cx="150" cy="120" r="100"/><circle cx="150" cy="120" r="140"/></g></svg>`,
  stage: null,
  collab: `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice"><defs>${GRAD("gC","#172337","#3A1A2A")}</defs><rect width="640" height="400" fill="url(#gC)"/><g fill="none" stroke="#EC1D25" stroke-width="3" opacity=".6"><circle cx="470" cy="150" r="70"/><circle cx="470" cy="150" r="110"/><circle cx="470" cy="150" r="150"/></g><g transform="translate(410 90) scale(5)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></g></svg>`
};
ART.stage = (w, h) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs>${GRAD("gS","#172337","#7A0A16")}</defs><rect width="${w}" height="${h}" fill="url(#gS)"/>${stage(w, h, w*0.08, "#0B1220")}</svg>`;

/* ====================== RENDER ====================== */
const $ = (s, el = document) => el.querySelector(s);
const waLink = (msg) => `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(msg)}`;

// Visual section support event
// Latar hero: panggung + penonton
$("#heroArt").innerHTML = stage(1600, 800, 820, "#4A0008");
$("#eventArt").innerHTML = `<defs>${GRAD("gEv","#172337","#7A0A16")}</defs><rect width="800" height="640" fill="url(#gEv)"/>` + stage(800, 640, 60, "#0B1220", true);

// Foto artis
$("#artists").innerHTML = CONFIG.artists.map(a => `
  <li class="artist"><img src="${a.img}" alt="${a.alt}" loading="lazy" width="360" height="360">${a.name ? `<span>${a.name}</span>` : ""}</li>`).join("");

// Produk
$("#products").innerHTML = CONFIG.products.map(p => `
  <article class="card">
    <div class="card-art">${ART[p.art]}</div>
    <div class="card-body">
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <button type="button" class="btn btn-ghost" data-detail="${p.name}" aria-haspopup="dialog">Pelajari Lebih Lanjut${icon("arrow", 18)}</button>
    </div>
  </article>`).join("");

// Layanan support event
$("#services").innerHTML = CONFIG.services.map(s => `
  <li><span class="svc-ic">${icon(s.icon, 24)}</span><div><h3>${s.title}</h3><p>${s.text}</p></div></li>`).join("");

// Promo & event (yang featured tampil pertama dan besar)
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const _d = new Date();
const today0 = _d.getFullYear() + "-" + String(_d.getMonth() + 1).padStart(2, "0") + "-" + String(_d.getDate()).padStart(2, "0");
const evs = [...(window.PROMO_EVENT || CONFIG.events)]
  .filter(e => !e.hidden && (!e.mulai || e.mulai <= today0) && (!e.sampai || e.sampai >= today0))
  .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
$("#events").innerHTML = evs.map(e => `
  <article class="promo ${e.featured ? "featured" : ""} ${e.image ? "has-img" : ""} ${e.video ? "has-video" : ""} ${e.thumb ? "has-thumb" : ""}"${e.video ? ` data-video="${esc(e.video)}" data-wamsg="${esc(e.wa || "Halo kak, saya mau info lebih lanjut tentang " + e.title + ".")}" tabindex="0" role="button" aria-label="Putar video ${esc(e.title)}"` : ""}>
    ${e.thumb ? `<img class="promo-thumb" src="${esc(e.thumb)}" alt="${esc(e.title)}" loading="lazy"><span class="thumb-play" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>` : ""}
    ${e.image || e.thumb ? "" : `<div class="promo-art" aria-hidden="true">${typeof ART[e.art] === "function" ? ART[e.art](640, 400) : ART[e.art]}</div>`}
    ${e.image ? `<a class="promo-img" href="${esc(e.image)}" target="_blank" rel="noopener" aria-label="Lihat gambar ${esc(e.title)}"><img src="${esc(e.image)}" alt="Poster ${esc(e.title)}" loading="lazy"></a>` : ""}
    ${`<div class="promo-body">
      <p class="promo-meta"><span>${e.tag}</span>${e.date}</p>
      <h3>${e.title}</h3>
      <p>${e.text}</p>
      ${e.video
        ? `<div class="promo-actions"><span class="btn btn-white btn-sm"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Putar video</span><a class="btn btn-red btn-sm" data-wa="${esc(e.wa || "Halo kak, saya mau tanya tentang " + e.title + ".")}">Tanya via WhatsApp</a></div>`
        : `<a class="btn btn-white btn-sm" data-wa="${esc(e.wa || "Halo kak, saya mau info lebih lanjut tentang " + e.title + ".")}">Info lebih lanjut${icon("arrow", 16)}</a>`}
    </div>`}
  </article>`).join("");

// Pop-up video Instagram (card Promo & Event yang punya "video")
const vm = document.createElement("div");
vm.className = "vm";
vm.innerHTML = `<div class="vm-overlay" data-vclose></div>
  <div class="vm-box" role="dialog" aria-modal="true" aria-label="Video">
    <button type="button" class="vm-x" data-vclose aria-label="Tutup video">&times;</button>
    <div class="vm-frame"></div>
    <a class="btn btn-red btn-sm vm-wa" href="${waLink('Halo kak, saya mau tanya event dan promo Telkomsel.')}" target="_blank" rel="noopener">Tanya via WhatsApp</a>
    <a class="vm-ig" href="https://www.instagram.com/${CONFIG.instagram}/" target="_blank" rel="noopener">Buka di Instagram</a>
  </div>`;
document.body.appendChild(vm);
let vmLast = null;
// Saat dialog terbuka, halaman di belakangnya dinonaktifkan (tidak bisa difokus / dibaca screen reader)
function setBg(on) {
  document.querySelectorAll("header.nav, main, footer, .fab, .skip").forEach(e => on ? e.setAttribute("inert", "") : e.removeAttribute("inert"));
}
// Tab/Shift+Tab berputar di dalam dialog
function trapTab(e, box) {
  if (e.key !== "Tab") return;
  const f = [...box.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,iframe,[tabindex]:not([tabindex="-1"])')].filter(el => el.getClientRects().length);
  if (!f.length) { e.preventDefault(); return; }
  const first = f[0], last = f[f.length - 1], a = document.activeElement;
  if (!box.contains(a)) { e.preventDefault(); first.focus(); }
  else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
}
function openVideo(url, trigger) {
  const m = url.match(/instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/);
  const kind = m ? (m[1] === "reels" ? "reel" : m[1]) : "reel";
  const embed = m ? `https://www.instagram.com/${kind}/${m[2]}/embed/` : url;
  vm.querySelector(".vm-frame").innerHTML = `<iframe src="${embed}" title="Video Instagram" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
  vm.querySelector(".vm-ig").href = url;
  vm.querySelector(".vm-wa").href = waLink((trigger && trigger.dataset.wamsg) || "Halo kak, saya mau tanya event dan promo Telkomsel.");
  vmLast = trigger;
  vm.classList.add("open");
  document.body.classList.add("pd-lock");
  setBg(true);
  vm.querySelector(".vm-x").focus();
}
function closeVideo() {
  vm.classList.remove("open");
  vm.querySelector(".vm-frame").innerHTML = "";
  if (!pd.classList.contains("open")) document.body.classList.remove("pd-lock");
  setBg(false);
  if (vmLast) vmLast.focus();
}
document.querySelectorAll("[data-video]").forEach(a => {
  a.addEventListener("click", () => openVideo(a.dataset.video, a));
  a.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openVideo(a.dataset.video, a); } });
});
document.querySelectorAll("[data-video] [data-wa]").forEach(a => {
  ["click", "keydown"].forEach(t => a.addEventListener(t, (e) => e.stopPropagation()));
});
vm.addEventListener("click", (e) => { if (e.target.closest("[data-vclose]")) closeVideo(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && vm.classList.contains("open")) closeVideo(); });

// Select form
$("select[name=produk]").innerHTML =
  `<option value="">Pilih kebutuhan</option>` +
  CONFIG.products.map(p => `<option>${p.name}</option>`).join("") +
  `<option>Support Event</option><option>Lainnya</option>`;

// Footer layanan
$("#footServices").innerHTML = CONFIG.products.map(p => `<li>${p.name}</li>`).join("") + `<li>Support Event</li>`;

// Kontak
const ig = `https://www.instagram.com/${CONFIG.instagram}/`;
$("#igLink").href = ig;
$("#igText").href = ig; $("#igText").textContent = "@" + CONFIG.instagram;
$("#footIg").href = ig; $("#footIg").textContent = "Instagram @" + CONFIG.instagram;
$("#waText").textContent = CONFIG.waDisplay + " (" + CONFIG.waName + ")";
$("#footWa").textContent = "WhatsApp " + CONFIG.waDisplay;
$("#mapLink").href = CONFIG.mapUrl; $("#mapLink").textContent = CONFIG.location;
$("#footLoc").textContent = CONFIG.location;
$("#hours").textContent = CONFIG.hours;
$("#year").textContent = new Date().getFullYear();

// Panel detail produk (isi dari produk.js)
const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const tgl = (s) => new Date(s + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

const pd = document.createElement("div");
pd.className = "pd";
pd.innerHTML = `<div class="pd-overlay" data-close></div>
  <aside class="pd-panel" role="dialog" aria-modal="true" aria-labelledby="pdTitle" tabindex="-1">
    <div class="pd-head"><h3 id="pdTitle"></h3><button type="button" class="pd-x" data-close aria-label="Tutup">&times;</button></div>
    <div class="pd-body" id="pdBody"></div>
  </aside>`;
document.body.appendChild(pd);
let pdLast = null;

function detailBody(data, label) {
  const today = todayStr();
  const aktif = (data.paket || []).filter(x => (!x.mulai || x.mulai <= today) && (!x.sampai || x.sampai >= today));
  const groups = [];
  aktif.forEach(x => { const m = x.merek || ""; let g = groups.find(k => k.m === m); if (!g) { g = { m, items: [] }; groups.push(g); } g.items.push(x); });
  return (data.gambar ? `<img class="pd-img" src="${esc(data.gambar)}" alt="Poster promo ${esc(label)}" loading="lazy">` : "") +
    (data.ringkasan ? `<p class="pd-sum">${esc(data.ringkasan)}</p>` : "") +
    `<h4>${esc(data.judulDaftar || "Promo & paket minggu ini")}</h4>` +
    (aktif.length ? groups.map(g => (g.m && groups.length > 1 ? `<h5 class="pd-brand">${esc(g.m)}</h5>` : "") + g.items.map(x => `
      <div class="pd-item">
        <div class="pd-row"><b>${esc(x.nama)}</b>${data.tanpaHarga ? "" : `<span class="pd-price">${x.hargaCoret ? `<s>${esc(x.hargaCoret)}</s> ` : ""}${x.harga ? esc(x.harga) : "<em>Tanya harga</em>"}</span>`}</div>
        ${x.keterangan ? `<p>${esc(x.keterangan)}</p>` : ""}
        ${x.sampai ? `<small>Berlaku sampai ${tgl(x.sampai)}</small>` : ""}
        <a class="btn btn-red btn-sm" data-wa="Halo kak, saya mau pesan ${esc(x.nama)} (${esc(label)}).">Pesan via WhatsApp</a>
      </div>`).join("")).join("") : `<p class="pd-empty">Info promo minggu ini segera hadir. Tanyakan langsung lewat WhatsApp ya.</p>`) +
    (data.diperbarui ? `<p class="pd-upd">Diperbarui ${tgl(data.diperbarui)}</p>` : "") +
    `<a class="btn btn-red pd-cta" data-wa="Halo kak, saya mau tanya ${esc(label)}.">Tanya via WhatsApp</a>`;
}
function bindWa() {
  pd.querySelectorAll("[data-wa]").forEach(a => { a.href = waLink(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
}
function showChoices(name, data) {
  $("#pdTitle").textContent = name;
  $("#pdBody").innerHTML =
    (data.ringkasan ? `<p class="pd-sum">${esc(data.ringkasan)}</p>` : "") +
    `<h4>${esc(data.judulPilihan || "Pilih kartu")}</h4>
     <div class="pd-choices">${data.pilihan.map((c, i) => `<button type="button" class="pd-choice" style="background:${esc(c.warna || "#fff")}" data-pilih="${i}" aria-label="${esc(c.nama)}">${c.logo ? `<img src="${esc(c.logo)}" alt="${esc(c.nama)}">` : `<span>${esc(c.nama)}</span>`}</button>`).join("")}</div>
     <a class="btn btn-red pd-cta" data-wa="Halo kak, saya mau tanya ${esc(name)}.">Tanya via WhatsApp</a>`;
  bindWa();
  pd.querySelectorAll("[data-pilih]").forEach(b => b.addEventListener("click", () => showSub(name, data, +b.dataset.pilih)));
}
function showSub(name, data, i) {
  const c = data.pilihan[i];
  const label = name + " " + c.nama;
  $("#pdTitle").textContent = label;
  $("#pdBody").innerHTML = `<button type="button" class="pd-back" data-back>&larr; Kembali</button>` + detailBody(c, label);
  bindWa();
  pd.querySelector("[data-back]").addEventListener("click", () => { showChoices(name, data); pd.querySelector(".pd-panel").scrollTop = 0; });
  pd.querySelector(".pd-panel").scrollTop = 0;
}
function openDetail(name, trigger) {
  const data = (window.PRODUK || {})[name] || {};
  if (data.pilihan && data.pilihan.length) showChoices(name, data);
  else { $("#pdTitle").textContent = name; $("#pdBody").innerHTML = detailBody(data, name); bindWa(); }
  pdLast = trigger;
  pd.classList.add("open");
  document.body.classList.add("pd-lock");
  setBg(true);
  pd.querySelector(".pd-x").focus();
}
function closeDetail() {
  pd.classList.remove("open");
  document.body.classList.remove("pd-lock");
  setBg(false);
  if (pdLast) pdLast.focus();
}
document.querySelectorAll("[data-detail]").forEach(b => b.addEventListener("click", () => openDetail(b.dataset.detail, b)));
pd.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDetail(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && pd.classList.contains("open")) closeDetail(); });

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
  const nama = f.nama.value.trim(), produk = f.produk.value, catatan = f.catatan.value.trim();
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
document.addEventListener("keydown", (e) => {
  if (pd.classList.contains("open")) trapTab(e, pd.querySelector(".pd-panel"));
  else if (vm.classList.contains("open")) trapTab(e, vm.querySelector(".vm-box"));
  else if (e.key === "Escape" && menu.classList.contains("open")) {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.focus();
  }
});
