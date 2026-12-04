/* ============================================================
   MUSIK LATAR — mini player melayang (kiri bawah)
   Tambah lagu: taruh mp3 di assets/music/ lalu tambah baris di LAGU.
   Autoplay: browser hanya mengizinkan suara setelah pengunjung
   menyentuh/mengetuk halaman, jadi musik mulai di sentuhan pertama.
   ============================================================ */
(function () {
  const LAGU = [
    { judul: "Akad", artis: "Payung Teduh", src: "assets/music/payung-teduh-akad.mp3" },
    { judul: "Cinta dan Benci", artis: "Geisha", src: "assets/music/geisha-cinta-dan-benci.mp3" },
    { judul: "33x", artis: "Perunggu", src: "assets/music/perunggu-33x.mp3" },
    { judul: "Baby Doll", artis: "Utopia", src: "assets/music/utopia-baby-doll.mp3" }
  ];
  const VOL = 0.35;                      // volume awal (0 - 1)
  const KEY = "mp-dijeda";               // ingat kalau pengunjung sengaja menjeda

  const ic = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
    prev: '<path d="M6 6h2v12H6zM9.5 12 18 18V6z"/>',
    next: '<path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/>',
    note: '<path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3z"/>'
  };
  const svg = (n, s) => `<svg viewBox="0 0 24 24" width="${s || 20}" height="${s || 20}" fill="currentColor" aria-hidden="true">${ic[n]}</svg>`;

  const au = new Audio();
  au.preload = "metadata";
  au.volume = VOL;
  let i = 0, dijeda = false;
  try { dijeda = sessionStorage.getItem(KEY) === "1"; } catch (e) {}

  const el = document.createElement("div");
  el.className = "mp";
  el.innerHTML = `
    <div class="mp-panel" id="mpPanel" hidden>
      <div class="mp-now"><b id="mpJudul"></b><span id="mpArtis"></span></div>
      <div class="mp-ctrl">
        <button type="button" data-a="prev" aria-label="Lagu sebelumnya">${svg("prev")}</button>
        <button type="button" data-a="toggle" class="mp-big" aria-label="Putar / jeda">${svg("play", 24)}</button>
        <button type="button" data-a="next" aria-label="Lagu berikutnya">${svg("next")}</button>
      </div>
      <input type="range" id="mpVol" min="0" max="1" step="0.05" value="${VOL}" aria-label="Volume">
      <ul class="mp-list">${LAGU.map((l, k) => `<li><button type="button" data-k="${k}"><b>${l.judul}</b><span>${l.artis}</span></button></li>`).join("")}</ul>
    </div>
    <button type="button" class="mp-fab" id="mpFab" aria-label="Musik latar" aria-expanded="false" aria-controls="mpPanel">${svg("note", 24)}</button>`;
  document.body.appendChild(el);

  const $ = (s) => el.querySelector(s);
  const panel = $("#mpPanel"), fab = $("#mpFab");

  function tampil() {
    const l = LAGU[i];
    $("#mpJudul").textContent = l.judul;
    $("#mpArtis").textContent = l.artis;
    const main = !au.paused;
    el.classList.toggle("on", main);
    $('[data-a="toggle"]').innerHTML = svg(main ? "pause" : "play", 24);
    el.querySelectorAll(".mp-list button").forEach((b, k) => b.classList.toggle("cur", k === i));
  }
  function muat(k, putar) {
    i = (k + LAGU.length) % LAGU.length;
    au.src = LAGU[i].src;
    if (putar) au.play().catch(() => {});
    tampil();
  }
  function setJeda(v) { dijeda = v; try { sessionStorage.setItem(KEY, v ? "1" : "0"); } catch (e) {} }

  au.addEventListener("play", tampil);
  au.addEventListener("pause", tampil);
  au.addEventListener("ended", () => muat(i + 1, true));
  au.addEventListener("error", () => { if (LAGU.length > 1) muat(i + 1, true); });

  el.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b === fab) {
      const open = panel.hidden; panel.hidden = !open; fab.setAttribute("aria-expanded", open);
      return;
    }
    if (b.dataset.k !== undefined) { setJeda(false); muat(+b.dataset.k, true); return; }
    const a = b.dataset.a;
    if (a === "toggle") { if (au.paused) { setJeda(false); au.play().catch(() => {}); } else { setJeda(true); au.pause(); } }
    if (a === "next") { setJeda(false); muat(i + 1, true); }
    if (a === "prev") { setJeda(false); muat(i - 1, true); }
  });
  $("#mpVol").addEventListener("input", (e) => { au.volume = +e.target.value; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); fab.focus(); } });

  // Autoplay: coba langsung; kalau diblokir, mulai di sentuhan pertama
  muat(0, false);
  if (!dijeda) {
    const mulai = () => {
      if (dijeda || !au.paused) return cleanup();
      au.play().then(cleanup).catch(() => {});
    };
    const ev = ["pointerdown", "touchstart", "keydown", "click"];
    const cleanup = () => ev.forEach((t) => document.removeEventListener(t, mulai, true));
    au.play().catch(() => ev.forEach((t) => document.addEventListener(t, mulai, true)));
  }
})();
