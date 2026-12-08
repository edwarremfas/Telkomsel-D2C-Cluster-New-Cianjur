/* mascot-mount.js — pasang otomatis semua <div data-mascot="bayu|simpa">.
   Dimuat malas: model baru diunduh saat area maskot hampir terlihat dan halaman sudah selesai dimuat. */
import { mountMascot } from './mascot-core.js';

function arm(host) {
  const id = host.getAttribute('data-mascot');
  const go = () => mountMascot(host, id);
  const run = () => (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(go);
  if (!('IntersectionObserver' in window)) return run();
  const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { rootMargin: '400px' });
  io.observe(host);   // host tersembunyi (tab Simpa belum dibuka) = belum diunduh
}

function boot() { document.querySelectorAll('[data-mascot]').forEach(arm); }
if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
