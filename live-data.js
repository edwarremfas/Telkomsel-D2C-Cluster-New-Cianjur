/* Ambil promo & harga dari Supabase; kalau gagal/kosong, pakai produk.js & promo-event.js bawaan. */
(function () {
  var c = window.SB || {}, rest = ["script.js", "motion.js", "chat.js", "photobox.js"];
  /* Semua file diunduh bersamaan (async=false menjaga urutan jalan: script.js dulu). */
  function load() {
    rest.forEach(function (f) {
      var s = document.createElement("script"); s.src = f; s.async = false;
      document.body.appendChild(s);
    });
  }
  if (!c.url || !c.key) return load();
  var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 1500);
  fetch(c.url + "/rest/v1/site_data?select=key,value", {
    headers: { apikey: c.key, Authorization: "Bearer " + c.key }, signal: ctl.signal
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
    rows.forEach(function (r) {
      if (r.key === "promo_event" && Array.isArray(r.value) && r.value.length) window.PROMO_EVENT = r.value;
      if (r.key === "produk" && r.value && typeof r.value === "object") window.PRODUK = r.value;
    });
  }).catch(function () {}).finally(function () { clearTimeout(t); load(); });
})();
