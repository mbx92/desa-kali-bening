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
  const pertama = S.hari < 0, tidur = G.terlelap || G.baruMasuk; let hasil = 0;
  if (!pertama) {
    for (const a of S.petak) if (a[1] >= 0 && a[3] && a[2] < TANAMAN[a[1]].d) a[2]++;
    for (const a of S.ternak) { if (a[1]) { a[3] = 1; a[2] = Math.min(100, a[2] + 4); } else a[2] = Math.max(0, a[2] - 3); a[1] = 0; a[4] = 0; }
    for (const k of JB) { hasil += S.kirim[k] * BARANG[k].h; S.kirim[k] = 0; }
    S.koin = Math.min(999999, S.koin + hasil);
    S.tenaga = tidur ? K.TENAGA : Math.max(S.tenaga, K.TENAGA_BEGADANG);
    S.goyang = S.tebang = S.pungut = S.rendam = S.batuG = S.kerang = 0; S.tambang = [0, 0, 0];
  }
  // hujan menyiram semua tanaman
  for (const a of S.petak) a[3] = a[1] >= 0 && J.cuaca == 1 ? 1 : 0;
  S.hari = J.hari; G.baruMasuk = false;
  const bangun = G.terlelap; if (bangun) G.bangun(true);
  G.ubah();
  if (hasil) G.bunyiKoin(); else if (!bangun) G.nyanyi(); if (bangun) setTimeout(() => G.bunyi('pagi', .35) || hasil || G.nyanyi(), hasil ? 500 : 0);
  const x = pertama ? `Selamat datang di Desa Kali Bening! Hari ini ${G.MUSIM[G.musim()]} hari ke-${G.tanggal()}.`
    : `${bangun || tidur ? 'Selamat pagi!' : 'Hoahm, sudah pagi! Aku ketiduran.'} ${G.MUSIM[G.musim()]} hari ke-${G.tanggal()}.${hasil ? ` Kotak kirim: +${hasil} koin.` : ''}${J.cuaca ? ' Hari ini hujan.' : ''}`;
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
const SIANG = { sky: new THREE.Color('#9BD9F0'), h: 1.7, s: 2.3, hc: new THREE.Color('#FFFFFF') }, MALAM = { sky: new THREE.Color('#1E2A5A'), h: 1.45, s: .5, hc: new THREE.Color('#8FA2FF') };
const GUA = new THREE.Color('#231B17'), MENDUNG = new THREE.Color('#A9BAC6'), KUNING = new THREE.Color('#FFD877'), BIRU = new THREE.Color('#7FB6C9'), halo = G.halo = new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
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
  scene.background.lerpColors(SIANG.sky, MALAM.sky, mal).lerp(MENDUNG, G.hujanK * .6 * (1 - mal)); scene.fog.color.copy(scene.background);
  hemi.color.lerpColors(SIANG.hc, MALAM.hc, mal); hemi.intensity = SIANG.h + (MALAM.h - SIANG.h) * mal;
  sun.intensity = (SIANG.s + (MALAM.s - SIANG.s) * mal) * (1 - G.hujanK * .35);
  LAMP.emissiveIntensity = .05 + mal * .75; halo.opacity = mal * .3; GLOW.color.copy(BIRU).lerp(KUNING, mal);
  // di dalam tambang: gelap, tanpa langit dan tanpa hujan
  const dalam = !!G.kini && G.kini.def.dalam;
  if (dalam) { scene.background.copy(GUA); scene.fog.color.copy(GUA); hemi.intensity = 1.25; sun.intensity = .9; LAMP.emissiveIntensity = .8; halo.opacity = .3; }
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
G.sedangPindah = () => pindahT > 0;
// pindah ke area lain. o.pemilik: ladang teman, o.cepat: tanpa layar gelap
G.pindah = function (id, x, z, o = {}) {
  const jalan = () => {
    if (G.kini) { scene.remove(G.kini.o); if (G.kini.def.keluar) G.kini.def.keluar(G.kini); if (G.kini.usang) buang(G.kini.o); }
    let A = jadi[id]; if (!A || A.musim !== G.musim()) { if (A) buang(A.o); A = jadi[id] = buatArea(id); }
    G.kini = A; G.pemilik = id == 'ladang' ? o.pemilik || null : null; scene.add(A.o);
    pl.position.set(x, 0, z); pl.rotation.y = o.ry == null ? PI : o.ry; G.tj = G.hold = null;
    for (const g of A.pintu) g.siap = Math.hypot(g.x - x, g.z - z) > 2.6;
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
  if (G.bermain && !G.panel && !G.terlelap && pindahT <= 0) for (const g of A.pintu) { const n = Math.hypot(g.x - pl.position.x, g.z - pl.position.z); if (!g.siap) { if (n > 2.6) g.siap = true; } else if (n < 1.5) { g.siap = false; g.f(); break; } }
  for (const a of A.redup) { const z = a.z - pl.position.z, k = G.bermain && z > .6 && z < 12 && Math.abs(a.x - pl.position.x) < a.hw ? .3 : 1; a.o.scale.y += (k - a.o.scale.y) * Math.min(1, d * 6); }
  for (const f of A.tik) f(d);
};

// ---- pembantu untuk membangun area
// tanah, jalan [x,z,lebar,panjang], bintik rumput, dan bunga
G.tanah = function (A, jalan = [], lingkar = []) {
  const W = G.WARNA[A.musim], cj = A.musim == 3 ? '#E3D6BC' : '#EBCF97', g = [p(new THREE.CircleGeometry(95, 48), W.tanah, 0, 0, 0, { r: [-PI / 2, 0, 0] })];
  for (const [x, z, w, d] of jalan) g.push(p(new THREE.PlaneGeometry(w, d), cj, x, .015 + g.length * .0006, z, { r: [-PI / 2, 0, 0] }));
  for (const [x, z, r, c] of lingkar) g.push(p(new THREE.CircleGeometry(r, 32), c, x, .02 + g.length * .0006, z, { r: [-PI / 2, 0, 0] }));
  for (let i = 0; i < 70; i++) g.push(p(new THREE.CircleGeometry(rnd(.3, .9), 8), W.bintik[i % 2], rnd(-A.hw - 6, A.hw + 6), .008, rnd(-A.hd - 6, A.hd + 6), { r: [-PI / 2, 0, 0] }));
  const m = mk(g, TM, false); m.receiveShadow = true; A.o.add(m);
};
G.bunga = function (A, n, boleh) {
  if (!G.WARNA[A.musim].bunga) return; const f = [], fc = ['#FF8FA8', '#FFD84D', '#FFFFFF', '#C78BE0'];
  for (let i = 0; i < n; i++) { const x = rnd(-A.hw, A.hw), z = rnd(-A.hd, A.hd); if (boleh && !boleh(x, z)) continue; f.push(p(cyl(.02, .02, .24, 4), '#4E9A3C', x, .12, z), p(sph(.1, 7, 5), fc[i % 4], x, .27, z, { s: [1, .6, 1] }), p(sph(.045, 5, 4), '#F2A23A', x, .32, z)); }
  if (f.length) A.o.add(mk(f, TM, false));
};
// tepi area: pohon di utara, barat, dan timur; semak rendah di selatan supaya kamera tidak terhalang.
// celah: [sisi, posisi] gerbang yang harus dibiarkan terbuka. lewati: sisi yang tidak diberi tanaman (misalnya 's' di pantai)
G.tepi = function (A, celah = [], lewati = '') {
  const q = [], m = A.musim, buka = (s, v) => lewati.includes(s) || celah.some(([a, b]) => a == s && Math.abs(b - v) < 3.4);
  for (let x = -A.hw - 2; x <= A.hw + 2; x += 3.1) {
    if (!buka('u', x)) q.push(...G.geser(G.pohonB(m, Math.abs(Math.round(x)) % 3 ? 'daun' : 'cemara'), x + rnd(-.5, .5), 0, -A.hd - 1.6 + rnd(-.6, .6), rnd(.95, 1.25)));
    if (!buka('s', x)) q.push(...G.geser(G.semakB(m, Math.round(x)), x, 0, A.hd + 1.6, rnd(.6, .8)));
  }
  for (let z = -A.hd + 1; z <= A.hd; z += 3.1) for (const s of [-1, 1]) if (!buka(s < 0 ? 'b' : 't', z)) q.push(...G.geser(G.pohonB(m, Math.abs(Math.round(z)) % 3 ? 'daun' : 'cemara'), s * (A.hw + 1.8 + rnd(-.4, .6)), 0, z + rnd(-.5, .5), rnd(.95, 1.25)));
  const o = mk(q); o.castShadow = false; A.o.add(o);
  // perbukitan dan gunung di kejauhan (utara)
  const h = [], sal = m == 3;
  for (let i = 0; i < 15; i++) { const x = -49 + i * 7; h.push(p(sph(8, 16, 10), sal ? (i % 2 ? '#DDEAEE' : '#EEF5F7') : i % 2 ? '#6DB257' : '#7CC163', x, -2.5, -A.hd - 9 - (i % 3) * 3, { s: [1, .75 + .22 * (i % 3), .7] })); }
  for (let i = 0; i < 9; i++) h.push(p(cone(9, 15 + i % 3 * 4, 6), i % 2 ? '#8FB8CF' : '#A5C9DB', -48 + i * 12, 4, -A.hd - 26), p(cone(3, 5, 6), '#F6FBFF', -48 + i * 12, 9.6 + i % 3 * 2, -A.hd - 26));
  A.o.add(mk(h, TM, false));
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
