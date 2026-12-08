/* ==========================================================================
   mascot-presets.js — DATA tiap maskot (tidak ada logika render di sini)
   --------------------------------------------------------------------------
   Menambah / mengubah maskot cukup lewat file ini:
     • model      : lokasi .glb (hanya bentuk/mesh, tanpa warna)
     • height     : tinggi relatif terhadap maskot lain (1 = patokan)
     • paint      : fungsi pewarnaan per titik mesh (zona tinggi/depan/belakang)
     • pivot      : titik putar (bagian badan yang dipakai sebagai sumbu)
     • emblem     : logo di dada (opsional)
     • messages   : kalimat di balon ucapan

   Pencahayaan, kamera, material dan interaksi SAMA untuk semua maskot dan
   ada di SHARED di bawah, jadi Bayu dan Simpa selalu tampil dengan "cahaya
   studio" yang sama. Ubah SHARED = kedua maskot ikut berubah.

   Koordinat ruang model (kedua .glb dinormalisasi tinggi -0.95 … +0.95):
     y = tinggi badan, z = depan(+)/belakang(-), x = kiri-kanan layar.
   ========================================================================== */

export const SHARED = {
  threeUrl: 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js',
  waNumber: '6285322225556',
  refHeight: 1.9,          // tinggi patokan (tinggi mesh Bayu & Simpa di file) — kamera dibingkai ke tinggi ini
  fov: 26,
  fit: 1.12,               // ruang kosong di sekitar badan (1.12 = 6% atas & bawah)
  cameraY: 0.04,
  maxPixelRatio: 2,
  material: { roughness: 0.72, metalness: 0 },
  lights: {                // [warna, intensitas, posisi]
    hemi: [0xffffff, 0x8ea6d8, 1.6],
    key:  [0xffffff, 2.6, [2.5, 3.5, 4]],
    fill: [0xdfe8ff, 0.9, [-3, 1, 2]],
    rim:  [0x9ec1ff, 1.3, [-2, 2.5, -4]]
  }
};

/* Mata (decal): putih mata + iris + pupil + kilau. Model aslinya tidak punya warna mata, jadi digambar di sini. */
function eyeDraw(iris, look) {
  return (done) => {
    const W = 128, H = 128, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), ox = (look || 0) * 10;
    g.beginPath(); g.ellipse(64, 64, 48, 54, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
    g.lineWidth = 5; g.strokeStyle = 'rgba(60,35,25,.55)'; g.stroke();
    g.beginPath(); g.arc(64 + ox, 68, 36, 0, Math.PI * 2); g.fillStyle = iris; g.fill();
    g.beginPath(); g.arc(64 + ox, 68, 19, 0, Math.PI * 2); g.fillStyle = '#120a08'; g.fill();
    g.beginPath(); g.arc(52 + ox, 54, 10, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
    g.beginPath(); g.arc(76 + ox, 80, 5, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
    done(cv);
  };
}

function smooth(a, b, v) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/* Penggambar emblem: menerima callback done(canvas). */
function byuEmblem(done) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  g.beginPath(); g.arc(128, 128, 124, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  g.lineWidth = 8; g.strokeStyle = '#0d3fb8'; g.stroke();
  g.textBaseline = 'alphabetic';
  const F = '"Plus Jakarta Sans",system-ui,Arial,sans-serif';
  g.font = '800 70px ' + F; const wa = g.measureText('by.').width;
  g.font = '900 104px ' + F; const wb = g.measureText('U').width;
  const x0 = 128 - (wa + wb) / 2;
  g.font = '800 70px ' + F; g.fillStyle = '#1a60f0'; g.fillText('by.', x0, 156);
  g.font = '900 104px ' + F; g.fillStyle = '#172337'; g.fillText('U', x0 + wa, 156);
  done(cv);
}

/* Logo SIMPATI (aset situs) -> huruf putih saja: latar merah dibuat transparan agar menyatu dengan jaket. */
function simpatiEmblem(done) {
  const W = 600, H = 230;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const fallback = () => {
    g.clearRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 150px "Plus Jakarta Sans",system-ui,Arial,sans-serif'; g.fillText('SIMPATI', W / 2, H / 2 + 6); done(cv);
  };
  const im = new Image();
  im.onload = () => {
    try {
      g.drawImage(im, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const a = Math.min(1, Math.max(0, (p[i + 1] - 40) / 170));  // hijau tinggi = putih
        p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = Math.round(a * 255);
      }
      g.putImageData(d, 0, 0); done(cv);
    } catch (e) { fallback(); }
  };
  im.onerror = fallback;
  im.src = 'assets/logo/simpati.jpg';
}

export const PRESETS = {
  /* ------------------------------ BAYU · by.U ------------------------------ */
  bayu: {
    name: 'Bayu',
    label: 'Bayu, maskot 3D by.U Telkomsel. Geser untuk memutar.',
    model: ['/models/bayu.glb'],
    height: 1,
    baseYaw: 0.4,
    pivot: (x, y, z) => y > -0.6 && y < 0.4 && z < 0.3,       // badan tanpa lengan yang menjulur ke depan
    colors: { hoodie: 0x1a60f0, pants: 0x15171c, shoeUpper: 0x2468f2, sole: 0xf4f6fb, skin: 0xe8b08a, hair: 0x2a1b14 },
    paint(T, pos, COL) {
      const Z = { hemY: -0.10, shoeY: -0.77, soleY: -0.885, chinY: 0.495, browY: 0.745, hairBackY: 0.585, faceZ: -0.215, handZ: 0.395 };
      const n = pos.length / 3, out = new Float32Array(n * 3), cs = {};
      Object.keys(COL).forEach((k) => { cs[k] = new T.Color(COL[k]); });
      const c = new T.Color();
      for (let i = 0; i < n; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        c.copy(cs.hoodie);
        c.lerp(cs.pants, 1 - smooth(Z.hemY - 0.012, Z.hemY + 0.012, y));
        c.lerp(cs.shoeUpper, 1 - smooth(Z.shoeY - 0.012, Z.shoeY + 0.012, y));
        c.lerp(cs.sole, 1 - smooth(Z.soleY - 0.012, Z.soleY + 0.012, y));
        const face = smooth(Z.chinY - 0.01, Z.chinY + 0.01, y) * (1 - smooth(Z.browY - 0.01, Z.browY + 0.01, y)) * smooth(Z.faceZ - 0.01, Z.faceZ + 0.01, z);
        const hair = smooth(Z.hairBackY - 0.01, Z.hairBackY + 0.01, y);   // rambut penuh dulu, lalu kulit menimpa: garis rambut tidak berbayang biru
        c.lerp(cs.hair, hair);
        c.lerp(cs.skin, face);
        const hand = smooth(Z.handZ - 0.01, Z.handZ + 0.01, z) * smooth(0.12, 0.16, y) * (1 - smooth(0.52, 0.56, y)) * (1 - smooth(-0.21, -0.19, x));
        c.lerp(cs.skin, hand);
        out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b;
      }
      return out;
    },
    emblem: { at: [0.115, 0.285], shape: 'circle', size: 0.058, draw: byuEmblem },
    decals: [
      { at: [-0.035, 0.655], shape: 'plane', size: 0.068, aspect: 1, lift: 0.004, offset: -4, draw: eyeDraw('#5a3a22', 0.3) },
      { at: [0.095, 0.655], shape: 'plane', size: 0.068, aspect: 1, lift: 0.004, offset: -4, draw: eyeDraw('#5a3a22', 0.3) }
    ],
    messages: [
      { text: 'Bayu dimari! Ada Bayu, kalian happy? 😄' },
      { text: 'Lagi cari kuota atau kartu perdana by.U? Tanya aja ke kami di WhatsApp.', wa: true, waText: 'Halo Bayu, saya mau tanya soal produk by.U / Telkomsel.' },
      { text: 'Butuh vendor event atau promo Telkomsel di Cianjur? Chat kami ya.', wa: true, waText: 'Halo Bayu, saya mau tanya soal produk by.U / Telkomsel.' },
      { text: 'Geser aku ke kiri atau kanan buat muter 360°!' }
    ]
  },

  /* ---------------------------- SIMPA · Simpati ---------------------------- */
  simpa: {
    name: 'Simpa',
    label: 'Simpa, maskot 3D Simpati Telkomsel. Geser untuk memutar.',
    model: ['/models/simpa.glb'],
    height: 0.95,                 // sedikit lebih pendek dari Bayu (1.0); ubah angka ini bila ingin selisih lain
    baseYaw: 0.35,
    pivot: (x, y, z) => y > -0.3 && y < 0.5 && Math.abs(x) < 0.3,  // badan + rok, tanpa lengan yang terentang
    colors: { red: 0xed0226, skirt: 0x17181d, skin: 0xe8b08a, sole: 0xf4f6fb, shoeUpper: 0xed0226 },
    paint(T, pos, COL) {
      const n = pos.length / 3, out = new Float32Array(n * 3), cs = {};
      Object.keys(COL).forEach((k) => { cs[k] = new T.Color(COL[k]); });
      const c = new T.Color();
      for (let i = 0; i < n; i++) {
        const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        c.copy(cs.red);                                                         // hijab + jaket
        c.lerp(cs.skirt, 1 - smooth(0.012, 0.03, y));                           // rok hitam panjang (batas tegas di bawah hem jaket)
        // betis: hanya titik yang dekat sumbu kaki (hem rok yang menggantung tidak ikut)
        const dA = Math.hypot(x - 0.30, z - 0.036), dB = Math.hypot(x + 0.05, z + 0.073);
        const leg = (1 - smooth(0.062, 0.082, Math.min(dA, dB))) * (1 - smooth(-0.64, -0.62, y)) * smooth(-0.79, -0.77, y);
        c.lerp(cs.skin, leg);
        // sneakers: badan merah, sol putih
        c.lerp(cs.shoeUpper, 1 - smooth(-0.782, -0.762, y));
        c.lerp(cs.sole, 1 - smooth(-0.912, -0.892, y));
        // wajah (oval di bukaan hijab, hanya sisi depan)
        const ex = (x - 0.025) / 0.088, ey = (y - 0.69) / 0.112;
        const face = (1 - smooth(0.88, 1.0, Math.sqrt(ex * ex + ey * ey))) * smooth(0.05, 0.07, z);
        c.lerp(cs.skin, face);
        // tangan kiri layar (terentang) dan tangan di pinggul
        const handL = (1 - smooth(-0.27, -0.25, x)) * smooth(0.435, 0.455, y);
        const handR = smooth(0.07, 0.085, x) * (1 - smooth(0.2, 0.215, x)) * smooth(0.115, 0.13, y) * (1 - smooth(0.2, 0.215, y)) * smooth(0.17, 0.2, z);
        c.lerp(cs.skin, Math.max(handL, handR));
        out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b;
      }
      return out;
    },
    emblem: { at: [0.15, 0.33], shape: 'plane', size: 0.15, aspect: 230 / 600, draw: simpatiEmblem },
    decals: [
      { at: [-0.012, 0.717], shape: 'plane', size: 0.046, aspect: 1, lift: 0.004, offset: -4, draw: eyeDraw('#4a2e1c', 0.1) },
      { at: [0.062, 0.717], shape: 'plane', size: 0.046, aspect: 1, lift: 0.004, offset: -4, draw: eyeDraw('#4a2e1c', 0.1) }
    ],
    messages: [
      { text: 'Halo, aku Simpa, aku emaknya Bayu 👋' },
      { text: 'Mau perdana Simpati atau paket data baru? Tanya aja ke kami di WhatsApp.', wa: true, waText: 'Halo Simpa, saya mau tanya soal produk Simpati / Telkomsel.' },
      { text: 'Butuh internet rumah atau promo Telkomsel di Cianjur? Chat kami ya.', wa: true, waText: 'Halo Simpa, saya mau tanya soal produk Simpati / Telkomsel.' },
      { text: 'Geser aku ke kiri atau kanan buat muter 360°!' }
    ]
  }
};
