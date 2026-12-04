/* Gerak ringan: reveal saat scroll, bayangan navbar, jeda animasi hero saat tak terlihat. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (!("IntersectionObserver" in window)) return;

  var hero = document.querySelector(".hero");
  if (hero) new IntersectionObserver(function (e) {
    hero.classList.toggle("off", !e[0].isIntersecting);
  }).observe(hero);

  var ev = document.querySelector(".event-visual");
  if (ev) new IntersectionObserver(function (e) {
    ev.classList.toggle("off", !e[0].isIntersecting);
  }).observe(ev);

  if (reduce) return;
  var groups = ["#products .card", "#services li", "#artists .artist", "#events .promo", ".team figure", ".form"];
  var els = [];
  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.classList.add("rv");
      el.style.setProperty("--i", i % 5);
      els.push(el);
    });
  });
  document.documentElement.classList.add("js-motion");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        var t = en.target; t.classList.add("in"); io.unobserve(t);
        setTimeout(function () { t.classList.remove("rv", "in"); t.style.removeProperty("--i"); }, 1000);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();
