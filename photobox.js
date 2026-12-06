/* ============================================================
   PHOTOBOX — menu "Photobox" (alamat #photobox)
   - Buka dari menu (garis tiga di HP). Tombol Back HP / browser
     kembali ke halaman sebelumnya; menu "Dashboard" juga kembali.
   - Foto 4 pose dari kamera (atau pilih 4 foto dari galeri),
     filter + bingkai, hasil strip foto bisa diunduh/dibagikan.
   - Semua diproses di perangkat pengunjung, tidak ada unggahan.
   ============================================================ */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const pb = $("#photobox");
  if (!pb) return;

  const main = $("main"), foot = $(".foot"), dash = $("#menuDash"), skip = $(".skip");
  const video = $("#pbVideo"), count = $("#pbCount"), flash = $("#pbFlash"), thumbs = $("#pbThumbs");
  const msg = $("#pbMsg"), strip = $("#pbStrip"), fileIn = $("#pbFile");
  const b = { on: $("#pbOn"), pick: $("#pbPick"), start: $("#pbStart"), flip: $("#pbFlip"), dl: $("#pbDl"), share: $("#pbShare"), again: $("#pbAgain") };

  const N = 4, PW = 800, PH = 600;               // 4 foto, masing-masing 4:3
  const TITLE = document.title;
  const CSS_F = {                                 // pratinjau langsung (mirip hasil akhir)
    normal: "none", bw: "grayscale(1) contrast(1.15)", sepia: "sepia(1)",
    vintage: "sepia(.55) contrast(1.08) brightness(1.04)", cerah: "saturate(1.3) brightness(1.06)"
  };
  const FRAMES = {
    merah: { bg: "#EC1D25", fg: "#FFFFFF", line: "rgba(255,255,255,.55)" },
    putih: { bg: "#FFFFFF", fg: "#172337", line: "#DCE0E7" },
    hitam: { bg: "#111418", fg: "#FFFFFF", line: "rgba(255,255,255,.45)" },
    navy:  { bg: "#172337", fg: "#FFFFFF", line: "rgba(255,255,255,.45)" }
  };

  let stream = null, facing = "user", mirror = true;
  let shots = [], urls = [], cache = null;
  let run = 0, busy = false, active = false, lastY = 0, fromHash = "";

  const val = (n) => pb.querySelector(`input[name="${n}"]:checked`).value;
  const setS = (s) => { pb.dataset.s = s; };
  const setMsg = (t) => { msg.textContent = t || ""; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  const jump = (fn) => {                          // loncat langsung (situs memakai smooth scroll)
    const el = document.documentElement, old = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto"; fn(); el.style.scrollBehavior = old;
  };

  /* ---------- kamera ---------- */
  function stopCam() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
  }
  function camError(e) {
    const n = e && e.name;
    if (n === "NotAllowedError" || n === "SecurityError") return "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pilih foto dari galeri.";
    if (n === "NotFoundError" || n === "OverconstrainedError") return "Kamera tidak ditemukan. Kamu bisa memilih 4 foto dari galeri.";
    if (n === "NotReadableError") return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.";
    return "Kamera tidak bisa dibuka. Kamu bisa memilih 4 foto dari galeri.";
  }
  async function startCam() {
    setMsg("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMsg("Browser ini tidak mendukung kamera (butuh alamat https). Kamu bisa memilih 4 foto dari galeri.");
      return false;
    }
    stopCam();
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false
      });
    } catch (e) { setMsg(camError(e)); return false; }
    if (!active) { stopCam(); return false; }      // pengunjung sudah keluar saat izin ditanya
    const st = stream.getVideoTracks()[0].getSettings();
    mirror = st.facingMode !== "environment";
    video.classList.toggle("mirror", mirror);
    video.srcObject = stream;
    try { await video.play(); } catch (e) {}
    setS("live");
    previewFilter();
    return true;
  }
  function previewFilter() {
    const f = CSS_F[val("pbF")];
    video.style.filter = f;
    thumbs.style.setProperty("--pbf", f);
  }

  /* ---------- ambil foto ---------- */
  function cropTo(src, sw, sh, flip) {            // potong tengah ke 4:3
    const r = PW / PH;
    let w = sw, h = sw / r;
    if (h > sh) { h = sh; w = sh * r; }
    const c = document.createElement("canvas");
    c.width = PW; c.height = PH;
    const x = c.getContext("2d");
    if (flip) { x.translate(PW, 0); x.scale(-1, 1); }
    x.drawImage(src, (sw - w) / 2, (sh - h) / 2, w, h, 0, 0, PW, PH);
    return c;
  }
  const addShot = (c) => { shots.push(c); urls.push(c.toDataURL("image/jpeg", 0.6)); cache = null; drawThumbs(); };
  function drawThumbs() {
    thumbs.innerHTML = "";
    for (let i = 0; i < N; i++) {
      const li = document.createElement("li");
      if (urls[i]) { const im = new Image(); im.src = urls[i]; im.alt = "Foto " + (i + 1); li.appendChild(im); li.classList.add("on"); }
      else li.textContent = i + 1;
      thumbs.appendChild(li);
    }
  }
  function setBusy(v) {
    busy = v;
    [b.start, b.flip].forEach((x) => (x.disabled = v));
  }
  async function countdown(id) {
    for (let k = 3; k > 0; k--) {
      count.textContent = k;
      count.classList.remove("pop"); void count.offsetWidth; count.classList.add("pop");
      await wait(900);
      if (id !== run) return false;
    }
    count.textContent = "";
    return true;
  }
  async function sequence() {
    if (busy || !stream) return;
    const id = ++run;
    shots = []; urls = []; cache = null; drawThumbs();
    setBusy(true); setMsg("");
    try {
      for (let i = 0; i < N; i++) {
        if (!(await countdown(id))) return;
        flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
        addShot(cropTo(video, video.videoWidth, video.videoHeight, mirror));
        await wait(650);
        if (id !== run) return;
      }
      await showResult();
    } finally {
      if (id === run) { setBusy(false); count.textContent = ""; }
    }
  }

  /* ---------- filter & strip foto ---------- */
  function applyFilter(src, f) {
    const c = document.createElement("canvas");
    c.width = src.width; c.height = src.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(src, 0, 0);
    if (f === "normal") return c;
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      let r = p[i], g = p[i + 1], bl = p[i + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * bl;
      if (f === "bw") {
        r = g = bl = (gray - 128) * 1.18 + 132;
      } else if (f === "sepia") {
        const tr = 0.393 * r + 0.769 * g + 0.189 * bl, tg = 0.349 * r + 0.686 * g + 0.168 * bl, tb = 0.272 * r + 0.534 * g + 0.131 * bl;
        r = tr; g = tg; bl = tb;
      } else if (f === "vintage") {
        const tr = 0.393 * r + 0.769 * g + 0.189 * bl, tg = 0.349 * r + 0.686 * g + 0.168 * bl, tb = 0.272 * r + 0.534 * g + 0.131 * bl;
        r = r * 0.45 + tr * 0.55; g = g * 0.45 + tg * 0.55; bl = bl * 0.45 + tb * 0.55;
        r = ((r - 128) * 1.08 + 128) * 0.92 + 14; g = ((g - 128) * 1.08 + 128) * 0.92 + 14; bl = ((bl - 128) * 1.08 + 128) * 0.92 + 14;
      } else if (f === "cerah") {
        r = (gray + (r - gray) * 1.3) * 1.06; g = (gray + (g - gray) * 1.3) * 1.06; bl = (gray + (bl - gray) * 1.3) * 1.06;
      }
      p[i] = clamp(r); p[i + 1] = clamp(g); p[i + 2] = clamp(bl);
    }
    x.putImageData(d, 0, 0);
    if (f === "vintage") {                       // vignette halus
      const gr = x.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.35, c.width / 2, c.height / 2, c.width * 0.62);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(40,20,0,.38)");
      x.fillStyle = gr; x.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }
  let logoP;
  const loadLogo = () => logoP || (logoP = new Promise((ok) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "assets/logo/logo-d2c-360.webp";
  }));
  async function compose() {
    const f = val("pbF"), fr = FRAMES[val("pbB")];
    try { await document.fonts.load('800 28px "GT Proelium"'); } catch (e) {}
    const logo = await loadLogo();
    if (!cache || cache.f !== f) cache = { f, list: shots.map((s) => applyFilter(s, f)) };
    const W = 600, PAD = 40, iw = W - PAD * 2, ih = Math.round((iw * PH) / PW), GAP = 22, HEAD = 132, FOOT = 104;
    const H = HEAD + N * ih + (N - 1) * GAP + FOOT;
    strip.width = W; strip.height = H;
    const x = strip.getContext("2d");
    x.fillStyle = fr.bg; x.fillRect(0, 0, W, H);
    // kepala: logo + judul
    x.fillStyle = "#fff"; x.beginPath(); x.arc(W / 2, 46, 32, 0, Math.PI * 2); x.fill();
    if (logo) x.drawImage(logo, W / 2 - 27, 19, 54, 54);
    x.fillStyle = fr.fg; x.textAlign = "center";
    x.font = '800 28px "GT Proelium", system-ui, sans-serif';
    x.fillText("TELKOMSEL D2C CIANJUR", W / 2, 114);
    // 4 foto
    for (let i = 0; i < N; i++) {
      const y = HEAD + i * (ih + GAP);
      x.drawImage(cache.list[i], PAD, y, iw, ih);
      x.strokeStyle = fr.line; x.lineWidth = 3; x.strokeRect(PAD, y, iw, ih);
    }
    // kaki: tanggal + tagline
    const y0 = HEAD + N * ih + (N - 1) * GAP;
    x.fillStyle = fr.fg;
    x.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    x.fillText(new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), W / 2, y0 + 48);
    x.globalAlpha = 0.85; x.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
    x.fillText("Solusi Konektivitas untuk Setiap Acara", W / 2, y0 + 80);
    x.globalAlpha = 1;
  }
  async function showResult() {
    stopCam();
    setS("result");
    b.share.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([""], "a.png", { type: "image/png" })] }));
    await compose();
  }
  const toBlob = () => new Promise((ok) => strip.toBlob(ok, "image/png"));

  /* ---------- tombol ---------- */
  b.on.addEventListener("click", startCam);
  b.start.addEventListener("click", sequence);
  b.flip.addEventListener("click", async () => { facing = facing === "user" ? "environment" : "user"; await startCam(); });
  b.again.addEventListener("click", async () => {
    shots = []; urls = []; cache = null; drawThumbs(); setMsg("");
    setS("intro");
    await startCam();
  });
  b.dl.addEventListener("click", async () => {
    const blob = await toBlob(); if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "photobox-d2c-cianjur.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  b.share.addEventListener("click", async () => {
    const blob = await toBlob(); if (!blob) return;
    try { await navigator.share({ files: [new File([blob], "photobox-d2c-cianjur.png", { type: "image/png" })], title: "Photobox D2C Cianjur" }); } catch (e) {}
  });
  pb.querySelectorAll('input[name="pbF"], input[name="pbB"]').forEach((i) =>
    i.addEventListener("change", () => { previewFilter(); if (pb.dataset.s === "result") compose(); })
  );

  /* ---------- pilih dari galeri ---------- */
  const loadImg = (f) => new Promise((ok, no) => {
    const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u;
  });
  b.pick.addEventListener("click", () => fileIn.click());
  fileIn.addEventListener("change", async () => {
    const fl = [...fileIn.files].filter((f) => f.type.indexOf("image/") === 0);
    fileIn.value = "";
    if (fl.length < N) { setMsg(`Pilih ${N} foto sekaligus (kamu memilih ${fl.length}).`); return; }
    setMsg("");
    shots = []; urls = []; cache = null;
    try {
      for (const f of fl.slice(0, N)) { const im = await loadImg(f); addShot(cropTo(im, im.naturalWidth, im.naturalHeight, false)); }
    } catch (e) { shots = []; urls = []; drawThumbs(); setMsg("Salah satu foto tidak bisa dibaca. Coba foto lain."); return; }
    await showResult();
  });

  /* ---------- pindah halaman lewat alamat (#photobox) ---------- */
  function enter() {
    active = true;
    shots = []; urls = []; cache = null; drawThumbs(); setMsg(""); setS("intro"); setBusy(false);
    previewFilter();
    document.title = "Photobox | " + TITLE;
    jump(() => window.scrollTo(0, 0));
    $("#pbTitle").focus({ preventScroll: true });
  }
  function leave() {
    active = false; run++; setBusy(false);
    stopCam(); shots = []; urls = []; cache = null; count.textContent = "";
    document.title = TITLE;
  }
  function route(e) {
    const want = location.hash === "#photobox";
    if (want === active) return;
    if (want) { lastY = window.scrollY; fromHash = e && e.oldURL ? new URL(e.oldURL).hash : ""; enter(); }
    else leave();
    document.body.classList.toggle("is-pb", want);
    main.hidden = foot.hidden = want;
    pb.hidden = !want;
    dash.hidden = !want;
    skip.setAttribute("href", want ? "#photobox" : "#produk");
    if (!want) {
      const id = decodeURIComponent(location.hash.slice(1)), t = id && document.getElementById(id);
      requestAnimationFrame(() => {
        jump(() => {
          if (location.hash === fromHash || !t) window.scrollTo(0, lastY);   // tombol Back: kembali ke posisi semula
          else t.scrollIntoView();
        });
      });
    }
  }
  window.addEventListener("hashchange", route);
  window.addEventListener("pagehide", stopCam);
  route();
})();
