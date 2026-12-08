/* Panggung maskot: tombol ganti Bayu/Simpa + animasi masuk saat section terlihat. */
(function () {
  var st = document.querySelector("[data-mascot-stage]"); if (!st) return;
  var ok = false;
  try { var c = document.createElement("canvas"); ok = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) {}
  if (!ok) { st.hidden = true; return; } // tanpa WebGL: panggung disembunyikan, situs tetap normal
  var tabs = st.querySelectorAll("[data-pick]"), views = st.querySelectorAll("[data-view]");
  function pick(n) {
    views.forEach(function (v) { v.hidden = v.getAttribute("data-view") !== n; });
    tabs.forEach(function (t) { t.setAttribute("aria-pressed", t.getAttribute("data-pick") === n ? "true" : "false"); });
  }
  tabs.forEach(function (t) { t.addEventListener("click", function () { pick(t.getAttribute("data-pick")); }); });
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  st.setAttribute("data-armed", "");
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { st.classList.add("in"); io.disconnect(); }
  }, { threshold: 0.2 });
  io.observe(st);
})();
