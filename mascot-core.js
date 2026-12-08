/* ==========================================================================
   mascot-core.js — Mesin render maskot 3D (dipakai Bayu DAN Simpa)
   --------------------------------------------------------------------------
   Pakai:
     <div data-mascot="simpa" style="height:340px"></div>   (atau "bayu")
     <script type="module" src="mascot-mount.js"></script>

   Atau dari JavaScript:
     import { mountMascot } from './mascot-core.js';
     mountMascot(document.querySelector('#x'), 'simpa');

   Satu mesin = satu "cahaya studio": renderer, lampu, kamera, material,
   pemutaran 360°, ketuk-untuk-melompat dan balon ucapan semuanya sama.
   Yang berbeda per maskot ada di mascot-presets.js.

   Opsi global (opsional), tulis sebelum memuat modul:
     window.MASCOT_CONFIG = { waNumber: '62812…', threeUrl: '…' };
   ========================================================================== */
import { SHARED, PRESETS } from './mascot-presets.js';

const CFG = Object.assign({}, SHARED, window.MASCOT_CONFIG || {});

/* ---------- CSS (disuntik sekali) ---------- */
const CSS = [
  '.mascot{position:relative;width:100%;height:100%;min-height:320px;z-index:1;opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .5s ease}',
  '.mascot.is-ready{opacity:1;transform:none}',
  '.mascot canvas{position:absolute;left:0;right:0;bottom:0;width:100%;height:calc(100% - var(--bubble-space,120px));pointer-events:auto;cursor:grab;touch-action:pan-y;outline:none}',
  '.mascot.is-drag canvas{cursor:grabbing}',
  '.mascot-shadow{position:absolute;left:50%;bottom:4px;width:72%;height:18px;transform:translateX(-50%);background:radial-gradient(ellipse at center,rgba(23,35,55,.3),rgba(23,35,55,0) 70%);pointer-events:none}',
  '.mascot-bubble{position:absolute;left:0;right:0;margin:0 auto;top:0;width:min(240px,92%);box-sizing:border-box;padding:10px 12px;background:#fff;color:#172337;border-radius:14px;box-shadow:0 8px 24px rgba(23,35,55,.18);font:600 13px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;pointer-events:auto;opacity:0;transform:translateY(6px) scale(.96);transform-origin:center bottom;transition:opacity .25s ease,transform .25s ease;visibility:hidden}',
  '.mascot-bubble:after{content:"";position:absolute;left:50%;bottom:-7px;width:14px;height:14px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:0 0 3px 0}',
  '.mascot-bubble.is-on{opacity:1;transform:none;visibility:visible}',
  '.mascot-bubble p{margin:0}',
  '.mascot-cta{display:inline-block;margin-top:8px;padding:6px 12px;background:#d0111a;color:#fff!important;border-radius:999px;font-weight:700;font-size:12px;text-decoration:none}',
  '.mascot-cta:hover{background:#a90012}',
  '@media print{.mascot{display:none!important}}'
].join('\n');

/* ---------- Util ---------- */
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };

let threeP;
const loadThree = () => (threeP = threeP || import(CFG.threeUrl).catch((e) => { threeP = null; throw e; }));

/* ---------- Baca GLB (mesh tanpa material: POSITION + indices) ---------- */
const modelCache = {};
function fetchModel(urls) {
  const key = urls.join('|');
  if (modelCache[key]) return modelCache[key];
  const list = urls.slice();
  const next = () => {
    if (!list.length) return Promise.reject(new Error('file .glb tidak ditemukan: ' + key));
    return fetch(list.shift()).then((r) => {
      if (!r.ok) return next();
      return r.arrayBuffer().then((b) => {
        // pastikan benar-benar glTF ("glTF"), bukan halaman 404 berstatus 200
        if (b.byteLength > 20 && new DataView(b).getUint32(0, true) === 0x46546c67) return parseGLB(b);
        return next();
      });
    }).catch(next);
  };
  return (modelCache[key] = next().catch((e) => { delete modelCache[key]; throw e; }));
}

function parseGLB(buf) {
  const dv = new DataView(buf); let off = 12, json = null, bin = null;
  while (off + 8 <= buf.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true), chunk = buf.slice(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(chunk)); else if (type === 0x004e4942) bin = chunk;
    off += 8 + len;
  }
  if (!json || !bin) throw new Error('GLB tidak valid');
  const prim = json.meshes[0].primitives[0];
  const read = (ai) => {
    const acc = json.accessors[ai], bv = json.bufferViews[acc.bufferView];
    const comps = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type];
    const Arr = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[acc.componentType];
    const start = (bv.byteOffset || 0) + (acc.byteOffset || 0), size = comps * Arr.BYTES_PER_ELEMENT;
    if (bv.byteStride && bv.byteStride !== size) {   // data interleaved: salin per elemen
      const out = new Arr(acc.count * comps), src = new DataView(bin);
      for (let i = 0; i < acc.count; i++) for (let c = 0; c < comps; c++) {
        const o = start + i * bv.byteStride + c * Arr.BYTES_PER_ELEMENT;
        out[i * comps + c] = Arr === Float32Array ? src.getFloat32(o, true) : Arr === Uint32Array ? src.getUint32(o, true) : Arr === Uint16Array ? src.getUint16(o, true) : src.getUint8(o);
      }
      return out;
    }
    return new Arr(bin.slice(start, start + acc.count * size));
  };
  const pos = read(prim.attributes.POSITION);
  let idx = prim.indices !== undefined ? read(prim.indices) : null;
  if (idx && !(idx instanceof Uint32Array)) idx = Uint32Array.from(idx);
  return { pos, idx };
}

/* ---------- Mount ---------- */
export function mountMascot(host, id, opts) {
  const P = PRESETS[id];
  if (!host || !P) return null;
  if (host.__mascot) return host.__mascot;
  if (!hasWebGL()) return null;
  const O = Object.assign({ waNumber: CFG.waNumber }, opts || {});

  if (!document.getElementById('mascot-css')) { const s = el('style'); s.id = 'mascot-css'; s.textContent = CSS; document.head.appendChild(s); }

  const root = el('div', 'mascot'); root.setAttribute('data-mascot-root', id);
  const canvas = el('canvas'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', P.label); canvas.tabIndex = 0;
  const bubble = el('div', 'mascot-bubble'); bubble.setAttribute('aria-live', 'polite');
  root.append(el('div', 'mascot-shadow'), canvas, bubble);
  host.appendChild(root);

  const handle = { id, root, destroy() { dead = true; try { renderer && renderer.dispose(); } catch (e) {} root.remove(); delete host.__mascot; } };
  host.__mascot = handle;
  let dead = false, renderer;

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  Promise.all([loadThree(), fetchModel(P.model.concat(P.model.map((u) => u.replace(/^\//, ''))))]).then(([T, model]) => {
    if (dead) return;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CFG.maxPixelRatio));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(CFG.fov, 1, 0.1, 50);

    /* cahaya studio bersama */
    const L = CFG.lights;
    scene.add(new T.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
    ['key', 'fill', 'rim'].forEach((k) => { const d = new T.DirectionalLight(L[k][0], L[k][1]); d.position.set(...L[k][2]); scene.add(d); });

    /* mesh + warna (kopi array: model di-cache dan dipakai ulang) */
    const pos = model.pos;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    if (model.idx) geo.setIndex(new T.BufferAttribute(model.idx, 1));
    geo.setAttribute('color', new T.BufferAttribute(P.paint(T, pos, P.colors), 3));
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: CFG.material.roughness, metalness: CFG.material.metalness }));

    /* skala relatif + titik putar di badan; kaki selalu menapak garis dasar yang sama */
    const s = P.height || 1;
    let sx = 0, sz = 0, cnt = 0;
    for (let i = 0; i < pos.length; i += 3) if (P.pivot(pos[i], pos[i + 1], pos[i + 2])) { sx += pos[i]; sz += pos[i + 2]; cnt++; }
    sx /= cnt; sz /= cnt;
    const bb = geo.boundingBox;
    mesh.scale.setScalar(s);
    mesh.position.set(-sx * s, -CFG.refHeight / 2 - bb.min.y * s, -sz * s);
    const pivot = new T.Group(); pivot.add(mesh); scene.add(pivot);
    pivot.updateMatrixWorld(true);

    /* emblem di dada + hiasan lain (mis. mata): tiap decal ditempel ke permukaan mesh lewat raycast dari depan */
    const decals = (P.emblem ? [P.emblem] : []).concat(P.decals || []);
    decals.forEach((E) => E.draw((cv) => {
      if (dead) return;
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
      // decal bisa selesai digambar setelah animasi mulai (mis. memuat gambar logo): ukur dalam pose netral
      const ry = pivot.rotation.y, py = pivot.position.y;
      pivot.rotation.y = 0; pivot.position.y = 0; pivot.updateMatrixWorld(true);
      const ray = new T.Raycaster(new T.Vector3(E.at[0] * s + mesh.position.x, E.at[1] * s + mesh.position.y, 3), new T.Vector3(0, 0, -1));
      const hit = ray.intersectObject(mesh, false)[0];
      const pt = hit && mesh.worldToLocal(hit.point.clone());
      pivot.rotation.y = ry; pivot.position.y = py; pivot.updateMatrixWorld(true);
      if (!hit) return;
      const nrm = hit.face.normal.clone().normalize();
      const mat = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: E.roughness == null ? 0.55 : E.roughness, metalness: 0, polygonOffset: true, polygonOffsetFactor: E.offset || -3, polygonOffsetUnits: E.offset || -3 });
      const gm = E.shape === 'circle' ? new T.CircleGeometry(E.size, 40) : new T.PlaneGeometry(E.size, E.size * (E.aspect || 1));
      const decal = new T.Mesh(gm, mat);
      decal.position.copy(pt).addScaledVector(nrm, E.lift == null ? 0.006 : E.lift);
      decal.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(nrm, new T.Vector3(0, 0, 0), new T.Vector3(0, 1, 0)));
      mesh.add(decal);
    }));

    /* kamera: dibingkai ke tinggi patokan, bukan ke tinggi maskot ini -> ukuran antar maskot konsisten */
    const dist = (CFG.refHeight * CFG.fit / 2) / Math.tan(T.MathUtils.degToRad(CFG.fov / 2));
    camera.position.set(0, CFG.cameraY, dist); camera.lookAt(0, 0, 0);
    const resize = () => {
      const w = canvas.clientWidth || root.clientWidth || 190, h = canvas.clientHeight || 270;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const d = dist * Math.max(1, (1.0 / camera.aspect) * 0.55);   // wadah lebar/pendek: jauhkan kamera agar badan utuh
      camera.position.z = Math.max(dist, d);
      camera.updateProjectionMatrix();
    };
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(root); else window.addEventListener('resize', resize);

    /* interaksi: geser = putar, ketuk = lompat + ucapan berikutnya */
    let yaw = P.baseYaw, vel = 0, dragging = false, moved = 0, downT = 0, lastX = 0, bounce = 0;
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; moved = 0; downT = performance.now(); lastX = e.clientX; vel = 0; root.classList.add('is-drag');
      try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); yaw += dx * 0.012; vel = dx * 0.012;
    });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false; root.classList.remove('is-drag');
      if (moved < 6 && performance.now() - downT < 450) { bounce = 1; say(null); }
    });
    canvas.addEventListener('pointercancel', () => { dragging = false; root.classList.remove('is-drag'); });
    canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bounce = 1; say(null); } });

    /* balon ucapan */
    let mi = -1, hideT = 0;
    const startHide = () => { clearTimeout(hideT); hideT = setTimeout(() => bubble.classList.remove('is-on'), 7000); };
    function say(i) {
      mi = i === null ? (mi + 1) % P.messages.length : i;
      const m = P.messages[mi];
      bubble.textContent = ''; bubble.appendChild(el('p', '', m.text));
      if (m.wa) {
        const a = el('a', 'mascot-cta', 'Chat via WhatsApp');
        a.href = 'https://wa.me/' + O.waNumber + '?text=' + encodeURIComponent(m.waText || ''); a.target = '_blank'; a.rel = 'noopener';
        bubble.appendChild(a);
      }
      bubble.classList.add('is-on'); startHide();
    }
    bubble.addEventListener('mouseenter', () => clearTimeout(hideT));
    bubble.addEventListener('mouseleave', startHide);

    /* loop: berhenti saat tab tersembunyi / maskot di luar layar */
    let visible = true, raf = 0, last = performance.now();
    function frame(now) {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (!dragging) {
        yaw += vel; vel *= 0.92;
        const sway = reduce ? 0 : Math.sin(now / 1000 * 0.8) * 0.14;
        let d = (P.baseYaw + sway) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
        yaw += d * (1 - Math.exp(-dt * 2.0));
      }
      const t = now / 1000;
      const breathe = reduce ? 0 : Math.sin(t * 1.6) * 0.012;
      if (bounce > 0) bounce = Math.max(0, bounce - dt * 2.4);
      const jump = Math.sin((1 - bounce) * Math.PI) * (bounce > 0 ? 0.1 : 0);
      pivot.rotation.y = yaw; pivot.position.y = breathe + jump;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && visible && !document.hidden && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    if (window.IntersectionObserver) new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(root);
    document.addEventListener('visibilitychange', kick);

    root.classList.add('is-ready');
    handle.ready = true; handle.say = say; handle.mesh = mesh;
    host.dispatchEvent(new CustomEvent('mascot:ready', { detail: { id } }));
    kick();
    setTimeout(() => { if (!dead) say(0); }, 1500);
  }).catch((err) => {
    root.remove(); delete host.__mascot;
    if (window.console) console.warn('[Maskot ' + id + '] gagal dimuat:', err && err.message ? err.message : err);
  });

  return handle;
}
