// Maskot 3D SIMPA (Simpati Telkomsel) — dipasang di [data-simpa], dimuat malas, tanpa build step.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const MODEL_URL = '/models/simpa.glb';
const host = document.querySelector('[data-simpa]');
let modelPromise; // model hanya diunduh sekali
const loadModel = () => (modelPromise ||= new Promise((ok, no) => new GLTFLoader().load(MODEL_URL, ok, undefined, no)));

if (host) {
  document.getElementById('simpa-mascot')?.remove();
  if (!('IntersectionObserver' in window)) init();
  else {
    const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); init(); } }, { rootMargin: '400px' });
    io.observe(host);
  }
}

function init() {
  // perangkat ringan (HP/RAM kecil): resolusi dan antialias diturunkan
  const low = (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
              (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
              matchMedia('(pointer: coarse)').matches;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Simpa, maskot 3D Simpati Telkomsel. Geser untuk memutar.');
  host.appendChild(canvas);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !low, powerPreference: 'low-power' }); }
  catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0.05, 4.2);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9dde6, 1.0));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(2.2, 3, 4);
  const fill = new THREE.DirectionalLight(0xdbe6ff, 0.55); fill.position.set(-3, 1, 3);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(-1.5, 2, -4);
  scene.add(key, fill, rim);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BASE = 0.35;
  let yaw = BASE, vel = 0, dragging = false, lastX = 0, hover = false, enter = reduce ? 1 : 0, sc = 0.92;
  let visible = true, raf = 0, last = performance.now();

  loadModel().then((gltf) => {
    const model = gltf.scene.clone(true);
    model.traverse((o) => {
      if (!o.isMesh) return;
      let g = o.geometry;
      // Model hanya berisi posisi vertex: gabungkan vertex -> normal halus, lalu warnai per bagian tubuh.
      if (!g.attributes.normal) { g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); o.geometry = g; }
      if (!g.attributes.color && !o.material?.map) {
        paintByHeight(g);
        o.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0 });
      }
    });
    pivot.add(model);
    host.classList.add('is-ready');
    kick();
  }).catch(() => canvas.remove());

  // Pewarnaan sementara berdasarkan tinggi (Y), identitas Simpa:
  // hijab merah, jaket merah, rok hitam, sneakers merah-putih.
  function paintByHeight(g) {
    const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3);
    const RED = new THREE.Color('#ED0226'), BLACK = new THREE.Color('#1b1b1f'), WHITE = new THREE.Color('#ffffff');
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const y = p.getY(i);
      if (y > 0.58) col.copy(RED);                 // hijab
      else if (y > -0.02) col.copy(RED);           // jaket
      else if (y > -0.76) col.copy(BLACK);         // rok panjang
      else col.copy(y < -0.86 ? WHITE : RED);      // sneakers: sol putih, badan merah
      c[i*3] = col.r; c[i*3+1] = col.g; c[i*3+2] = col.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    kick();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  // putar 360° dengan geser (mouse/sentuh); scroll vertikal di HP tetap jalan (touch-action: pan-y)
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); host.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', (e) => { if (!dragging) return; vel = (e.clientX - lastX) * 0.012; yaw += vel; lastX = e.clientX; });
  const up = () => { dragging = false; host.classList.remove('is-drag'); };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerenter', () => { hover = true; });
  canvas.addEventListener('pointerleave', () => { hover = false; });

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!dragging) {
      yaw += vel; vel *= 0.92;
      const d0 = (BASE + (reduce ? 0 : Math.sin(now / 1000 * 0.8) * 0.14)) - yaw;
      yaw += Math.atan2(Math.sin(d0), Math.cos(d0)) * (1 - Math.exp(-dt * 2));
    }
    enter += (1 - enter) * (1 - Math.exp(-dt * 3.5));
    sc += ((0.92 + 0.08 * enter) * (hover ? 1.035 : 1) - sc) * 0.15;
    pivot.rotation.y = yaw;
    pivot.position.y = reduce ? 0 : Math.sin(now / 1000 * 1.6) * 0.03;
    pivot.scale.setScalar(sc);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible && !document.hidden && pivot.children.length) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; kick(); }).observe(host); // berhenti saat di luar layar / tab disembunyikan
  document.addEventListener('visibilitychange', kick);
}
