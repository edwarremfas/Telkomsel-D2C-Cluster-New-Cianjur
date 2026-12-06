/* ============================================================
   PHOTOBOX — menu "Photobox" (alamat #photobox)
   - Buka dari menu (garis tiga di HP). Tombol Back HP/browser
     kembali ke halaman sebelumnya; menu "Dashboard" juga kembali.
   - 4 bentuk bingkai: Photo Strip 2x6, Postcard 4R, Polaroid, Wide.
   - Teks bingkai (judul, teks bawah, tanggal) bisa diedit pengunjung.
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
  const hint = $("#pbHint"), countsFs = $("#pbCountsFs"), countsBox = $("#pbCounts");
  const T = { title: $("#pbT1"), caption: $("#pbT2"), date: $("#pbT3") }, logoCk = $("#pbLogo");
  const b = { on: $("#pbOn"), pick: $("#pbPick"), start: $("#pbStart"), flip: $("#pbFlip"), dl: $("#pbDl"), share: $("#pbShare"), again: $("#pbAgain"), reset: $("#pbReset") };

  const TITLE = document.title;
  const CSS_F = {                                 // pratinjau langsung (mirip hasil akhir)
    normal: "none", bw: "grayscale(1) contrast(1.15)", sepia: "sepia(1)",
    vintage: "sepia(.55) contrast(1.08) brightness(1.04)", cerah: "saturate(1.3) brightness(1.06)"
  };
  const FRAMES = {                                // warna bingkai
    merah: { bg: "#EC1D25", fg: "#FFFFFF", line: "rgba(255,255,255,.55)" },
    putih: { bg: "#FFFFFF", fg: "#172337", line: "#DCE0E7" },
    hitam: { bg: "#111418", fg: "#FFFFFF", line: "rgba(255,255,255,.45)" },
    navy:  { bg: "#172337", fg: "#FFFFFF", line: "rgba(255,255,255,.45)" }
  };
  const LAYOUTS = {                               // bentuk bingkai
    strip:    { counts: [3, 4],    note: "Photo Strip 2×6 inci: bingkai vertikal, 3–4 foto berurutan ke bawah." },
    postcard: { counts: [1, 2, 4, 6], note: "Postcard 4R (4×6 inci): 1 foto besar, atau kolase 2–6 foto." },
    polaroid: { counts: [1],       note: "Polaroid 1:1: foto persegi dengan ruang tulisan lebih lebar di bawah." },
    wide:     { counts: [1],       note: "Wide landscape: bingkai memanjang horizontal, cocok untuk foto ramai-ramai." }
  };
  const counts = { strip: 4, postcard: 4, polaroid: 1, wide: 1 };   // jumlah foto per bentuk

  let LAY = "strip";
  let stream = null, facing = "user", mirror = true;
  let shots = [], urls = [];
  let run = 0, busy = false, active = false, lastY = 0, fromHash = "", cid = 0, tmr = 0;

  const val = (n) => pb.querySelector(`input[name="${n}"]:checked`).value;
  const need = () => counts[LAY];
  const setS = (s) => { pb.dataset.s = s; };
  const setMsg = (t) => { msg.textContent = t || ""; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  const jump = (fn) => {                          // loncat langsung (situs memakai smooth scroll)
    const el = document.documentElement, old = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto"; fn(); el.style.scrollBehavior = old;
  };

  /* ---------- rancangan bingkai: ukuran kanvas + posisi foto + posisi teks ---------- */
  function plan(key, n) {
    const P = { slots: [], zones: [] };
    if (key === "strip") {                        // 2x6 inci @300dpi = 600x1800
      const W = 600, H = 1800, iw = 520, HEAD = 150, FOOT = 130, GAP = n === 4 ? 20 : 24;
      const avail = H - HEAD - FOOT - GAP * (n - 1), ih = Math.floor(avail / n), y0 = HEAD + Math.round((avail - ih * n) / 2);
      for (let i = 0; i < n; i++) P.slots.push({ x: (W - iw) / 2, y: y0 + i * (ih + GAP), w: iw, h: ih });
      Object.assign(P, { W, H, gap: 10, S: { title: 34, caption: 18, date: 24, logo: 34 } });
      P.zones = [{ x: W / 2, y0: 12, y1: HEAD, items: ["logo", "title"], maxW: 520 }, { x: W / 2, y0: H - FOOT, y1: H - 8, items: ["date", "caption"], maxW: 520 }];
    } else if (key === "postcard") {              // 4x6 inci @300dpi = 1200x1800
      const W = 1200, H = 1800, PAD = 60, HEAD = 220, FOOT = 170, G = 20, aw = W - PAD * 2, ah = H - HEAD - FOOT;
      if (n === 1) P.slots.push({ x: PAD, y: HEAD, w: aw, h: ah });
      else if (n === 2) { const h = Math.floor((ah - G) / 2); for (let i = 0; i < 2; i++) P.slots.push({ x: PAD, y: HEAD + i * (h + G), w: aw, h }); }
      else {
        const rows = n / 2, w = Math.floor((aw - G) / 2), h = Math.floor((ah - G * (rows - 1)) / rows);
        for (let i = 0; i < n; i++) P.slots.push({ x: PAD + (i % 2) * (w + G), y: HEAD + Math.floor(i / 2) * (h + G), w, h });
      }
      Object.assign(P, { W, H, gap: 14, S: { title: 70, caption: 34, date: 40, logo: 50 } });
      P.zones = [{ x: W / 2, y0: 10, y1: HEAD, items: ["logo", "title"], maxW: 1080 }, { x: W / 2, y0: H - FOOT, y1: H - 6, items: ["date", "caption"], maxW: 1080 }];
    } else if (key === "polaroid") {              // kotak 1:1, bagian bawah lebih lebar
      const W = 1080, H = 1300;
      P.slots.push({ x: 60, y: 60, w: 960, h: 960 });
      Object.assign(P, { W, H, gap: 10, S: { title: 60, caption: 32, date: 28, logo: 30 } });
      P.zones = [{ x: W / 2, y0: 1030, y1: H - 14, items: ["logo", "title", "caption", "date"], maxW: 960 }];
    } else {                                      // wide / landscape
      const W = 1800, H = 1000;
      P.slots.push({ x: 50, y: 50, w: 1700, h: 740 });
      Object.assign(P, { W, H, gap: 8, S: { title: 64, caption: 32, date: 34, logo: 52 } });
      P.zones = [
        { x: 130, y0: 790, y1: H, items: ["logo"], align: "center", maxW: 200 },
        { x: W / 2, y0: 790, y1: H, items: ["title", "caption"], maxW: 1000 },
        { x: W - 70, y0: 790, y1: H, items: ["date"], align: "right", maxW: 380 }
      ];
    }
    return P;
  }

  /* ---------- tampilan bentuk bingkai ---------- */
  function buildCountChips() {
    const L = LAYOUTS[LAY];
    countsFs.hidden = L.counts.length < 2;
    countsBox.innerHTML = L.counts.map((c) => `<label><input type="radio" name="pbC" value="${c}"${c === counts[LAY] ? " checked" : ""}><span>${c} foto</span></label>`).join("");
  }
  function applyLayoutUI() {
    const n = need(), s = plan(LAY, n).slots[0];
    pb.style.setProperty("--ar", (s.w / s.h).toFixed(3));
    thumbs.style.setProperty("--cols", n);
    thumbs.hidden = n === 1;
    hint.textContent = LAYOUTS[LAY].note;
    b.pick.textContent = `atau pilih ${n} foto dari galeri`;
    drawThumbs();
  }

  /* ---------- kamera ---------- */
  function stopCam() {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    video.srcObject = null;
  }
  function camError(e) {
    const n = e && e.name;
    if (n === "NotAllowedError" || n === "SecurityError") return "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pilih foto dari galeri.";
    if (n === "NotFoundError" || n === "OverconstrainedError") return "Kamera tidak ditemukan. Kamu bisa memilih foto dari galeri.";
    if (n === "NotReadableError") return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi itu lalu coba lagi.";
    return "Kamera tidak bisa dibuka. Kamu bisa memilih foto dari galeri.";
  }
  async function startCam() {
    setMsg("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMsg("Browser ini tidak mendukung kamera (butuh alamat https). Kamu bisa memilih foto dari galeri.");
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
  function coverDraw(ctx, src, sw, sh, x, y, w, h) {   // isi kotak w×h, potong bagian tengah
    const r = w / h;
    let cw = sw, ch = sw / r;
    if (ch > sh) { ch = sh; cw = sh * r; }
    ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, x, y, w, h);
  }
  function rawFrom(src, sw, sh, flip) {                // simpan frame asli (maks 1600 px)
    const s = Math.min(1, 1600 / Math.max(sw, sh)), c = document.createElement("canvas");
    c.width = Math.round(sw * s); c.height = Math.round(sh * s);
    const x = c.getContext("2d");
    if (flip) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  function addShot(c) {
    const s = plan(LAY, need()).slots[0], t = document.createElement("canvas");
    t.width = 240; t.height = Math.round((240 * s.h) / s.w);
    coverDraw(t.getContext("2d"), c, c.width, c.height, 0, 0, t.width, t.height);
    shots.push(c); urls.push(t.toDataURL("image/jpeg", 0.6));
    drawThumbs();
  }
  function drawThumbs() {
    thumbs.innerHTML = "";
    for (let i = 0; i < need(); i++) {
      const li = document.createElement("li");
      if (urls[i]) { const im = new Image(); im.src = urls[i]; im.alt = "Foto " + (i + 1); li.appendChild(im); li.classList.add("on"); }
      else li.textContent = i + 1;
      thumbs.appendChild(li);
    }
  }
  function setBusy(v) {
    busy = v;
    [b.start, b.flip].forEach((x) => (x.disabled = v));
    pb.querySelectorAll('input[name="pbL"], input[name="pbC"]').forEach((i) => (i.disabled = v));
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
    const id = ++run, total = need();
    shots = []; urls = []; drawThumbs();
    setBusy(true); setMsg("");
    try {
      for (let i = 0; i < total; i++) {
        if (!(await countdown(id))) return;
        flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
        addShot(rawFrom(video, video.videoWidth, video.videoHeight, mirror));
        await wait(650);
        if (id !== run) return;
      }
      await showResult();
    } finally {
      if (id === run) { setBusy(false); count.textContent = ""; }
    }
  }

  /* ---------- filter foto ---------- */
  function applyFilter(c, f) {                   // ubah kanvas langsung
    if (f === "normal") return c;
    const x = c.getContext("2d", { willReadFrequently: true });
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

  /* ---------- susun hasil akhir ---------- */
  let logoP;
  const loadLogo = () => logoP || (logoP = new Promise((ok) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "assets/logo/logo-d2c-360.webp";
  }));
  const FONT = {
    title: (px) => `800 ${px}px "GT Proelium", system-ui, sans-serif`,
    caption: (px) => `500 ${px}px "Plus Jakarta Sans", system-ui, sans-serif`,
    date: (px) => `700 ${px}px "Plus Jakarta Sans", system-ui, sans-serif`
  };
  function drawZone(x, z, P, fr, logo) {          // tumpukan logo/teks, rata tengah di dalam zona
    const lines = [];
    z.items.forEach((k) => {
      if (k === "logo") { if (logo && logoCk.checked) lines.push({ k, h: P.S.logo * 2 }); return; }
      const text = T[k].value.trim(); if (!text) return;
      let px = P.S[k]; x.font = FONT[k](px);
      while (x.measureText(text).width > z.maxW && px > P.S[k] * 0.45) { px -= 2; x.font = FONT[k](px); }
      lines.push({ k, text, px, h: Math.round(px * 1.2) });
    });
    if (!lines.length) return;
    const total = lines.reduce((s, l) => s + l.h, 0) + P.gap * (lines.length - 1);
    let y = z.y0 + (z.y1 - z.y0 - total) / 2;
    const al = z.align || "center";
    lines.forEach((l) => {
      if (l.k === "logo") {
        const r = P.S.logo;
        x.fillStyle = "#fff"; x.beginPath(); x.arc(z.x, y + r, r, 0, Math.PI * 2); x.fill();
        x.drawImage(logo, z.x - r * 0.85, y + r - r * 0.85, r * 1.7, r * 1.7);
      } else {
        x.font = FONT[l.k](l.px); x.textAlign = al; x.textBaseline = "middle";
        x.fillStyle = fr.fg; x.globalAlpha = l.k === "title" ? 1 : 0.9;
        x.fillText(l.text, z.x, y + l.h / 2); x.globalAlpha = 1;
      }
      y += l.h + P.gap;
    });
  }
  async function compose() {
    const my = ++cid, n = need();
    if (shots.length < n) return;
    const f = val("pbF"), fr = FRAMES[val("pbB")];
    try { await Promise.all([document.fonts.load(FONT.title(30)), document.fonts.load(FONT.caption(20))]); } catch (e) {}
    const logo = await loadLogo();
    if (my !== cid) return;                       // ada permintaan yang lebih baru
    const P = plan(LAY, n);
    strip.width = P.W; strip.height = P.H;
    const x = strip.getContext("2d");
    x.fillStyle = fr.bg; x.fillRect(0, 0, P.W, P.H);
    P.slots.forEach((s, i) => {
      const c = document.createElement("canvas"); c.width = s.w; c.height = s.h;
      coverDraw(c.getContext("2d", { willReadFrequently: true }), shots[i], shots[i].width, shots[i].height, 0, 0, s.w, s.h);
      applyFilter(c, f);
      x.drawImage(c, s.x, s.y);
      x.strokeStyle = fr.line; x.lineWidth = P.W >= 1000 ? 4 : 3; x.strokeRect(s.x, s.y, s.w, s.h);
    });
    P.zones.forEach((z) => drawZone(x, z, P, fr, logo));
  }
  async function showResult() {
    stopCam();
    setS("result");
    b.share.hidden = !(navigator.canShare && navigator.canShare({ files: [new File([""], "a.jpg", { type: "image/jpeg" })] }));
    await compose();
  }
  const toBlob = () => new Promise((ok) => strip.toBlob(ok, "image/jpeg", 0.92));

  /* ---------- ganti bentuk / jumlah foto saat hasil sudah tampil ---------- */
  async function settle() {
    if (pb.dataset.s !== "result") return;
    const n = need();
    if (shots.length >= n) { await compose(); return; }
    shots = []; urls = []; drawThumbs(); setS("intro");   // butuh lebih banyak foto → ambil ulang
    if (await startCam()) setMsg(`Bentuk ini butuh ${n} foto. Ambil foto lagi ya.`);
  }

  /* ---------- tombol & isian ---------- */
  b.on.addEventListener("click", startCam);
  b.start.addEventListener("click", sequence);
  b.flip.addEventListener("click", async () => { facing = facing === "user" ? "environment" : "user"; await startCam(); });
  b.again.addEventListener("click", async () => {
    shots = []; urls = []; drawThumbs(); setMsg("");
    setS("intro");
    await startCam();
  });
  b.dl.addEventListener("click", async () => {
    const blob = await toBlob(); if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `photobox-${LAY}-d2c-cianjur.jpg`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  b.share.addEventListener("click", async () => {
    const blob = await toBlob(); if (!blob) return;
    try { await navigator.share({ files: [new File([blob], `photobox-${LAY}-d2c-cianjur.jpg`, { type: "image/jpeg" })], title: "Photobox D2C Cianjur" }); } catch (e) {}
  });
  pb.addEventListener("change", (e) => {
    const nm = e.target.name;
    if (nm === "pbF") { previewFilter(); if (pb.dataset.s === "result") compose(); }
    else if (nm === "pbB") { if (pb.dataset.s === "result") compose(); }
    else if (nm === "pbL") { LAY = e.target.value; buildCountChips(); applyLayoutUI(); settle(); }
    else if (nm === "pbC") { counts[LAY] = +e.target.value; applyLayoutUI(); settle(); }
    else if (e.target === logoCk && pb.dataset.s === "result") compose();
  });
  const retext = () => { clearTimeout(tmr); tmr = setTimeout(() => { if (pb.dataset.s === "result") compose(); }, 120); };
  Object.values(T).forEach((i) => i.addEventListener("input", retext));
  b.reset.addEventListener("click", () => { Object.values(T).forEach((i) => (i.value = i.defaultValue)); logoCk.checked = true; retext(); });
  T.date.defaultValue = T.date.value = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  /* ---------- pilih dari galeri ---------- */
  const loadImg = (f) => new Promise((ok, no) => {
    const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(); }; i.src = u;
  });
  b.pick.addEventListener("click", () => fileIn.click());
  fileIn.addEventListener("change", async () => {
    const n = need(), fl = [...fileIn.files].filter((f) => f.type.indexOf("image/") === 0);
    fileIn.value = "";
    if (fl.length < n) { setMsg(`Bentuk ini butuh ${n} foto, kamu memilih ${fl.length}. Pilih ${n} foto sekaligus.`); return; }
    setMsg("");
    shots = []; urls = [];
    try {
      for (const f of fl.slice(0, n)) { const im = await loadImg(f); addShot(rawFrom(im, im.naturalWidth, im.naturalHeight, false)); }
    } catch (e) { shots = []; urls = []; drawThumbs(); setMsg("Salah satu foto tidak bisa dibaca. Coba foto lain."); return; }
    await showResult();
  });

  /* ---------- pindah halaman lewat alamat (#photobox) ---------- */
  function enter() {
    active = true;
    shots = []; urls = []; setMsg(""); setS("intro"); setBusy(false);
    buildCountChips(); applyLayoutUI(); previewFilter();
    document.title = "Photobox | " + TITLE;
    jump(() => window.scrollTo(0, 0));
    $("#pbTitle").focus({ preventScroll: true });
  }
  function leave() {
    active = false; run++; setBusy(false);
    stopCam(); shots = []; urls = []; count.textContent = "";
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
  buildCountChips(); applyLayoutUI();
  window.addEventListener("hashchange", route);
  window.addEventListener("pagehide", stopCam);
  route();
})();
