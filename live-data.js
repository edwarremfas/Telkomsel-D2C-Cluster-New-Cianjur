/* Ambil promo & harga dari Supabase; kalau gagal/kosong, pakai produk.js & promo-event.js bawaan. */
(function () {
  var c = window.SB || {}, rest = ["script.js", "motion.js", "chat.js", "photobox.js"];
  function load(i) {
    if (i >= rest.length) return;
    var s = document.createElement("script"); s.src = rest[i];
    s.onload = s.onerror = function () { load(i + 1); };
    document.body.appendChild(s);
  }
  if (!c.url || !c.key) return load(0);
  var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 1500);
  fetch(c.url + "/rest/v1/site_data?select=key,value", {
    headers: { apikey: c.key, Authorization: "Bearer " + c.key }, signal: ctl.signal
  }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
    rows.forEach(function (r) {
      if (r.key === "promo_event" && Array.isArray(r.value) && r.value.length) window.PROMO_EVENT = r.value;
      if (r.key === "produk" && r.value && typeof r.value === "object") window.PRODUK = r.value;
    });
  }).catch(function () {}).finally(function () { clearTimeout(t); load(0); });
})();
