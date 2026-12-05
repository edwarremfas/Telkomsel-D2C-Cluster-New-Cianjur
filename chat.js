/* ============================================================
   CHAT TIM — klik logo D2C (kiri atas) → panel dari kiri
   berisi 10 avatar; klik salah satu → buka WhatsApp orangnya.
   Ubah/tambah kontak di daftar TIM (nomor format 62xxxxxxxxxx).
   ============================================================ */
(function () {
  const TIM = [
    { nama: "Uwie",    wa: "6285322225556", foto: "assets/team/uwie.webp" },
    { nama: "Edwar",   wa: "6282116082863", foto: "assets/team/edwar.webp" },
    { nama: "Indri",   wa: "6285129983100", foto: "assets/team/indri.webp" },
    { nama: "Rowanti", wa: "6285287532932", foto: "assets/team/rowanti.webp" },
    { nama: "Kia",     wa: "6282130683683", foto: "assets/team/kia.webp" },
    { nama: "Gilang",  wa: "6285134894233", foto: "assets/team/gilang.webp" },
    { nama: "Daffa",   wa: "6285221077790", foto: "assets/team/daffa.webp" },
    { nama: "Arief",   wa: "6285137264669", foto: "assets/team/arief.webp" },
    { nama: "Regina",  wa: "6285129979751", foto: "assets/team/regina.webp" },
    { nama: "Dila",    wa: "6285168112909", foto: "assets/team/dila.webp" }
  ];
  const pesan = (n) => `Halo kak ${n}, saya mau tanya produk Telkomsel.`;
  const wa = (t) => `https://wa.me/${t.wa}?text=${encodeURIComponent(pesan(t.nama))}`;

  const opener = document.getElementById("chatOpen");
  if (!opener) return;

  const wrap = document.createElement("div");
  wrap.className = "cd-wrap";
  wrap.innerHTML = `
    <div class="cd-back" data-close></div>
    <aside class="cd" id="chatDrawer" role="dialog" aria-modal="true" aria-labelledby="cdTitle" tabindex="-1">
      <div class="cd-head">
        <div><h2 id="cdTitle">Ngobrol dengan tim kami</h2><p>Pilih salah satu, langsung terhubung ke WhatsApp.</p></div>
        <button type="button" class="cd-x" data-close aria-label="Tutup">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </div>
      <ul class="cd-list">
        ${TIM.map((t) => `
        <li><a href="${wa(t)}" target="_blank" rel="noopener noreferrer">
          <img src="${t.foto}" alt="" width="56" height="56" loading="lazy" decoding="async">
          <span class="cd-name">Ngobrol dengan ${t.nama}<small>Chat via WhatsApp</small></span>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </a></li>`).join("")}
      </ul>
    </aside>`;
  document.body.appendChild(wrap);
  const drawer = wrap.querySelector(".cd");

  function buka() {
    wrap.classList.add("open");
    opener.setAttribute("aria-expanded", "true");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => drawer.focus(), 30);
  }
  function tutup() {
    wrap.classList.remove("open");
    opener.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    opener.focus();
  }
  opener.addEventListener("click", () => (wrap.classList.contains("open") ? tutup() : buka()));
  wrap.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) tutup(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && wrap.classList.contains("open")) tutup(); });
})();
