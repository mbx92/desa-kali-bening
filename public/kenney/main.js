'use strict';
// Contoh game baru: pulau dari kepingan Kenney yang bisa dijelajahi. Mekanisme (misi, level, tas) menyusul dari game lama.
{
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), { PI } = Math;
const sentuh = matchMedia('(pointer:coarse)').matches || q.has('sentuh');
const { R, scene, cam, sun, V } = G, S = G.SKALA;
// Seluruh dunia Kenney ada di dalam satu wadah yang diperbesar ke ukuran game lama. Letak benda tetap dihitung dalam kepingan.
const dunia = new THREE.Group(); dunia.scale.setScalar(S); scene.add(dunia); const Sc = dunia;
{ const t = new THREE.DataTexture(P.petaAir(), P.L, P.T, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; G.petaAir.value = t; G.ukurPeta.value.set(P.L, P.T); }
// laut di luar pulau
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-PI / 2), G.AIR); m.position.set(P.L / 2, -.075, P.T / 2); m.receiveShadow = true; Sc.add(m); }
const petak = P.gelar(); for (const g of petak) Sc.add(g);

// ===== TOKOH =====
const orang = (n, x, z, r = 0) => { const g = N.tokoh('orang/character-' + n); g.position.set(x, P.y(x, z), z); g.rotation.y = r; Sc.add(g); return g; };
const aku = orang(q.get('tokoh') || 'male-a', +q.get('x') || 27.4, +q.get('z') || 30.6, .8);
const warga = [['female-a', 23.2, 32.6, 1.2, 'idle'], ['male-c', 25.6, 29.6, -2, 'idle'], ['female-c', 21.4, 27.9, 2.4, 'idle'], ['male-e', 33, 41.6, .3, 'idle'], ['female-e', 25.3, 52.4, 0, 'sit'],
  ['male-b', 70.4, 53, 1.6, 'idle'], ['female-b', 77.4, 55, -1.6, 'idle'], ['male-d', 72.8, 55.6, .4, 'emote-yes'], ['female-d', 74, 66, 0, 'idle'], ['male-f', 66.4, 57, 1, 'sit'],
  ['female-f', 73, 29.2, 0, 'sit'], ['male-b', 76.5, 33, 3, 'idle'], ['female-a', 69.6, 27.4, 1.5, 'idle'], ['male-c', 62, 24.6, 0, 'idle'], ['female-c', 82.4, 30, -1.5, 'emote-yes'], ['male-e', 64, 14.4, 3.1, 'idle'], ['female-d', 19.4, 14.3, 3.1, 'idle']]
  .map(([n, x, z, r, k]) => { const g = orang(n, x, z, r); g.main(k); g.X.update(Math.random() * 3); P.bulat.push([x, z, .22]); return g; });

// ===== YANG BERGERAK: mobil, trem, perahu, kincir =====
const gerak = [];
const benda = (n, s, o = {}) => { const g = new THREE.Group(), b = N.benda(n, { s, ...o }, true); g.add(b); Sc.add(g); return g; };
// mobil berkeliling blok kota, di lajur kiri
const keliling = (x1, z1, x2, z2) => [[x1, z1], [x1, z2], [x2, z2], [x2, z1]];
[['taxi', keliling(56.3, 14.3, 68.7, 26.7), 0], ['sedan', keliling(68.3, 25.3, 81.7, 37.7), .3], ['van', keliling(80.3, 14.3, 88.7, 26.7), .6], ['suv', keliling(56.3, 25.3, 68.7, 37.7), .5], ['delivery', keliling(68.3, 14.3, 81.7, 26.7), .8], ['firetruck', keliling(56.3, 14.3, 88.7, 37.7), .1]].forEach(([n, rute, awal]) => {
  const g = benda('mobil/' + n, .42); let pj = 0; const sg = rute.map((a, i) => { const b = rute[(i + 1) % rute.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); pj += d; return [a, b, d]; }); let s = awal * pj;
  gerak.push((dt) => { s = (s + dt * 2.6) % pj; let t = s; for (const [a, b, d] of sg) { if (t <= d) { const k = t / d; g.position.set(a[0] + (b[0] - a[0]) * k, .07, a[1] + (b[1] - a[1]) * k); g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); g.pos = [g.position.x, g.position.z]; break; } t -= d; } });
});
// trem bolak-balik antara stasiun desa dan stasiun kota
{ const g = benda('kereta/train-tram-classic', .42, { r: PI / 2 }); let t = 0; gerak.push((dt) => { t += dt; const k = (1 - Math.cos(Math.min(1, (t % 34) / 13) * PI)) / 2, maju = t % 68 < 34; g.position.set(P.REL.x1 + 2 + (P.REL.x2 - P.REL.x1 - 4) * (maju ? k : 1 - k), .1, P.REL.z); }); }
// perahu di teluk dan danau
[['kapal/boat-sail-a', 80, 71, .3, 1], ['kapal/boat-sail-b', 68, 73, .3, 2.2], ['kapal/boat-fishing-small', 77.3, 67.2, .32, 0], ['laut/ship-small', 62, 76, .16, 4], ['kapal/boat-speed-a', 71, 66.6, .3, 0], ['kapal/buoy', 84, 68, .35, 0]].forEach(([n, x, z, s, kel], i) => {
  const g = benda(n, s); g.position.set(x, -.1, z); g.rotation.y = i * 1.1; gerak.push((dt, t) => { g.position.y = -.1 + Math.sin(t * 1.3 + i) * .025; g.rotation.z = Math.sin(t * .9 + i) * .04; if (kel) { g.position.x = x + Math.sin(t * .07 + i) * kel * 2.2; g.rotation.y = Math.cos(t * .07 + i) > 0 ? PI / 2 : -PI / 2; } });
});
if (P.putar) for (const [n, x, y, z, s, sumbu, laju] of P.putar) { const g = benda(n, s); g.position.set(x, y, z); gerak.push((dt) => { g.rotation[sumbu] += dt * laju; }); }
// koin untuk dikumpulkan, cikal bakal hadiah misi
const koin = []; for (const [x, z] of [[24, 36], [24, 43], [30, 47], [40, 47], [52, 47], [62, 50], [68, 44], [68, 40], [74, 60], [74, 68], [45, 25], [36, 25], [13, 32], [24, 16], [74.5, 33], [69.5, 20], [81.5, 31], [57, 60]]) { const g = benda('main/coin-gold', .5); g.position.set(x, .35, z); koin.push(g); }
let dapat = 0;

// ===== KENDALI =====
const tombol = {}, tuas = { x: 0, z: 0, id: null }; let rute = null;
addEventListener('keydown', (e) => { tombol[e.key.toLowerCase()] = 1; rute = null; }); addEventListener('keyup', (e) => { tombol[e.key.toLowerCase()] = 0; });
const mendatar = () => innerWidth > innerHeight, elTuas = $('#tuas'), pentol = elTuas.firstElementChild;
const sinar = new THREE.Raycaster(), lantai = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), titik = new THREE.Vector3(), tanda = new THREE.Mesh(new THREE.RingGeometry(.22, .32, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false })); tanda.visible = false; Sc.add(tanda);
const tuju = (cx, cy) => { sinar.setFromCamera({ x: cx / innerWidth * 2 - 1, y: -cy / innerHeight * 2 + 1 }, cam); if (!sinar.ray.intersectPlane(lantai, titik)) return; const r = P.cari(aku.position.x, aku.position.z, titik.x / S, titik.z / S); if (r && r.length) { rute = r; const a = r[r.length - 1]; tanda.position.set(a[0], P.y(a[0], a[1]) + .03, a[1]); tanda.visible = true; } };
const kanvas = $('#layar');
kanvas.addEventListener('pointerdown', (e) => {
  if (sentuh && mendatar() && e.clientX < innerWidth * .45) { tuas.id = e.pointerId; tuas.cx = e.clientX; tuas.cy = e.clientY; elTuas.style.cssText = `display:block;left:${e.clientX - 66}px;top:${e.clientY - 66}px;bottom:auto`; rute = null; return; }
  tuju(e.clientX, e.clientY);
});
addEventListener('pointermove', (e) => { if (e.pointerId !== tuas.id) return; let x = (e.clientX - tuas.cx) / 52, y = (e.clientY - tuas.cy) / 52; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } tuas.x = x; tuas.z = y; pentol.style.transform = `translate(${x * 40}px,${y * 40}px)`; });
const lepas = (e) => { if (e.pointerId !== tuas.id) return; tuas.id = null; tuas.x = tuas.z = 0; pentol.style.transform = ''; elTuas.style.cssText = sentuh && mendatar() ? 'display:block' : ''; };
addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
const petunjuk = $('#petunjuk');
let tajam = +q.get('dpr') || 1.5;
const tata = () => { R.setPixelRatio(Math.min(devicePixelRatio || 1, tajam)); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 56 : 44; cam.updateProjectionMatrix(); elTuas.style.cssText = sentuh && mendatar() ? 'display:block' : ''; petunjuk.textContent = !sentuh ? 'Jalan: tombol panah atau WASD, atau klik tujuan' : mendatar() ? 'Geser jempol kiri untuk berjalan' : 'Sentuh tempat tujuan untuk berjalan'; };
addEventListener('resize', tata); tata(); setTimeout(() => { petunjuk.style.opacity = 0; }, 9000);

// ===== DENAH KECIL =====
const WARNA = { a: '#57BDE3', r: '#8FD694', p: '#E8C58C', s: '#F6DFA6', b: '#EFE2C8', k: '#D5D2CB', j: '#8D93A0' };
P.gambarDenah = (cv, k) => { const c = cv.getContext('2d'); cv.width = P.L * k; cv.height = P.T * k; for (let z = 0; z < P.T; z++) for (let x = 0; x < P.L; x++) { const i = z * P.L + x, t = P.tanah[i]; c.fillStyle = P.tinggi[i] ? '#9AA7A0' : P.jembatan[i] ? '#B9824F' : t !== 'a' && (P.padat[i] & 1) ? (x > 54 && z < 40 ? '#F39A76' : '#D9604C') : t === 'r' && P.padat[i] & 2 ? '#5FB870' : WARNA[t]; c.fillRect(x * k, z * k, k, k); } c.fillStyle = '#6B5744'; c.fillRect((P.REL.x1 - 2) * k, (P.REL.z + .35) * k, (P.REL.x2 - P.REL.x1 + 5) * k, k * .3); };
const dasarDenah = document.createElement('canvas'); P.gambarDenah(dasarDenah, 3); const cvD = $('#denah'), cD = cvD.getContext('2d');
const denah = () => { cD.drawImage(dasarDenah, 0, 0, 300, 240); cD.fillStyle = '#fff'; cD.strokeStyle = '#3b3024'; cD.lineWidth = 3; cD.beginPath(); cD.arc(aku.position.x * 3, aku.position.z * 3, 6, 0, 7); cD.fill(); cD.stroke(); };

// ===== PUTARAN =====
// Kamera sama dengan game lama: dari belakang tokoh, menghadap utara (angka di G.K.KAMERA).
const JAUH = +q.get('jauh') || 1, cp = V(), cl = V(), look = V(), hadap = { r: aku.rotation.y }; let lalu = performance.now(), waktu = 0, namaDaerah = '', hitung = 0, awal = true;
const langkah = (dt) => {
  let vx = (tombol.arrowright || tombol.d ? 1 : 0) - (tombol.arrowleft || tombol.a ? 1 : 0) + tuas.x, vz = (tombol.arrowdown || tombol.s ? 1 : 0) - (tombol.arrowup || tombol.w ? 1 : 0) + tuas.z;
  if (vx || vz) { rute = null; tanda.visible = false; }
  else if (rute) { while (rute.length && Math.hypot(rute[0][0] - aku.position.x, rute[0][1] - aku.position.z) < .18) rute.shift(); if (rute.length) { vx = rute[0][0] - aku.position.x; vz = rute[0][1] - aku.position.z; const d = Math.hypot(vx, vz); vx /= d; vz /= d; } else { rute = null; tanda.visible = false; } }
  const kuat = Math.min(1, Math.hypot(vx, vz));
  if (kuat > .08) {
    const laju = G.K.JALAN / S * (kuat > .85 ? 1 : .6) * dt, x = aku.position.x, z = aku.position.z, nx = x + vx / kuat * laju, nz = z + vz / kuat * laju;
    const [gx, gz] = P.geser(nx, nz); if (P.bolehDi(gx, gz)) aku.position.set(gx, aku.position.y, gz); else if (P.bolehDi(gx, z)) aku.position.x = gx; else if (P.bolehDi(x, gz)) aku.position.z = gz;
    let s = Math.atan2(vx, vz) - hadap.r; s = Math.atan2(Math.sin(s), Math.cos(s)); hadap.r += s * Math.min(1, dt * 12); aku.rotation.y = hadap.r; aku.main(kuat > .85 ? 'sprint' : 'walk');
  } else aku.main('idle');
  aku.position.y += (P.y(aku.position.x, aku.position.z) - aku.position.y) * Math.min(1, dt * 14);
};
// Kalau HP kewalahan, ketajaman layar diturunkan dulu, lalu bayangan dimatikan (cara yang sama dengan game lama)
const TINGKAT = [[true, 1.5], [true, 1.15], [false, 1]], UK = { n: 0, t: 0, berat: 0 }; let tingkat = 0;
const nilaiLancar = (raw) => { if (q.has('foto') || raw > .25) return; UK.n++; UK.t += raw; if (UK.t < 2) return; const r = UK.t / UK.n; UK.n = UK.t = 0; if (r < 1 / 45) { UK.berat = 0; return; } if (++UK.berat < 2 || tingkat === TINGKAT.length - 1) return; UK.berat = 0; tingkat++; tajam = TINGKAT[tingkat][1]; if (R.shadowMap.enabled !== TINGKAT[tingkat][0]) { R.shadowMap.enabled = TINGKAT[tingkat][0]; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); } tata(); };
const bingkai = (kini) => {
  const raw = (kini - lalu) / 1000, dt = Math.min(.05, raw); lalu = kini; waktu += dt; G.t = waktu; nilaiLancar(raw);
  langkah(dt); aku.X.update(dt);
  for (const g of warga) if (Math.abs(g.position.x - aku.position.x) < 14 && g.position.z - aku.position.z < 5 && g.position.z - aku.position.z > -26) g.X.update(dt);
  for (const f of gerak) f(dt, waktu);
  for (const k of koin) if (k.visible) { k.rotation.y += dt * 2.4; if (Math.hypot(k.position.x - aku.position.x, k.position.z - aku.position.z) < .55) { k.visible = false; dapat++; namaDaerah = ''; } }
  const X = aku.position.x * S, Z = aku.position.z * S, k = (cam.aspect < 1 ? 1.18 : 1) * JAUH, a = awal ? 1 : 1 - Math.exp(-dt * 4.5); awal = false;
  cp.set(X, G.K.KAMERA.y * k, Z + G.K.KAMERA.z * k); cl.set(X, 1.1, Z - 1.6); cam.position.lerp(cp, a); look.lerp(cl, a); cam.lookAt(look);
  G.tikLangit(0, 0, false); sun.position.copy(G.arahSurya).add(look).setY(G.arahSurya.y); sun.target.position.copy(look); G.pl.position.set(X, 0, Z);
  // petak yang terlalu jauh (di balik kabut) atau di belakang kamera tidak digambar
  for (const g of petak) { const dx = g.pusat[0] - aku.position.x, dz = g.pusat[1] - aku.position.z; g.visible = Math.abs(dx) < 31 * JAUH && dz < 10 * JAUH && dz > -35; }
  if (hitung++ % 12 === 0) { const d = P.daerah(aku.position.x, aku.position.z).n + (dapat ? '  ·  ' + dapat + ' koin' : ''); if (d !== namaDaerah) $('#daerah').textContent = namaDaerah = d; denah(); }
  G.gambar(dt); requestAnimationFrame(bingkai);
};
G.mutu = 1; // tanpa motion blur
$('#muat').remove(); requestAnimationFrame(bingkai);
window.GAME = { aku, R, info: () => R.info.render, pindah: (x, z) => { aku.position.set(x, 0, z); awal = true; rute = null; } };
}
