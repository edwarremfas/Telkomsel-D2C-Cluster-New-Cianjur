/* ==========================================================================
   bayu.js — Maskot 3D "Bayu" (by.U Telkomsel)
   --------------------------------------------------------------------------
   Pasang: tambahkan satu baris ini sebelum </body> di index.html
       <script src="bayu.js" defer></script>

   Default: Bayu melayang di pojok kiri bawah. Mau ditaruh di dalam section
   (mis. hero)? Cukup tambahkan  <div data-bayu style="height:420px"></div>
   di tempat yang diinginkan, Bayu otomatis pindah ke sana.

   Model: public/models/bayu.glb (hanya berisi bentuk/mesh tanpa warna).
   Warna hoodie, celana, sneakers, kulit, rambut dan emblem by.U diberikan di
   sini lewat kode, jadi file .glb tidak perlu diubah.

   Opsi bisa diganti tanpa mengedit file ini:
       <script>window.BAYU_CONFIG = { waNumber: '62812xxxxxxx' };</script>
   ========================================================================== */
(function () {
  'use strict';
  if (window.__bayuMounted) return;
  window.__bayuMounted = true;

  var C = Object.assign({
    modelUrls: ['/public/models/bayu.glb', '/models/bayu.glb'],
    threeUrl: 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js',
    waNumber: '6285322225556',
    waText: 'Halo Bayu, saya mau tanya soal produk by.U / Telkomsel.',
    emblemImage: '',          // isi path PNG logo by.U resmi jika ada (mis. 'assets/byu-logo.png')
    baseYaw: 0.4,             // arah hadap awal (radian); positif = menoleh ke kanan layar
    messages: [
      { text: 'Halo, aku Bayu, maskot by.U! 👋' },
      { text: 'Lagi cari kuota atau kartu perdana by.U? Tanya aja ke kami di WhatsApp.', wa: true },
      { text: 'Butuh vendor event atau promo Telkomsel di Cianjur? Chat kami ya.', wa: true },
      { text: 'Geser aku ke kiri atau kanan buat muter 360°!' }
    ]
  }, window.BAYU_CONFIG || {});

  /* ---------- Warna (hex sRGB) ---------- */
  var COL = {
    hoodie: 0x1a60f0, pants: 0x15171c, shoeUpper: 0x2468f2, sole: 0xf4f6fb,
    skin: 0xe8b08a, hair: 0x2a1b14
  };

  /* ---------- Zona warna di ruang model (hasil ukur mesh bayu.glb) ----------
     y: tinggi badan, z: depan(+)/belakang(-), x: kiri-kanan.                   */
  var Z = {
    hemY: -0.10,        // di bawah ini = celana cargo, di atasnya = hoodie
    shoeY: -0.77,       // di bawah ini = sepatu (bagian atas biru)
    soleY: -0.885,      // di bawah ini = sol putih
    chinY: 0.495,       // batas bawah wajah/leher
    browY: 0.745,       // batas atas wajah (poni mulai)
    hairBackY: 0.585,   // rambut bagian belakang kepala mulai
    faceZ: -0.215,      // bidang telinga: depan = wajah, belakang = rambut
    handZ: 0.395        // ujung lengan hoodie; lewat ini = tangan (jempol)
  };

  var CSS = [
    '.bayu{position:fixed;left:12px;bottom:6px;width:190px;height:270px;z-index:40;pointer-events:none;opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .5s ease}',
    '.bayu.is-ready{opacity:1;transform:none}',
    '.bayu--inline{position:relative;left:auto;bottom:auto;width:100%;height:100%;min-height:320px;z-index:1}',
    '.bayu canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:auto;cursor:grab;touch-action:pan-y;outline:none}',
    '.bayu.is-drag canvas{cursor:grabbing}',
    '.bayu-shadow{position:absolute;left:50%;bottom:4px;width:72%;height:18px;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(23,35,55,.3),rgba(23,35,55,0) 70%);pointer-events:none}',
    '.bayu-bubble{position:absolute;left:68%;top:4px;width:210px;padding:10px 12px;background:#fff;color:#172337;border-radius:14px;box-shadow:0 8px 24px rgba(23,35,55,.18);font:600 13px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;pointer-events:auto;opacity:0;transform:translateY(6px) scale(.96);transform-origin:left center;transition:opacity .25s ease,transform .25s ease;visibility:hidden}',
    '.bayu-bubble.is-on{opacity:1;transform:none;visibility:visible}',
    '.bayu-bubble::before{content:"";position:absolute;left:-6px;top:34px;width:12px;height:12px;background:#fff;transform:rotate(45deg);border-radius:2px}',
    '.bayu-bubble p{margin:0}',
    '.bayu-cta{display:inline-block;margin-top:8px;padding:6px 12px;background:#d0111a;color:#fff!important;border-radius:999px;font-weight:700;font-size:12px;text-decoration:none}',
    '.bayu-cta:hover{background:#a90012}',
    '.bayu-close{position:absolute;top:2px;left:2px;width:24px;height:24px;border:0;border-radius:50%;background:rgba(23,35,55,.55);color:#fff;font:700 14px/24px system-ui,sans-serif;text-align:center;padding:0;cursor:pointer;pointer-events:auto}',
    '.bayu-close:hover{background:rgba(23,35,55,.85)}',
    '@media (max-width:640px){',
    '.bayu:not(.bayu--inline){width:124px;height:178px;left:6px}',
    '.bayu:not(.bayu--inline) .bayu-bubble{left:0;top:auto;bottom:calc(100% + 8px);width:200px;transform-origin:left bottom}',
    '.bayu:not(.bayu--inline) .bayu-bubble::before{left:24px;top:auto;bottom:-6px}',
    '}',
    '@media print{.bayu{display:none!important}}'
  ].join('\n');

  /* ---------- Util ---------- */
  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch (e) { return false; }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function smooth(a, b, v) {
    var t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  /* ---------- Baca GLB (mesh tanpa material: POSITION + indices) ---------- */
  function fetchModel() {
    var urls = C.modelUrls.slice();
    function next() {
      if (!urls.length) return Promise.reject(new Error('bayu.glb tidak ditemukan'));
      return fetch(urls.shift()).then(function (r) {
        if (!r.ok) return next();
        return r.arrayBuffer().then(function (b) {
          // pastikan benar-benar file glTF ("glTF"), bukan halaman 404 yang berstatus 200
          if (b.byteLength > 20 && new DataView(b).getUint32(0, true) === 0x46546c67) return b;
          return next();
        });
      }).catch(next);
    }
    return next();
  }

  function parseGLB(buf) {
    var dv = new DataView(buf), off = 12, json = null, bin = null;
    while (off + 8 <= buf.byteLength) {
      var len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
      var chunk = buf.slice(off + 8, off + 8 + len);
      if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk));
      else if (type === 0x004e4942) bin = chunk;
      off += 8 + len;
    }
    if (!json || !bin) throw new Error('GLB tidak valid');
    var prim = json.meshes[0].primitives[0];
    function read(ai) {
      var acc = json.accessors[ai], bv = json.bufferViews[acc.bufferView];
      var comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type];
      var Arr = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[acc.componentType];
      var start = (bv.byteOffset || 0) + (acc.byteOffset || 0);
      return new Arr(bin.slice(start, start + acc.count * comps * Arr.BYTES_PER_ELEMENT));
    }
    var pos = read(prim.attributes.POSITION);
    var idx = prim.indices !== undefined ? read(prim.indices) : null;
    if (idx && !(idx instanceof Uint32Array)) idx = Uint32Array.from(idx);
    return { pos: pos, idx: idx };
  }

  /* ---------- Warnai tiap titik mesh berdasarkan zona ---------- */
  function paint(T, pos) {
    var n = pos.length / 3, out = new Float32Array(n * 3);
    var cs = {};
    Object.keys(COL).forEach(function (k) { cs[k] = new T.Color(COL[k]); });
    var c = new T.Color();
    for (var i = 0; i < n; i++) {
      var x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      c.copy(cs.hoodie);
      // celana di bawah ujung hoodie
      c.lerp(cs.pants, 1 - smooth(Z.hemY - 0.012, Z.hemY + 0.012, y));
      // sneakers: bagian atas biru, sol putih
      c.lerp(cs.shoeUpper, 1 - smooth(Z.shoeY - 0.012, Z.shoeY + 0.012, y));
      c.lerp(cs.sole, 1 - smooth(Z.soleY - 0.012, Z.soleY + 0.012, y));
      // rambut: bagian atas dan belakang kepala
      var face = smooth(Z.chinY - 0.01, Z.chinY + 0.01, y) *
                 (1 - smooth(Z.browY - 0.01, Z.browY + 0.01, y)) *
                 smooth(Z.faceZ - 0.01, Z.faceZ + 0.01, z);
      var hair = smooth(Z.hairBackY - 0.01, Z.hairBackY + 0.01, y) * (1 - face);
      c.lerp(cs.hair, hair);
      // kulit: wajah + tangan (jempol)
      c.lerp(cs.skin, face);
      var hand = smooth(Z.handZ - 0.01, Z.handZ + 0.01, z) *
                 smooth(0.12, 0.16, y) * (1 - smooth(0.52, 0.56, y)) *
                 (1 - smooth(-0.21, -0.19, x));
      c.lerp(cs.skin, hand);
      out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b;
    }
    return out;
  }

  /* ---------- Emblem by.U (gambar sendiri, bukan aset resmi) ---------- */
  function drawEmblem(done) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = 256;
    var g = cv.getContext('2d');
    function base() {
      g.clearRect(0, 0, 256, 256);
      g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
      g.lineWidth = 8; g.strokeStyle = '#0d3fb8'; g.stroke();
    }
    base();
    if (C.emblemImage) {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(170 / im.width, 170 / im.height);
        g.drawImage(im, 128 - im.width * s / 2, 128 - im.height * s / 2, im.width * s, im.height * s);
        done(cv);
      };
      im.onerror = function () { text(); done(cv); };
      im.src = C.emblemImage;
    } else { text(); done(cv); }
    function text() {
      g.textBaseline = 'alphabetic';
      g.font = '800 70px "Plus Jakarta Sans",system-ui,Arial,sans-serif';
      var a = 'by.', b = 'U';
      var wa = g.measureText(a).width;
      g.font = '900 104px "Plus Jakarta Sans",system-ui,Arial,sans-serif';
      var wb = g.measureText(b).width;
      var x0 = 128 - (wa + wb) / 2;
      g.font = '800 70px "Plus Jakarta Sans",system-ui,Arial,sans-serif';
      g.fillStyle = '#1a60f0'; g.fillText(a, x0, 156);
      g.font = '900 104px "Plus Jakarta Sans",system-ui,Arial,sans-serif';
      g.fillStyle = '#172337'; g.fillText(b, x0 + wa, 156);
    }
  }

  /* ---------- DOM ---------- */
  function buildDom() {
    var style = el('style'); style.textContent = CSS; document.head.appendChild(style);
    var host = document.querySelector('[data-bayu]');
    var root = el('div', 'bayu' + (host ? ' bayu--inline' : ''));
    root.setAttribute('data-bayu-root', '');
    var shadow = el('div', 'bayu-shadow');
    var canvas = el('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Bayu, maskot 3D by.U Telkomsel. Geser untuk memutar.');
    canvas.tabIndex = 0;
    var bubble = el('div', 'bayu-bubble');
    bubble.setAttribute('aria-live', 'polite');
    root.appendChild(shadow); root.appendChild(canvas); root.appendChild(bubble);
    if (!host) {
      var close = el('button', 'bayu-close', '×');
      close.type = 'button'; close.setAttribute('aria-label', 'Sembunyikan Bayu');
      close.addEventListener('click', function () {
        root.style.display = 'none';
        try { sessionStorage.setItem('bayuHidden', '1'); } catch (e) {}
      });
      root.appendChild(close);
      document.body.appendChild(root);
    } else { host.appendChild(root); }
    return { root: root, canvas: canvas, bubble: bubble };
  }

  /* ---------- Main ---------- */
  function start() {
    try { if (sessionStorage.getItem('bayuHidden') === '1' && !document.querySelector('[data-bayu]')) return; } catch (e) {}
    if (!hasWebGL()) return;
    var ui = buildDom();
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    Promise.all([import(C.threeUrl), fetchModel()]).then(function (res) {
      var T = res[0], model = parseGLB(res[1]);

      var renderer = new T.WebGLRenderer({ canvas: ui.canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      var scene = new T.Scene();
      var camera = new T.PerspectiveCamera(26, 1, 0.1, 50);

      // cahaya
      scene.add(new T.HemisphereLight(0xffffff, 0x8ea6d8, 1.6));
      var key = new T.DirectionalLight(0xffffff, 2.6); key.position.set(2.5, 3.5, 4); scene.add(key);
      var fill = new T.DirectionalLight(0xdfe8ff, 0.9); fill.position.set(-3, 1, 2); scene.add(fill);
      var rim = new T.DirectionalLight(0x9ec1ff, 1.3); rim.position.set(-2, 2.5, -4); scene.add(rim);

      // mesh
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(model.pos, 3));
      if (model.idx) geo.setIndex(new T.BufferAttribute(model.idx, 1));
      geo.setAttribute('color', new T.BufferAttribute(paint(T, model.pos), 3));
      geo.computeVertexNormals();
      geo.computeBoundingBox();
      var mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0 }));

      // titik putar = tengah badan (bukan lengan yang menjulur ke depan)
      var sx = 0, sz = 0, cnt = 0, p = model.pos;
      for (var i = 0; i < p.length; i += 3) {
        if (p[i + 1] > -0.6 && p[i + 1] < 0.4 && p[i + 2] < 0.3) { sx += p[i]; sz += p[i + 2]; cnt++; }
      }
      var bb = geo.boundingBox, cy = (bb.min.y + bb.max.y) / 2, height = bb.max.y - bb.min.y;
      mesh.position.set(-sx / cnt, -cy, -sz / cnt);
      var pivot = new T.Group(); pivot.add(mesh); scene.add(pivot);
      pivot.updateMatrixWorld(true);

      // emblem by.U di dada (kiri pemakai = kanan layar), ditempel lewat raycast
      drawEmblem(function (cv) {
        var tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
        var ray = new T.Raycaster(new T.Vector3(0.115 - sx / cnt, 0.285 - cy, 3), new T.Vector3(0, 0, -1));
        var hit = ray.intersectObject(mesh, false)[0];
        if (!hit) return;
        var nrm = hit.face.normal.clone().normalize();
        var pt = mesh.worldToLocal(hit.point.clone());
        var decal = new T.Mesh(
          new T.CircleGeometry(0.058, 40),
          new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, metalness: 0,
            polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
        );
        decal.position.copy(pt).addScaledVector(nrm, 0.006);
        var m = new T.Matrix4().lookAt(nrm, new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0));
        decal.quaternion.setFromRotationMatrix(m);
        mesh.add(decal);
      });

      // ukuran + kamera
      var dist = (height * 1.12 / 2) / Math.tan(T.MathUtils.degToRad(camera.fov / 2));
      camera.position.set(0, 0.04, dist); camera.lookAt(0, 0, 0);
      function resize() {
        var w = ui.root.clientWidth || 190, h = ui.root.clientHeight || 270;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // kalau wadah sangat lebar/pendek, jauhkan kamera agar badan tetap utuh
        var d = dist * Math.max(1, (1.0 / camera.aspect) * 0.55);
        camera.position.z = Math.max(dist, d > dist ? d : dist);
        camera.updateProjectionMatrix();
      }
      resize();
      if (window.ResizeObserver) new ResizeObserver(resize).observe(ui.root);
      else window.addEventListener('resize', resize);

      // interaksi: geser = putar, tap = bounce + ganti ucapan
      var yaw = C.baseYaw, vel = 0, dragging = false, moved = 0, downT = 0, lastX = 0, bounce = 0;
      ui.canvas.addEventListener('pointerdown', function (e) {
        dragging = true; moved = 0; downT = performance.now(); lastX = e.clientX; vel = 0;
        ui.root.classList.add('is-drag');
        try { ui.canvas.setPointerCapture(e.pointerId); } catch (er) {}
      });
      ui.canvas.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
        yaw += dx * 0.012; vel = dx * 0.012;
      });
      function up() {
        if (!dragging) return;
        dragging = false; ui.root.classList.remove('is-drag');
        if (moved < 6 && performance.now() - downT < 450) { bounce = 1; say(null); }
      }
      ui.canvas.addEventListener('pointerup', up);
      ui.canvas.addEventListener('pointercancel', function () { dragging = false; ui.root.classList.remove('is-drag'); });
      ui.canvas.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bounce = 1; say(null); }
      });

      // balon ucapan
      var idx = -1, hideT = 0;
      function startHide() { clearTimeout(hideT); hideT = setTimeout(function () { ui.bubble.classList.remove('is-on'); }, 7000); }
      function say(i) {
        idx = (i === null) ? (idx + 1) % C.messages.length : i;
        var msg = C.messages[idx];
        ui.bubble.textContent = '';
        ui.bubble.appendChild(el('p', '', msg.text));
        if (msg.wa) {
          var a = el('a', 'bayu-cta', 'Chat via WhatsApp');
          a.href = 'https://wa.me/' + C.waNumber + '?text=' + encodeURIComponent(C.waText);
          a.target = '_blank'; a.rel = 'noopener';
          ui.bubble.appendChild(a);
        }
        ui.bubble.classList.add('is-on');
        startHide();
      }
      ui.bubble.addEventListener('mouseenter', function () { clearTimeout(hideT); });
      ui.bubble.addEventListener('mouseleave', startHide);

      // loop (berhenti saat tab tersembunyi / Bayu di luar layar)
      var visible = true, raf = 0, last = performance.now();
      function frame(now) {
        raf = 0;
        if (!visible || document.hidden) return;
        var dt = Math.min((now - last) / 1000, 0.05); last = now;
        if (!dragging) {
          yaw += vel; vel *= 0.92;
          var sway = reduce ? 0 : Math.sin(now / 1000 * 0.8) * 0.14;
          var d = (C.baseYaw + sway) - yaw;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          yaw += d * (1 - Math.exp(-dt * 2.0));
        }
        var t = now / 1000;
        var breathe = reduce ? 0 : Math.sin(t * 1.6) * 0.012;
        if (bounce > 0) bounce = Math.max(0, bounce - dt * 2.4);
        var jump = Math.sin((1 - bounce) * Math.PI) * (bounce > 0 ? 0.1 : 0);
        pivot.rotation.y = yaw;
        pivot.position.y = breathe + jump;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      }
      function kick() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }).observe(ui.root);
      }
      document.addEventListener('visibilitychange', kick);

      ui.root.classList.add('is-ready');
      kick();
      setTimeout(function () { say(0); }, 1500);
    }).catch(function (err) {
      if (ui.root.parentNode) ui.root.parentNode.removeChild(ui.root);
      if (window.console) console.warn('[Bayu] gagal dimuat:', err && err.message ? err.message : err);
    });
  }

  function boot() {
    // tunggu halaman selesai dimuat supaya tidak memperlambat tampilan awal
    var run = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(start); };
    var go = function () {
      var host = document.querySelector('[data-bayu]');
      if (host && window.IntersectionObserver) { // lazy: unduh model saat area maskot hampir terlihat
        var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { rootMargin: '400px' });
        io.observe(host);
      } else run();
    };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }
  boot();
})();
