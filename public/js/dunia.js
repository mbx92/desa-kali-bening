'use strict';
// Dunia: tokoh pemain, jam dan musim, cuaca, dan kerangka area (tiap area dimuat sendiri).
{
const { K, $, PI, rnd, clamp, V, scene, hemi, sun, TM, GLOW, LAMP, p, mk, buang, part, S, JB, BARANG, TANAMAN, box, cyl, sph, cone } = G;

// ---- tokoh pemain
const pl = G.pl = new THREE.Group(); scene.add(pl);
const bawa = new THREE.Group();
G.dandan = function () {
  if (G.badan) { pl.remove(G.badan); buang(G.badan); }
  G.badan = G.rupa(G.gaya); pl.add(G.badan);
  try { localStorage.setItem('desa-gaya', JSON.stringify(G.gaya)); } catch (e) {}
};
G.dandan();
// ransel selalu dipakai; hasil panen yang dibawa terlihat menyembul dari atasnya
G.isiBawa = () => G.muat(bawa, G.badan, G.isiKeranjang(), G.kini && G.kini.id == 'ladang' && G.bermain ? 1 : 0);
G.lompat = () => { G.badan.userData.lompat = 1; };

// ===== JAM, MUSIM, CUACA =====
// Server yang memegang jam. Kalau tidak tersambung, jam berjalan sendiri di perangkat ini.
const J = G.jam = { hari: 0, lewat: 0, cuaca: 0, besok: 0, ms: 12 * 60000, jalan: false, tahu: false, server: false, kapan: performance.now() };
const lewatKini = () => J.lewat + (J.jalan ? performance.now() - J.kapan : 0);
G.musim = () => Math.floor(J.hari / K.HARI_MUSIM) % 4;
G.tanggal = () => J.hari % K.HARI_MUSIM + 1;
G.tahun = () => Math.floor(J.hari / (K.HARI_MUSIM * 4)) + 1;
G.pukul = () => K.JAM_BANGUN + clamp(lewatKini() / J.ms, 0, 1) * (K.JAM_AKHIR - K.JAM_BANGUN);
// Tempat ternak ditentukan jam desa, jadi sama di semua perangkat: siang cerah di padang rumput, malam atau hujan di kandang.
// Cuaca hanya berganti di pagi hari, saat ternak masih di kandang. Ternak ke-i berangkat sedikit setelah yang sebelumnya.
// Hasil: [tempat, k]. 'luar': berjalan di ladang, k 0 padang sampai 1 pintu kandang. 'dalam': berjalan di kandang, k 0 pintu sampai 1 bilik.
G.letakTernak = function (i) {
  const j = G.pukul(), T = K.TERNAK, sore = j >= T.masuk; if (J.cuaca) return ['kandang', 1];
  const w = j - (sore ? T.masuk : T.keluar) - i * T.jeda;
  if (sore) return w < 0 ? ['padang', 0] : w < T.luar ? ['luar', w / T.luar, 1] : w < T.luar + T.dalam ? ['dalam', (w - T.luar) / T.dalam, 1] : ['kandang', 1];
  return w < 0 ? ['kandang', 1] : w < T.dalam ? ['dalam', 1 - w / T.dalam, -1] : w < T.dalam + T.luar ? ['luar', 1 - (w - T.dalam) / T.luar, -1] : ['padang', 0];
};
// menaruh h.o di titik k (0 sampai 1) sepanjang jalur [[x, z], ...], menghadap arah jalannya (arah -1: jalur ditempuh terbalik)
G.diJalur = function (h, jalur, k, arah, d) {
  const u = jalur.slice(1).map(([x, z], i) => Math.hypot(x - jalur[i][0], z - jalur[i][1])); let s = clamp(k, 0, 1) * u.reduce((a, b) => a + b, 0), i = 0;
  while (i < u.length - 1 && s > u[i]) s -= u[i++];
  const [ax, az] = jalur[i], [bx, bz] = jalur[i + 1], t = u[i] ? s / u[i] : 0, o = h.o; o.position.set(ax + (bx - ax) * t, Math.abs(Math.sin(G.t * 9)) * .06 + Math.sin(h.lon * PI) * .5, az + (bz - az) * t);
  let a = Math.atan2((bx - ax) * arah, (bz - az) * arah) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += h.baru ? a : a * Math.min(1, d * 6);
};
G.terimaJam = function (m) {
  if (!m || !Number.isFinite(m.h)) return;
  Object.assign(J, { hari: m.h, lewat: G.num(m.l, 0, 1e9), cuaca: m.c ? 1 : 0, besok: m.b ? 1 : 0, ms: G.num(m.ms, 10000, 1e8, J.ms), jalan: !!m.jalan, kapan: performance.now(), tahu: true, server: true });
};
// jam mandiri: dipakai saat main tanpa sambungan ke server
const HUJAN = [.3, .2, .3, .25], cuacaUntuk = (h) => (Math.random() < HUJAN[Math.floor(h / K.HARI_MUSIM) % 4] ? 1 : 0);
G.jamMandiri = function () {
  // sambungan putus di tengah permainan: lanjutkan dari jam terakhir yang diketahui
  if (J.tahu) { if (J.server) { J.lewat = lewatKini(); J.kapan = performance.now(); J.server = false; J.jalan = G.bermain; } return; }
  const x = G.baca('desa-jam') || {};
  Object.assign(J, { hari: G.bul(x.hari, 0, 1e7, Math.max(0, S.hari)), lewat: G.num(x.lewat, 0, J.ms), cuaca: x.cuaca ? 1 : 0, besok: x.besok ? 1 : 0, jalan: G.bermain, kapan: performance.now(), tahu: true, server: false });
};
function hariMandiri() { J.hari++; J.lewat = 0; J.kapan = performance.now(); J.cuaca = J.besok; J.besok = cuacaUntuk(J.hari + 1); simpanJam(); }
const simpanJam = () => { if (!J.server && J.tahu) G.tulisL('desa-jam', { hari: J.hari, lewat: Math.round(lewatKini()), cuaca: J.cuaca, besok: J.besok }); };
setInterval(simpanJam, 5000);

// ---- pergantian hari: tanaman tumbuh, ternak menghasilkan, kotak kirim dibayar
let musimLama = -1;
function hariBaru() {
  const pertama = S.hari < 0, tidur = G.terlelap || G.baruMasuk; let hasil = 0, tungku = '';
  if (!pertama) {
    tungku = G.panenTungku();
    for (const a of S.petak) if (a[1] >= 0 && a[3] && a[2] < TANAMAN[a[1]].d) a[2]++;
    for (const a of S.ternak) { if (a[1]) { a[3] = 1; a[2] = Math.min(100, a[2] + 4); } else a[2] = Math.max(0, a[2] - 3); a[1] = 0; a[4] = 0; }
    for (const k of JB) { hasil += S.kirim[k] * BARANG[k].h; S.kirim[k] = 0; }
    S.koin = Math.min(999999, S.koin + hasil);
    S.tenaga = tidur ? K.TENAGA : Math.max(S.tenaga, K.TENAGA_BEGADANG);
    S.goyang = S.tebang = S.pungut = S.rendam = S.batuG = S.kerang = S.gali = 0; S.tambang = [0, 0, 0];
  }
  // hujan menyiram semua tanaman
  for (const a of S.petak) a[3] = a[1] >= 0 && J.cuaca == 1 ? 1 : 0;
  S.hari = J.hari; G.baruMasuk = false;
  const bangun = G.terlelap; if (bangun) G.bangun(true);
  G.ubah();
  if (hasil) G.bunyiKoin(); else if (!bangun) G.nyanyi(); if (bangun) setTimeout(() => G.bunyi('pagi', .35) || hasil || G.nyanyi(), hasil ? 500 : 0);
  const x = pertama ? `Selamat datang di Desa Kali Bening! Hari ini ${G.MUSIM[G.musim()]} hari ke-${G.tanggal()}.`
    : `${bangun || tidur ? 'Selamat pagi!' : 'Hoahm, sudah pagi! Aku ketiduran.'} ${G.MUSIM[G.musim()]} hari ke-${G.tanggal()}.${hasil ? ` Kotak kirim: +${hasil} koin.` : ''}${tungku}${J.cuaca ? ' Hari ini hujan.' : ''}${G.kabarFestival()}`;
  setTimeout(() => G.bermain && G.sapa(G.badan, x), bangun ? 900 : 300);
  G.catat('hari baru');
}
// ---- tidur: menunggu pagi. Kalau semua pemain tidur, server langsung mengganti hari.
G.terlelap = false;
G.tidur = function () {
  if (G.terlelap) return;
  G.terlelap = true; G.tutup(); G.tj = null; $('tidur').hidden = false; $('tidurInfo').textContent = G.teman.size ? 'Menunggu semua teman tidur atau pagi tiba.' : 'Selamat tidur…';
  if (!G.bunyi('tidur', .45)) G.tone(392, .5, 'sine', .12, 196); G.kirim(true); G.catat('tidur');
  if (!J.server) setTimeout(() => { if (G.terlelap) hariMandiri(); }, 1600);
};
G.bangun = function (pagi) { if (!G.terlelap) return; G.terlelap = false; $('tidur').hidden = true; G.kirim(true); if (!pagi) G.sapa(G.badan, 'Aku bangun lagi.'); };

// ---- langit, cahaya, hujan dan salju
const SIANG = { sky: new THREE.Color('#9BD9F0'), h: 1.75, s: 2.7, hc: new THREE.Color('#FFFFFF') }, MALAM = { sky: new THREE.Color('#1E2A5A'), h: 1.45, s: .5, hc: new THREE.Color('#8FA2FF') };
const GUA = new THREE.Color('#231B17'), MENDUNG = new THREE.Color('#A9BAC6'), KUNING = new THREE.Color('#FFD877'), BIRU = new THREE.Color('#7FB6C9'), halo = G.halo = new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
// cahaya lampu di tanah: terang di tengah, memudar ke pinggir (uv lingkaran berpusat di .5, .5)
halo.defines = { USE_UV: '' }; halo.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= 1.8 * pow( 1. - smoothstep( 0., .5, length( vUv - .5 ) ), 1.4 );'); };
G.mal = 0;
function tikWaktu(d) {
  if (!J.server && J.tahu) { J.jalan = G.bermain; if (!G.bermain) { J.lewat = lewatKini(); J.kapan = performance.now(); } else if (lewatKini() >= J.ms) hariMandiri(); }
  if (G.bermain && J.tahu) {
    if (S.hari !== J.hari) hariBaru();
    // musim berganti: area dibangun ulang dengan warna musim baru
    if (musimLama != G.musim()) { const ganti = musimLama >= 0; musimLama = G.musim(); if (ganti && G.kini) { G.pindah(G.kini.id, pl.position.x, pl.position.z, { ry: pl.rotation.y, pemilik: G.pemilik, cepat: true }); setTimeout(() => G.bermain && G.sapa(G.badan, `${G.MUSIM[musimLama]} tiba!`), 3200); } }
  }
  const j = G.pukul(), target = !G.bermain ? 0 : j < 6.6 ? 1 - (j - 6) / .6 * .7 - .3 : j < 17.5 ? 0 : j < 19.5 ? (j - 17.5) / 2 : 1, hujan = G.bermain && J.cuaca == 1 ? 1 : 0;
  G.mal += clamp(clamp(target, 0, 1) - G.mal, -d * .5, d * .5); const mal = G.mal;
  G.hujanK = (G.hujanK || 0) + clamp(hujan - (G.hujanK || 0), -d * .5, d * .5);
  scene.fog.color.lerpColors(SIANG.sky, MALAM.sky, mal).lerp(MENDUNG, G.hujanK * .6 * (1 - mal)); scene.background.copy(scene.fog.color);
  hemi.color.lerpColors(SIANG.hc, MALAM.hc, mal); hemi.intensity = SIANG.h + (MALAM.h - SIANG.h) * mal;
  sun.intensity = (SIANG.s + (MALAM.s - SIANG.s) * mal) * (1 - G.hujanK * .35);
  LAMP.emissiveIntensity = .05 + mal * .75; halo.opacity = mal * .3; GLOW.color.copy(BIRU).lerp(KUNING, mal);
  // di dalam tambang: gelap, tanpa langit dan tanpa hujan
  const dalam = !!G.kini && G.kini.def.dalam;
  if (dalam) { scene.background.copy(GUA); scene.fog.color.copy(GUA); hemi.intensity = 1.25; sun.intensity = .9; LAMP.emissiveIntensity = .8; halo.opacity = .3; }
  // di dalam rumah dan kandang: terang dan hangat, sedikit meredup saat malam
  if (dalam && G.kini.def.ruang) { hemi.color.set('#FFF3E0'); hemi.intensity = 1.75 - mal * .35; sun.intensity = 1.9 - mal * .9; halo.opacity = .12 + mal * .2; G.tikRuang(mal, G.hujanK); }
  G.tikLangit(mal, G.hujanK, dalam);
  if (hujan && !G.masak && !dalam) { const salju = G.musim() == 3, n = G.calm.matches ? 12 : 55; if (Math.random() < d * n) for (let i = 0; i < 2; i++) part(pl.position.x + rnd(-13, 13), 9, pl.position.z + rnd(-12, 5), salju ? rnd(-.4, .4) : 0, salju ? -2.2 : -15, 0, salju ? 4 : .62, salju ? '#FFFFFF' : '#BFE3F2', salju ? 1 : .55, 0); }
}
G.tikWaktu = tikWaktu;

// ===== AREA =====
// Tiap area punya tanah, benda, tabrakan, dan gerbang sendiri. Hanya area yang sedang dipijak yang tampil.
const AREA = G.AREA = {}, jadi = {};
G.kini = null; G.pemilik = null;   // pemilik: peer teman yang ladangnya sedang dikunjungi
function buatArea(id) {
  const def = AREA[id], A = { id, def, o: new THREE.Group(), CIR: [], BOX: [], ELI: [], TITI: [], IT: [], pintu: [], redup: [], tik: [], hw: def.hw, hd: def.hd, musim: G.musim() };
  A.blok = (x, z, r) => { const c = { x, z, r }; A.CIR.push(c); return c; };
  A.dinding = (x, z, w, d) => { const b = { x, z, w: w / 2, d: d / 2 }; A.BOX.push(b); return b; };
  // lantai yang bisa dipijak (jembatan, dermaga): pusat x,z, lebar w, panjang d, y = tinggi permukaan papan
  A.titi = (x, z, w, d, y) => { const b = { x, z, w: w / 2, d: d / 2, y }; A.TITI.push(b); return b; };
  // benda yang bisa disentuh. k: kunci, p: posisi, r: jarak, a(): nama aksi ('' = sedang tidak bisa), f(): yang terjadi
  A.sentuh = (o) => { o.r = o.r || 1.9; o.s = o.s || .9; A.IT.push(o); return o; };
  A.pasang = (m, x = 0, z = 0, ry = 0) => { if (Array.isArray(m)) m = mk(m); m.position.set(x, m.position.y, z); m.rotation.y = ry; A.o.add(m); return m; };
  // bangunan: mesh + tabrakan + memendek kalau menutupi tokoh
  A.gedung = (parts, x, z, w, d, jendela, kz) => { const g = new THREE.Group(); g.add(mk(parts)); if (jendela) G.kaca(g, jendela, 1.75, (kz == null ? d / 2 : kz) + .09); g.position.set(x, 0, z); A.o.add(g); A.dinding(x, z, w + .6, d + .6); A.redup.push({ o: g, x, z, hw: w / 2 + 1.6 }); return g; };
  // gerbang ke area lain. tutup: pesan kalau belum dibuka. sisi: 'u','s','b','t'
  A.gerbang = (o) => {
    const ry = o.sisi == 'b' || o.sisi == 't' ? PI / 2 : 0, gp = A.pasang(G.gapuraB(), o.x, o.z, ry); if (o.sisi == 's') A.redup.push({ o: gp, x: o.x, z: o.z, hw: 3 }); // gapura selatan memendek supaya tokoh terlihat
    if (o.nama) { const pp = mk(G.papanB()); pp.position.set(o.x + (ry ? 0 : 2.6), 0, o.z + (ry ? 2.6 : 0)); pp.rotation.y = 0; A.o.add(pp); }
    if (o.tutup) { A.pasang(G.penghalangB(), o.x, o.z, ry); ry ? A.dinding(o.x, o.z, .8, 3.6) : A.dinding(o.x, o.z, 3.6, .8); A.sentuh({ k: 'tutup-' + o.sisi, nm: 'gerbang tertutup', p: V(o.x, 1, o.z), r: 2.4, s: 1.4, a: () => 'Lihat', f() { G.sapa(G.badan, o.tutup); } }); }
    else { o.siap = true; o.f = o.f || (() => G.pindah(o.ke, o.tx, o.tz, { ry: o.ry })); A.pintu.push(o); }
  };
  def.bangun(A, G.musim()); return A;
}
let pindahT = 0;
// g.r: jarak yang memicu pintu (gerbang area 1.5). Pintu aktif lagi setelah pemain menjauh sejauh ini
const jauhPintu = (g) => (g.r ? g.r + .5 : 2.6);
// area yang punya pemilik: ladang, serta rumah dan kandang di dalamnya
G.milik = (id) => id == 'ladang' || !!AREA[id].ruang;
G.sedangPindah = () => pindahT > 0;
// pindah ke area lain. o.pemilik: ladang teman, o.cepat: tanpa layar gelap
G.pindah = function (id, x, z, o = {}) {
  const jalan = () => {
    if (G.kini) { scene.remove(G.kini.o); if (G.kini.def.keluar) G.kini.def.keluar(G.kini); if (G.kini.usang) buang(G.kini.o); }
    G.pemilik = G.milik(id) ? o.pemilik || null : null;
    let A = jadi[id]; if (!A || A.musim !== G.musim()) { if (A) buang(A.o); A = jadi[id] = buatArea(id); }
    G.kini = A; scene.add(A.o);
    pl.position.set(x, 0, z); pl.rotation.y = o.ry == null ? PI : o.ry; G.tj = G.hold = null;
    for (const g of A.pintu) g.siap = Math.hypot(g.x - x, g.z - z) > jauhPintu(g);
    if (A.def.masuk) A.def.masuk(A);
    G.isiBawa(); G.segarLadang(); G.segarHUD(); G.kamera(0, true); G.kirim(true);
  };
  if (o.cepat || !G.bermain) return jalan();
  if (pindahT > 0) return;
  pindahT = .5; $('pudar').classList.add('gelap'); (G.bunyi('pindah', .35) || G.tone(440, .25, 'triangle', .1, 660));
  setTimeout(() => { jalan(); $('pudar').classList.remove('gelap'); if (o.pesan) setTimeout(() => G.sapa(G.badan, o.pesan), 400); }, 260);
};
// nama area untuk disiarkan: teman hanya terlihat kalau namanya sama
G.areaKu = () => (!G.kini ? '' : G.kini.id == 'ladang' ? 'L:' + (G.pemilik || G.aku()) : G.kini.def.kunci ? G.kini.def.kunci() : G.kini.id);
G.diLadangku = () => !!G.kini && G.kini.id == 'ladang' && !G.pemilik;
G.namaArea = (a) => (typeof a != 'string' ? '' : a.startsWith('L:') ? 'Ladang' : AREA[a.split(':')[0]] ? AREA[a.split(':')[0]].nama : '');

// ---- tabrakan dan batas area
G.dorong = function (o, r) {
  const A = G.kini; if (!A) return;
  for (const c of A.CIR) { const x = o.x - c.x, z = o.z - c.z, d = Math.hypot(x, z) || .01, m = c.r + r; if (d < m) { o.x = c.x + x / d * m; o.z = c.z + z / d * m; } }
  for (const b of A.BOX) { const x = o.x - b.x, z = o.z - b.z, px = b.w + r - Math.abs(x), pz = b.d + r - Math.abs(z); if (px > 0 && pz > 0) { if (px < pz) o.x += Math.sign(x) * px; else o.z += Math.sign(z) * pz; } }
  // air berbentuk lonjong (danau), kecuali di atas dermaga
  for (const e of A.ELI) { const x = (o.x - e.x) / (e.rx + r), z = (o.z - e.z) / (e.rz + r), n = Math.hypot(x, z); if (n < 1 && !(e.kecuali && e.kecuali(o.x, o.z))) { const k = 1 / (n || .01); o.x = e.x + x * k * (e.rx + r); o.z = e.z + z * k * (e.rz + r); } }
  o.x = clamp(o.x, -A.hw + 1.2, A.hw - 1.2); o.z = clamp(o.z, -A.hd + 1.2, A.hd - 1.2);
};
// melupakan area supaya dibangun lagi saat dimasuki (dipakai tambang tiap ganti lantai)
G.lupakan = function (id) { const A = jadi[id]; if (!A) return; if (G.kini === A) A.usang = true; else buang(A.o); delete jadi[id]; };
// membangun ulang area yang sedang dipijak (misalnya setelah jembatan selesai)
G.bangunUlang = function (id) { const A = jadi[id]; if (!A) return; const sini = G.kini === A; if (sini) scene.remove(A.o); buang(A.o); delete jadi[id]; if (sini) { G.kini = null; G.pindah(id, pl.position.x, pl.position.z, { ry: pl.rotation.y, pemilik: G.pemilik, cepat: true }); } };
// tinggi tanah di titik (x, z) area yang sedang dipijak: 0 di tanah, setinggi papan kalau di atas jembatan atau dermaga
G.tinggi = function (x, z) {
  const A = G.kini; let y = 0; if (!A) return y;
  for (const b of A.TITI) if (Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d && b.y > y) y = b.y;
  return y;
};
G.tikArea = function (d) {
  const A = G.kini; if (!A) return; pindahT = Math.max(0, pindahT - d);
  // tokoh naik ke atas papan jembatan atau dermaga, bukan menembusnya
  pl.position.y += (G.tinggi(pl.position.x, pl.position.z) - pl.position.y) * Math.min(1, d * 14);
  if (G.bermain && !G.panel && !G.terlelap && pindahT <= 0) for (const g of A.pintu) { const n = Math.hypot(g.x - pl.position.x, g.z - pl.position.z); if (!g.siap) { if (n > jauhPintu(g)) g.siap = true; } else if (n < (g.r || 1.5)) { g.siap = false; g.f(); break; } }
  for (const a of A.redup) { const z = a.z - pl.position.z, k = G.bermain && z > .6 && z < 12 && Math.abs(a.x - pl.position.x) < a.hw ? .3 : 1; a.o.scale.y += (k - a.o.scale.y) * Math.min(1, d * 6); }
  for (const f of A.tik) f(d);
};

// ---- pembantu untuk membangun area
// tanah, jalan [x,z,lebar,panjang], bintik rumput, dan bunga. Benihnya dari nama area, jadi susunannya sama di semua perangkat.
const benihArea = (A, n) => G.benih(A.id.length * 31 + A.id.charCodeAt(0), A.id.charCodeAt(1) + n * 40);
G.tanah = function (A, jalan = [], lingkar = []) {
  const W = G.WARNA[A.musim], cj = A.musim == 3 ? '#E3D6BC' : '#EBCF97', s = benihArea(A, 1), r = G.acakan(s), rumput = A.musim == 3 ? 7 : 1, bt = W.bintik;
  const g = [p(G.lembar(50, 40, (i, j) => [-100 + i * 4, 0, 80 - j * 4], () => W.tanah), '#FFFFFF', 0, 0, 0, { m: rumput })];
  A.jalan = jalan;
  // tiap jalan sedikit lebih tinggi dari sebelumnya, supaya persimpangan tidak berkedip
  jalan.forEach(([x, z, w, d], i) => g.push(p(G.pita(w, d, s + i), cj, x, .016 + i * .0012, z, { m: 2 })));
  lingkar.forEach(([x, z, k, c], i) => g.push(p(G.cakram(k, k, s + 50 + i, { amp: k > 3.5 && c != '#F0DBAE' && c != '#D9B97E' ? .4 : .05 }), c, x, .03 + i * .0012, z)));
  // bercak rumput yang lebih muda dan lebih tua
  for (let i = 0; i < 60; i++) { const k = r(.4, 1.5); g.push(p(G.cakram(k, k * r(.6, 1), s + 100 + i, { amp: k * .35, n: 12 }), bt[i % 2], r(-A.hw - 6, A.hw + 6), .005 + i * .0001, r(-A.hd - 6, A.hd + 6), { m: rumput })); }
  // kerikil di pinggir jalan
  for (const [x, z, w, d] of jalan) for (let i = 0; i < (w + d) / 5; i++) { const X = w > d, u = r(-.48, .48), v = r() < .5 ? -1 : 1, k = r(.07, .17), t = (X ? d : w) / 2 + r(.05, .3); const kx = x + (X ? u * w : v * t), kz = z + (X ? v * t : u * d); if (!diJalan(A, kx, kz, 0) && !lingkar.some(([a, b, q]) => Math.hypot(kx - a, kz - b) < q + .3)) g.push(p(G.bongkah(k, s + i * 7 + Math.round(x * 3 + z)), '#FFFFFF', kx, k * .3, kz, { m: 4 })); }
  const m = mk(g, TM, false); m.receiveShadow = true; A.o.add(m);
};
// apakah titik (x, z) berada di jalan, dengan jarak tambahan t
const diJalan = (A, x, z, t = .35) => (A.jalan || []).some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + t && Math.abs(z - b) < d / 2 + t);
G.bunga = function (A, n, boleh = () => true) {
  const W = G.WARNA[A.musim], s = benihArea(A, 2), r = G.acakan(s), bisa = (x, z) => boleh(x, z) && !diJalan(A, x, z) && !G.diSungai(A, x, z, .1);
  if (A.musim != 3) { const g = G.rumput(A.hw, A.hd, 1500, s, [W.bintik[0], ...W.semak], bisa); if (g) { const o = mk([p(g, '#FFFFFF', 0, 0, 0, { m: 0 })], TM, false); o.receiveShadow = true; A.o.add(o); } }
  if (!W.bunga) return; const f = [], fc = ['#FF8FA8', '#FFD84D', '#FFFFFF', '#C78BE0'];
  // bunga tumbuh berkelompok; tiap bunga punya jumlah kelopak dan ukuran sendiri
  for (let i = 0; i < n / 3; i++) {
    const cx = r(-A.hw, A.hw), cz = r(-A.hd, A.hd), w = fc[Math.floor(r(0, 4))];
    for (let j = 0; j < 4; j++) { const x = cx + r(-.9, .9), z = cz + r(-.7, .7), h = r(.2, .34), k = Math.floor(r(4, 7)), u = r(.8, 1.2); if (!bisa(x, z)) continue; f.push(p(cyl(.018, .022, h, 4), '#4E9A3C', x, h / 2, z), ...Array.from({ length: k }, (_, q) => { const a = q / k * PI * 2; return p(new THREE.OctahedronGeometry(.07 * u), w, x + Math.cos(a) * .075 * u, h + .02, z + Math.sin(a) * .075 * u, { s: [1.1, .4, .8], r: [0, -a, 0] }); }), p(new THREE.OctahedronGeometry(.045 * u), '#F2A23A', x, h + .045, z)); }
  }
  if (f.length) A.o.add(mk(f, TM, false));
};
// tepi area: pohon di utara, barat, dan timur; semak rendah di selatan supaya kamera tidak terhalang.
// celah: [sisi, posisi] gerbang yang harus dibiarkan terbuka. lewati: sisi yang tidak diberi tanaman (misalnya 's' di pantai)
G.tepi = function (A, celah = [], lewati = '') {
  const q = [], m = A.musim, s = benihArea(A, 3), r = G.acakan(s), buka = (s, v) => lewati.includes(s) || celah.some(([a, b]) => a == s && Math.abs(b - v) < 3.4);
  const pohon = (x, z) => { if (G.diSungai(A, x, z, .8)) return; const jenis = r() < .7 ? 'daun' : 'cemara', k = r(.95, 1.25), b = Math.floor(r(0, 1e6)); q.push(...G.geser(G.pohonB(m, jenis, b), x, 0, z, k)); };
  for (let x = -A.hw - 2; x <= A.hw + 2; x += 3.1) {
    if (!buka('u', x)) pohon(x + r(-.5, .5), -A.hd - 1.6 + r(-.6, .6));
    if (!buka('s', x) && !G.diSungai(A, x, A.hd + 1.6, .8)) q.push(...G.geser(G.semakB(m, Math.floor(r(0, 1e6))), x, 0, A.hd + 1.6, r(.7, .95)));
  }
  for (let z = -A.hd + 1; z <= A.hd; z += 3.1) for (const s of [-1, 1]) if (!buka(s < 0 ? 'b' : 't', z)) pohon(s * (A.hw + 1.8 + r(-.4, .6)), z + r(-.5, .5));
  const o = mk(q); o.castShadow = false; A.o.add(o);
  A.o.add(mk(G.perbukitan(-A.hd - 3, s, m), TM, false)); // perbukitan dan gunung di kejauhan (utara)
};
// tokoh warga yang berdiri di tempat dan menoleh ke pemain
G.warga = function (A, o, x, z, tinggi = 2.6) {
  o.position.set(x, 0, z); A.o.add(o); const c = A.blok(x, z, .6); o.userData.tinggi = tinggi;
  A.tik.push((d) => { G.gerak(o, 0, d); const ax = pl.position.x - x, az = pl.position.z - z; if (Math.hypot(ax, az) < 6) { let a = Math.atan2(ax, az) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * d * 4; } else o.rotation.y *= 1 - d; });
  return o;
};
// barang jatuh yang melayang ke pemain (kayu dari pohon, batu dari ladang)
const JATUH = [];
G.jatuhkan = function (x, z, j) { if (JATUH.length > 15) scene.remove(JATUH.shift().o); const o = BARANG[j].m(); o.scale.setScalar(1.2); const a = rnd(0, PI); o.position.set(x + Math.cos(a) * 1.1, 2.2, z + Math.abs(Math.sin(a)) * 1.1 + .3); scene.add(o); JATUH.push({ o, j, v: 0, t: 25 }); };
G.tikJatuh = function (d) {
  for (const b of JATUH) {
    b.t -= d; b.v -= 12 * d; b.o.position.y += b.v * d; if (b.o.position.y < .05) { b.o.position.y = .05; b.v = Math.abs(b.v) > 1 ? -b.v * .45 : 0; }
    if (b.t < 0) { scene.remove(b.o); continue; }
    if (!G.bermain || b.t > 24.4) continue;
    const x = pl.position.x - b.o.position.x, z = pl.position.z - b.o.position.z, n = Math.hypot(x, z);
    if (n > .7) { b.o.position.x += x / n * 7 * d; b.o.position.z += z / n * 7 * d; continue; }
    b.t = -1; scene.remove(b.o); G.dapat(b.j); (G.bunyi('pungut', .45, .90 + Math.random() * .20) || G.tone(660, .12, 'triangle', .16, 990)); G.puff(b.o.position, 5, '#FFC94A'); G.ubah();
  }
  while (JATUH[0] && JATUH[0].t < 0) JATUH.shift();
};
G.bersihJatuh = () => { for (const b of JATUH) scene.remove(b.o); JATUH.length = 0; };
}
