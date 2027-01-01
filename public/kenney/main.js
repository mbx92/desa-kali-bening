'use strict';
// Contoh game baru: pulau dari kepingan Kenney yang bisa dijelajahi. Mekanisme (misi, level, tas) menyusul dari game lama.
{
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), { PI } = Math;
const sentuh = LAYAR.sentuh;
const { R, scene, cam, sun, V } = G, S = G.SKALA;
// Seluruh dunia Kenney ada di dalam satu wadah yang diperbesar ke ukuran game lama. Letak benda tetap dihitung dalam kepingan.
const dunia = new THREE.Group(); dunia.scale.setScalar(S); scene.add(dunia); const Sc = dunia;
{ const t = new THREE.DataTexture(P.petaAir(), P.L, P.T, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; G.petaAir.value = t; G.ukurPeta.value.set(P.L, P.T); }
// laut di luar pulau
const laut = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-PI / 2), G.AIR); laut.position.set(P.L / 2, -.075, P.T / 2); laut.receiveShadow = true; Sc.add(laut);
const petak = P.gelar(); for (const g of petak) Sc.add(g);

// ===== TOKOH =====
const orang = (n, x, z, r = 0) => { const g = N.tokoh('orang/character-' + n); g.position.set(x, P.y(x, z), z); g.rotation.y = r; Sc.add(g); return g; };
// ?ke=kastel (atau kota, desa, med, danau, air) dan ?ke=kafe (nama ruang) untuk langsung mulai di sana saat menguji
const mulai = (() => { const ke = q.get('ke'), d = ke && P.PINTU.find((d) => d.ruang === ke); return d ? [d.dx, d.dz + .7] : (ke && P.TITIK[ke]) || P.MULAI; })();
const aku = orang(q.get('tokoh') || 'male-a', +q.get('x') || mulai[0], +q.get('z') || mulai[1], .8);
const warga = P.WARGA.map(([n, x, z, r, k]) => { const g = orang(n, x, z, r); g.main(k); g.X.update(Math.random() * 3); return g; });

// ===== YANG BERGERAK: mobil, trem, perahu, kincir =====
const gerak = [];
const benda = (n, s, o = {}) => { const g = new THREE.Group(), b = N.benda(n, { s, ...o }, true); g.add(b); Sc.add(g); return g; };
// mobil berkeliling blok kota, di lajur kiri
P.RUTE.forEach(([n, rute, awal]) => {
  const g = benda('mobil/' + n, .42); let pj = 0; const sg = rute.map((a, i) => { const b = rute[(i + 1) % rute.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); pj += d; return [a, b, d]; }); let s = awal * pj;
  gerak.push((dt) => { s = (s + dt * 2.6) % pj; let t = s; for (const [a, b, d] of sg) { if (t <= d) { const k = t / d; g.position.set(a[0] + (b[0] - a[0]) * k, .07, a[1] + (b[1] - a[1]) * k); g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); g.pos = [g.position.x, g.position.z]; break; } t -= d; } });
});
// trem bolak-balik di rel utara, dari stasiun ke stasiun
{ const g = benda('kereta/train-tram-classic', .42, { r: PI / 2 }), a = P.STASIUN[0][0], b = P.STASIUN[1][0]; let t = 0; gerak.push((dt) => { t += dt; const k = (1 - Math.cos(Math.min(1, (t % 34) / 13) * PI)) / 2, maju = t % 68 < 34; g.position.set(a + (b - a) * (maju ? k : 1 - k), .1, P.REL.z); }); }
// perahu di teluk
P.PERAHU.forEach(([n, x, z, s, kel], i) => {
  const g = benda(n, s); g.position.set(x, -.1, z); g.rotation.y = i * 1.1; gerak.push((dt, t) => { g.position.y = -.1 + Math.sin(t * 1.3 + i) * .025; g.rotation.z = Math.sin(t * .9 + i) * .04; if (kel) { g.position.x = x + Math.sin(t * .07 + i) * kel * 2.2; g.rotation.y = Math.cos(t * .07 + i) > 0 ? PI / 2 : -PI / 2; } });
});
// baling-baling kincir angin
for (const [n, x, y, z, s, r] of P.putar) { const g = benda(n, s, { r }); g.position.set(x, y, z); gerak.push((dt) => { g.rotation.z += dt * .9; }); }
// koin untuk dikumpulkan, cikal bakal hadiah misi
const koin = []; for (const [x, z] of P.KOIN) { const g = benda('main/coin-gold', .5); g.position.set(x, .35, z); koin.push(g); }
let dapat = 0; const hasilTambang = {}; // hasil tambang yang sudah dipungut, per jenis

// ===== KENDALI =====
const tombol = {}, tuas = { x: 0, z: 0, id: null }; let rute = null;
addEventListener('keydown', (e) => { tombol[e.key.toLowerCase()] = 1; rute = null; }); addEventListener('keyup', (e) => { tombol[e.key.toLowerCase()] = 0; });
const elTuas = $('#tuas'), pentol = elTuas.firstElementChild;
const sinar = new THREE.Raycaster(), lantai = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), titik = new THREE.Vector3(), tanda = new THREE.Mesh(new THREE.RingGeometry(.22, .32, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false })); tanda.visible = false; Sc.add(tanda);
// Tempat tokoh berada: pulau (P) atau ruang dalam sebuah bangunan. Keduanya punya bolehDi, geser, y, dan cari.
let tempat = P, ruang = null, pintuKini = null, mauMasuk = null, sibuk = false;
const timurkah = (d) => d.dx > d.x; // pintu menghadap timur; selain itu menghadap selatan
const tuju = (cx, cy) => {
  if (sibuk || MASAK.terbuka) return; sinar.setFromCamera({ x: cx / LAYAR.L * 2 - 1, y: -cy / LAYAR.T * 2 + 1 }, cam); lantai.constant = -tempat.y(aku.position.x, aku.position.z) * S; if (!sinar.ray.intersectPlane(lantai, titik)) return;
  let tx = titik.x / S, tz = titik.z / S; mauMasuk = null;
  // menyentuh batu atau gundukan: kalau sudah terjangkau langsung dipukul, kalau belum tokoh berjalan ke depannya
  if (tempat !== P) { const s = ruang.sasaranDi ? ruang.sasaranDi(tx, tz) : MASAK.sasaranDi(ruang, tx, tz); if (s) { if (s === sasaranKini) return beraksi(); tx = s.x; tz = s.z + .7; } }
  if (tempat === P) {
    // menyentuh pintu (atau dinding di atasnya, yang di layar tampak di belakangnya) berarti ingin masuk
    const d = P.PINTU.find((d) => (timurkah(d) ? Math.abs(tz - d.z) < .75 && tx > d.x - .9 && tx < d.x + 1.4 : Math.abs(tx - d.x) < .75 && tz > d.z - 1.9 && tz < d.z + 1.3));
    if (d) { mauMasuk = d; tx = d.dx; tz = d.dz; if (Math.hypot(aku.position.x - tx, aku.position.z - tz) < .45) return masuk(d); }
  }
  // tanpa rute (misalnya di tengah hutan lebat): jalan lurus saja
  const r = tempat.cari(aku.position.x, aku.position.z, tx, tz) || (tempat === P ? [[tx, tz]] : null); if (r && r.length) { rute = r; const a = r[r.length - 1]; tanda.position.set(a[0], tempat.y(a[0], a[1]) + .03, a[1]); tanda.visible = true; }
};
// ----- bunyi pendek (seperti tone() di game lama) -----
let AC = null;
const nada = (f, d = .08, jenis = 'square', kuat = .1, f2) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime; o.type = jenis; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(kuat, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) { /* tanpa suara */ } };
// ----- aksi di dalam ruang: memukul batu dengan beliung, menggali tanah dengan sekop -----
// Alat di tangan: lengan membujur ke -X tulang dan tangan ada di ujungnya; gagang alat menjulur ke depan.
// Ruang yang punya sasaran kerja menyediakan aksi(x, z), sasaranDi(x, z), dan pukul(sasaran). Tokoh mengayun dulu; pukulannya kena di tengah ayunan.
const elAksi = $('#aksi'), alatTangan = {}; let sasaranKini = null, ayun = null;
{ const lengan = aku.getObjectByName('arm-right'); for (const [k, n, u] of [['beliung', 'alat/tool-pickaxe', 1.8], ['sekop', 'alat/tool-shovel', 1.6]]) { const a = N.benda(n, { s: u }, false); a.visible = false; a.position.set(-.25, 0, -.07); a.rotation.set(PI / 2, 0, 0); lengan.add(a); alatTangan[k] = a; }
  const sd = G.mk([G.p(G.cyl(.018, .022, .34, 8), '#C98F55', 0, .17, 0), G.p(G.sph(.06, 8, 6), '#C98F55', 0, .37, 0, { s: [1, 1.3, .45] })]); sd.castShadow = false; sd.visible = false; sd.position.set(-.25, 0, -.07); sd.rotation.set(PI / 2, 0, 0); lengan.add(sd); alatTangan.sendok = sd; }
const beraksi = () => {
  const s = sasaranKini; if (!s || ayun || sibuk || MASAK.terbuka) return; rute = null; tanda.visible = false; if (s.buka) return s.buka(); if (s.alat !== 'sendok' && !MASAK.pakaiTenaga()) return; // memukul dan mencangkul memakai tenaga
  hadap.r = aku.rotation.y = Math.atan2(s.x - aku.position.x, s.z - aku.position.z); ayun = { t: 0, s, kena: false }; aku.main('idle'); aku.main('attack-melee-right', .07, .75); for (const k in alatTangan) alatTangan[k].visible = k === s.alat;
};
const tikAksi = (dt, dalam) => {
  if (ayun) {
    ayun.t += dt;
    if (!ayun.kena && ayun.t > .3) { ayun.kena = true; const h = (ayun.s.pukul || ruang.pukul)(ayun.s); if (h === 'pecah') { if (!ayun.s.pukul) MASAK.catat('pecah'); nada(150, .16, 'square', .13, 70); setTimeout(() => { nada(660, .09, 'triangle', .12); setTimeout(() => nada(880, .14, 'triangle', .12), 90); }, 180); } else if (h) nada(ayun.s.alat === 'sekop' ? 170 : 260, .08, 'square', .12, ayun.s.alat === 'sekop' ? 110 : 170); }
    if (ayun.t > .56) { for (const k in alatTangan) alatTangan[k].visible = false; ayun = null; }
  }
  const s = dalam && !sibuk ? (ruang.aksi ? ruang.aksi(aku.position.x, aku.position.z) : MASAK.aksi(ruang, aku.position.x, aku.position.z)) : null;
  if (s !== sasaranKini) { sasaranKini = s; elAksi.style.display = s ? 'block' : 'none'; if (s) elAksi.textContent = s.label; }
};
elAksi.addEventListener('pointerdown', (e) => { e.preventDefault(); beraksi(); });
addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') { e.preventDefault(); if (!e.repeat) beraksi(); } });
const kanvas = $('#layar');
kanvas.addEventListener('pointerdown', (e) => {
  const [x, y] = LAYAR.titik(e); // letak sentuhan di panggung, yang mungkin sedang diputar
  if (sentuh && !q.has('foto')) LAYAR.kunci();
  if (sentuh && x < LAYAR.L * .45) { tuas.id = e.pointerId; tuas.cx = x; tuas.cy = y; elTuas.style.cssText = `display:block;left:${x - 66}px;top:${y - 66}px;bottom:auto`; rute = null; return; }
  tuju(x, y);
});
addEventListener('pointermove', (e) => { if (e.pointerId !== tuas.id) return; const [px, py] = LAYAR.titik(e); let x = (px - tuas.cx) / 52, y = (py - tuas.cy) / 52; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } tuas.x = x; tuas.z = y; pentol.style.transform = `translate(${x * 40}px,${y * 40}px)`; });
const lepas = (e) => { if (e.pointerId !== tuas.id) return; tuas.id = null; tuas.x = tuas.z = 0; pentol.style.transform = ''; elTuas.style.cssText = sentuh ? 'display:block' : ''; };
addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
const petunjuk = $('#petunjuk');
let tajam = +q.get('dpr') || 1.5;
const tata = () => { R.setPixelRatio(Math.min(devicePixelRatio || 1, tajam)); R.setSize(LAYAR.L, LAYAR.T, false); cam.aspect = LAYAR.L / LAYAR.T; cam.fov = cam.aspect < 1 ? 56 : 44; cam.updateProjectionMatrix(); elTuas.style.cssText = sentuh ? 'display:block' : ''; petunjuk.textContent = !sentuh ? 'Jalan: tombol panah atau WASD, atau klik tujuan' : LAYAR.putar ? 'Pegang HP mendatar, lalu geser jempol kiri untuk berjalan' : 'Geser jempol kiri untuk berjalan'; };
addEventListener('resize', tata); tata(); setTimeout(() => { petunjuk.style.opacity = 0; }, 9000);

// ===== DENAH KECIL =====
const WARNA = { a: '#57BDE3', r: '#8FD694', p: '#E8C58C', s: '#F6DFA6', b: '#EFE2C8', k: '#D5D2CB', j: '#8D93A0' };
P.gambarDenah = (cv, k) => { const c = cv.getContext('2d'); cv.width = P.L * k; cv.height = P.T * k; for (let z = 0; z < P.T; z++) for (let x = 0; x < P.L; x++) { const i = z * P.L + x, t = P.tanah[i]; c.fillStyle = P.tinggi[i] ? '#9AA7A0' : P.jembatan[i] ? '#B9824F' : t !== 'a' && (P.padat[i] & 1) ? (P.daerah(x, z).id === 'kota' ? '#F39A76' : P.daerah(x, z).id === 'kastel' ? '#B9B2C9' : '#D9604C') : t === 'r' && P.padat[i] & 2 ? '#5FB870' : WARNA[t]; c.fillRect(x * k, z * k, k, k); } c.fillStyle = '#6B5744'; c.fillRect((P.REL.x1 - 2) * k, (P.REL.z + .35) * k, (P.REL.x2 - P.REL.x1 + 5) * k, k * .3); };
// Hanya daerah di sekitar tokoh yang digambar (sekitar 37 x 31 kepingan), tokoh selalu di tengah. Pintu yang bisa dimasuki diberi titik kuning.
const KD = 8, dasarDenah = document.createElement('canvas'); P.gambarDenah(dasarDenah, KD); const cvD = $('#denah'), cD = cvD.getContext('2d');
{ const c = dasarDenah.getContext('2d'); c.fillStyle = '#FFD23F'; c.strokeStyle = '#3b3024'; c.lineWidth = 1.5; for (const d of P.PINTU) { c.beginPath(); c.arc((d.dx + .5) * KD, (d.dz + .5) * KD, 4, 0, 7); c.fill(); c.stroke(); } }
let denahX = -99, denahZ = -99;
const denah = () => {
  const x = Math.round((aku.position.x + .5) * KD), z = Math.round((aku.position.z + .5) * KD); if (x === denahX && z === denahZ) return; denahX = x; denahZ = z;
  cD.fillStyle = '#57BDE3'; cD.fillRect(0, 0, 300, 250); cD.drawImage(dasarDenah, 150 - x, 125 - z);
  cD.fillStyle = '#fff'; cD.strokeStyle = '#3b3024'; cD.lineWidth = 3; cD.beginPath(); cD.arc(150, 125, 7, 0, 7); cD.fill(); cD.stroke();
};

// ===== PUTARAN =====
// Kamera sama dengan game lama: dari belakang tokoh, menghadap utara (angka di G.K.KAMERA).
const JAUH = +q.get('jauh') || 1, cp = V(), cl = V(), look = V(), hadap = { r: aku.rotation.y }; let lalu = performance.now(), waktu = 0, namaDaerah = '', hitung = 0, awal = true, petunjukKini = '';
const langkah = (dt) => {
  let vx = (tombol.arrowright || tombol.d ? 1 : 0) - (tombol.arrowleft || tombol.a ? 1 : 0) + tuas.x, vz = (tombol.arrowdown || tombol.s ? 1 : 0) - (tombol.arrowup || tombol.w ? 1 : 0) + tuas.z;
  if (vx || vz) { rute = null; tanda.visible = false; }
  else if (rute) { while (rute.length && Math.hypot(rute[0][0] - aku.position.x, rute[0][1] - aku.position.z) < .18) rute.shift(); if (rute.length) { vx = rute[0][0] - aku.position.x; vz = rute[0][1] - aku.position.z; const d = Math.hypot(vx, vz); vx /= d; vz /= d; } else { rute = null; tanda.visible = false; } }
  const kuat = Math.min(1, Math.hypot(vx, vz));
  if (kuat > .08) {
    const laju = G.K.JALAN / S * (kuat > .85 ? 1 : .6) * dt, x = aku.position.x, z = aku.position.z, nx = x + vx / kuat * laju, nz = z + vz / kuat * laju;
    // di dalam ruang, saat mengikuti rute, jarak aman ke benda disamakan dengan yang dipakai pencari jalan (0,17); kalau tidak, tokoh bisa tersangkut di sudut benda
    const jr = rute && tempat !== P ? .17 : undefined, [gx, gz] = tempat.geser(nx, nz); if (tempat.bolehDi(gx, gz, jr)) aku.position.set(gx, aku.position.y, gz); else if (tempat.bolehDi(gx, z, jr)) aku.position.x = gx; else if (tempat.bolehDi(x, gz, jr)) aku.position.z = gz;
    let s = Math.atan2(vx, vz) - hadap.r; s = Math.atan2(Math.sin(s), Math.cos(s)); hadap.r += s * Math.min(1, dt * 12); aku.rotation.y = hadap.r; aku.main(kuat > .85 ? 'sprint' : 'walk');
  } else aku.main('idle');
  aku.position.y += (tempat.y(aku.position.x, aku.position.z) - aku.position.y) * Math.min(1, dt * 14);
  // pintu: masuk kalau berjalan ke arah pintu dari depannya, keluar kalau menginjak keset
  const x = aku.position.x, z = aku.position.z;
  if (tempat !== P) { if (ruang.diKeset(x, z)) keluar(); return; }
  for (const d of P.PINTU) { const j = Math.hypot(x - d.dx, z - d.dz); if (j > .8) continue; if ((mauMasuk === d && (j < .3 || !rute)) || (kuat > .3 && (vx * (d.x - d.dx) + vz * (d.z - d.dz)) / Math.hypot(vx, vz) > .6)) { masuk(d); break; } }
};
// ===== MASUK DAN KELUAR BANGUNAN =====
const tirai = $('#tirai'), WARNA_LUAR = scene.background.clone(), WARNA_DALAM = new THREE.Color('#241F1B');
// tanda kuning yang melayang di atas pintu yang bisa dimasuki
// buih di kaki air terjun: gumpalan putih yang naik turun
{ const [tx, tz] = P.TERJUN, b = [0, 1].map((g) => { const m = G.mk([0, 1, 2, 3, 4, 5, 6].filter((i) => i % 2 === g).map((i) => G.p(G.gumpal(i, 2), '#FFFFFF', -1.29 + i * .43, 0, (i % 3) * .07, { s: [.3, .15, .24] }))); m.position.set(tx, 0, tz + .44); m.castShadow = false; Sc.add(m); return m; });
  gerak.push((dt, w) => { b[0].scale.y = 1 + Math.sin(w * 6) * .3; b[1].scale.y = 1 + Math.sin(w * 6 + 2.4) * .3; }); P.buih = b; }
const tandaPintu = P.PINTU.map((d, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.17), new THREE.MeshBasicMaterial({ color: '#FFD23F' })); m.scale.y = 1.5; const t = timurkah(d); m.position.set(d.x + (t ? .75 : 0), 1.45, d.z + (t ? 0 : .75)); Sc.add(m); gerak.push((dt, w) => { m.position.y = 1.45 + Math.sin(w * 3 + i) * .08; m.rotation.y += dt * 2; }); return m; });
const suasana = (dalam) => { scene.background.copy(dalam ? WARNA_DALAM : WARNA_LUAR); scene.fog.color.copy(scene.background); laut.visible = !dalam; for (const m of tandaPintu) m.visible = !dalam; for (const m of P.buih) m.visible = !dalam; $('#denah').style.display = $('#acak').style.display = dalam ? 'none' : ''; if (dalam) for (const g of petak) g.visible = false; };
const ganti = (f) => { if (sibuk) return; sibuk = true; rute = null; mauMasuk = null; tanda.visible = false; const jalan = () => { f(); awal = true; namaDaerah = ''; tirai.style.opacity = 0; sibuk = false; }; if (q.has('foto')) return jalan(); tirai.style.opacity = 1; setTimeout(jalan, 280); };
function masuk(d) {
  ganti(() => {
    ruang = D.ruang(d); pintuKini = d; MASAK.bangunan(d.ruang);
    if (!ruang.orang) { Sc.add(ruang.g); ruang.orang = ruang.warga.map(([n, x, z, r, k, y]) => { const g = N.tokoh('orang/character-' + n); g.position.set(x, .05 + (y || 0), z); g.rotation.y = r; g.main(k); g.X.update(Math.random() * 3); ruang.g.add(g); return g; }); }
    ruang.g.visible = true; tempat = ruang; aku.position.set(ruang.masuk[0], .05, ruang.masuk[1]); hadap.r = aku.rotation.y = PI; suasana(true);
  });
}
function keluar() {
  ganti(() => { const d = pintuKini, t = timurkah(d); ruang.g.visible = false; tempat = P; aku.position.set(d.dx + (t ? .1 : 0), P.y(d.dx, d.dz), d.dz + (t ? 0 : .1)); hadap.r = aku.rotation.y = t ? PI / 2 : 0; suasana(false); });
}
// Kalau HP kewalahan, ketajaman layar diturunkan dulu, lalu bayangan dimatikan (cara yang sama dengan game lama)
const TINGKAT = [[true, 1.5], [true, 1.15], [false, 1]], UK = { n: 0, t: 0, berat: 0 }; let tingkat = 0;
const nilaiLancar = (raw) => { if (q.has('foto') || raw > .25) return; UK.n++; UK.t += raw; if (UK.t < 2) return; const r = UK.t / UK.n; UK.n = UK.t = 0; if (r < 1 / 45) { UK.berat = 0; return; } if (++UK.berat < 2 || tingkat === TINGKAT.length - 1) return; UK.berat = 0; tingkat++; tajam = TINGKAT[tingkat][1]; if (R.shadowMap.enabled !== TINGKAT[tingkat][0]) { R.shadowMap.enabled = TINGKAT[tingkat][0]; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } tata(); };
const bingkai = (kini) => {
  const raw = (kini - lalu) / 1000, dt = Math.min(.05, raw); lalu = kini; waktu += dt; G.t = waktu; nilaiLancar(raw);
  if (!sibuk && !ayun && !MASAK.terbuka) langkah(dt); aku.X.update(dt); const dalam = tempat !== P; tikAksi(dt, dalam); MASAK.tik(dt, waktu, dalam, ruang);
  if (dalam) { for (const g of ruang.orang) g.X.update(dt); if (ruang.tik) { const baru = ruang.tik(dt, waktu, aku.position.x, aku.position.z); for (const j of baru) { hasilTambang[j] = (hasilTambang[j] || 0) + 1; MASAK.tambang(j); } } } else for (const g of warga) if (Math.abs(g.position.x - aku.position.x) < 14 && g.position.z - aku.position.z < 5 && g.position.z - aku.position.z > -26) g.X.update(dt);
  for (const f of gerak) f(dt, waktu);
  if (!dalam) for (const k of koin) if (k.visible) { k.rotation.y += dt * 2.4; if (Math.hypot(k.position.x - aku.position.x, k.position.z - aku.position.z) < .55) { k.visible = false; dapat++; MASAK.koin(1); nada(990, .06, 'triangle', .1, 1320); } }
  const X = aku.position.x * S, Z = aku.position.z * S, k = (cam.aspect < 1 ? 1.18 : 1) * JAUH, a = awal ? 1 : 1 - Math.exp(-dt * 4.5); awal = false;
  cp.set(X, G.K.KAMERA.y * k, Z + G.K.KAMERA.z * k); cl.set(X, 1.1, Z - 1.6); cam.position.lerp(cp, a); look.lerp(cl, a); cam.lookAt(look);
  G.tikLangit(0, 0, dalam); sun.position.copy(G.arahSurya).add(look).setY(G.arahSurya.y); sun.target.position.copy(look); G.pl.position.set(X, 0, Z);
  // petak yang terlalu jauh (di balik kabut) atau di belakang kamera tidak digambar
  if (!dalam) for (const g of petak) { const dx = g.pusat[0] - aku.position.x, dz = g.pusat[1] - aku.position.z; g.visible = Math.abs(dx) < 31 * JAUH && dz < 10 * JAUH && dz > -35; }
  if (!dalam && hitung % 3 === 0) denah();
  if (hitung++ % 12 === 0) {
    const d = (dalam ? ruang.nama : P.daerah(aku.position.x, aku.position.z).n); if (d !== namaDaerah) $('#daerah').textContent = namaDaerah = d;
    if (!dalam && P.TAMBANG && D.pramuat && Math.hypot(aku.position.x - P.TAMBANG[0], aku.position.z - P.TAMBANG[1]) < 16) { D.pramuat(); D.pramuat = null; }
    const dekat = !dalam && P.PINTU.find((d) => Math.hypot(aku.position.x - d.dx, aku.position.z - d.dz) < 2.6), p = dalam ? (ruang.petunjuk && !(ruang.jenis === 'tambang' ? Object.keys(hasilTambang).length : MASAK.pernahBuka) ? ruang.petunjuk : 'Keluar lewat ' + ruang.keluarLewat + ' di bawah') : dekat ? 'Jalan ke pintu untuk masuk ke ' + dekat.nama : '';
    if (p !== petunjukKini) { petunjukKini = p; if (p) { petunjuk.textContent = p; petunjuk.style.opacity = 1; } else petunjuk.style.opacity = 0; }
  }
  G.gambar(dt); requestAnimationFrame(bingkai);
};
MASAK.pasang({ Sc, scene, R, aku, nada, tas: $('#tas'), buku: $('#buku'), kabar: $('#kabar'), hud: $('#hud'), ikonLatar: '#FFF3D6', ruang: () => (tempat !== P ? ruang : null), pusatCahaya: () => sun.target.position });
G.mutu = 1; // tanpa motion blur
$('#muat').remove(); requestAnimationFrame(bingkai);
$('#acak').addEventListener('click', () => { $('#acak').textContent = 'Menyusun pulau...'; setTimeout(P.pulauBaru, 30); });
window.GAME = { aku, R, info: () => R.info.render, pindah: (x, z) => { aku.position.set(x, 0, z); awal = true; rute = null; }, masuk: (jenis) => masuk(P.PINTU.find((d) => d.ruang === jenis)), keluar, diDalam: () => tempat !== P && ruang.jenis, tuju, beraksi, sasaran: () => sasaranKini, hasil: hasilTambang, dapur: MASAK };
if (q.has('dalam')) GAME.masuk(q.get('ke'));
}
