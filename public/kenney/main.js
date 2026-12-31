'use strict';
// Contoh game baru: pulau dari kepingan Kenney yang bisa dijelajahi. Mekanisme (misi, level, tas) menyusul dari game lama.
{
const $ = (s) => document.querySelector(s), q = new URLSearchParams(location.search), { PI } = Math;
const sentuh = matchMedia('(pointer:coarse)').matches || q.has('sentuh');
const R = new THREE.WebGLRenderer({ canvas: $('#layar'), antialias: devicePixelRatio < 2, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('foto') });
R.setPixelRatio(Math.min(devicePixelRatio, +q.get('dpr') || 1.5));
const S = new THREE.Scene(), LANGIT = new THREE.Color('#9ED9F2'); S.background = LANGIT; S.fog = new THREE.Fog(LANGIT, 46, 78);
S.add(new THREE.HemisphereLight('#ffffff', '#BFD6C9', 1.55)); const surya = new THREE.DirectionalLight('#FFF3DD', 2.1); surya.position.set(3, 8, 5.5); S.add(surya);
const kam = new THREE.PerspectiveCamera(26, 1, 1, 220);

// laut di luar pulau
{ const g = new THREE.PlaneGeometry(600, 600).rotateX(-PI / 2), n = g.attributes.position.count, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) c.set([...P.LAUT, 255], i * 4); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); const m = new THREE.Mesh(g, N.bahan.air); m.position.set(P.L / 2, -.075, P.T / 2); S.add(m); }
const petak = P.gelar(); for (const g of petak) S.add(g);

// ===== TOKOH =====
const bayang = () => { const m = new THREE.Mesh(new THREE.CircleGeometry(.24, 16).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#1d3b2a', transparent: true, opacity: .28, depthWrite: false })); m.position.y = .012; return m; };
const orang = (n, x, z, r = 0) => { const g = N.tokoh('orang/character-' + n); g.add(bayang()); g.position.set(x, P.y(x, z), z); g.rotation.y = r; S.add(g); return g; };
const aku = orang(q.get('tokoh') || 'male-a', +q.get('x') || 27.4, +q.get('z') || 30.6, .8);
const warga = [['female-a', 23.2, 32.6, 1.2, 'idle'], ['male-c', 25.6, 29.6, -2, 'idle'], ['female-c', 21.4, 27.9, 2.4, 'idle'], ['male-e', 33, 41.6, .3, 'idle'], ['female-e', 25.3, 52.4, 0, 'sit'],
  ['male-b', 70.4, 53, 1.6, 'idle'], ['female-b', 77.4, 55, -1.6, 'idle'], ['male-d', 72.8, 55.6, .4, 'emote-yes'], ['female-d', 74, 66, 0, 'idle'], ['male-f', 66.4, 57, 1, 'sit'],
  ['female-f', 73, 29.2, 0, 'sit'], ['male-b', 76.5, 33, 3, 'idle'], ['female-a', 69.6, 27.4, 1.5, 'idle'], ['male-c', 62, 24.6, 0, 'idle'], ['female-c', 82.4, 30, -1.5, 'emote-yes'], ['male-e', 64, 14.4, 3.1, 'idle'], ['female-d', 19.4, 14.3, 3.1, 'idle']]
  .map(([n, x, z, r, k]) => { const g = orang(n, x, z, r); g.main(k); g.X.update(Math.random() * 3); P.bulat.push([x, z, .22]); return g; });

// ===== YANG BERGERAK: mobil, trem, perahu, kincir =====
const gerak = [];
const benda = (n, s, o = {}) => { const g = new THREE.Group(), b = N.benda(n, { s, ...o }); g.add(b); S.add(g); return g; };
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
const sinar = new THREE.Raycaster(), lantai = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), titik = new THREE.Vector3(), tanda = new THREE.Mesh(new THREE.RingGeometry(.22, .32, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthWrite: false })); tanda.visible = false; S.add(tanda);
const tuju = (cx, cy) => { sinar.setFromCamera({ x: cx / innerWidth * 2 - 1, y: -cy / innerHeight * 2 + 1 }, kam); if (!sinar.ray.intersectPlane(lantai, titik)) return; const r = P.cari(aku.position.x, aku.position.z, titik.x, titik.z); if (r && r.length) { rute = r; const a = r[r.length - 1]; tanda.position.set(a[0], P.y(a[0], a[1]) + .03, a[1]); tanda.visible = true; } };
const kanvas = $('#layar');
kanvas.addEventListener('pointerdown', (e) => {
  if (sentuh && mendatar() && e.clientX < innerWidth * .45) { tuas.id = e.pointerId; tuas.cx = e.clientX; tuas.cy = e.clientY; elTuas.style.cssText = `display:block;left:${e.clientX - 66}px;top:${e.clientY - 66}px;bottom:auto`; rute = null; return; }
  tuju(e.clientX, e.clientY);
});
addEventListener('pointermove', (e) => { if (e.pointerId !== tuas.id) return; let x = (e.clientX - tuas.cx) / 52, y = (e.clientY - tuas.cy) / 52; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } tuas.x = x; tuas.z = y; pentol.style.transform = `translate(${x * 40}px,${y * 40}px)`; });
const lepas = (e) => { if (e.pointerId !== tuas.id) return; tuas.id = null; tuas.x = tuas.z = 0; pentol.style.transform = ''; elTuas.style.cssText = sentuh && mendatar() ? 'display:block' : ''; };
addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
const petunjuk = $('#petunjuk');
const tata = () => { R.setSize(innerWidth, innerHeight, false); kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); elTuas.style.cssText = sentuh && mendatar() ? 'display:block' : ''; petunjuk.textContent = !sentuh ? 'Jalan: tombol panah atau WASD, atau klik tujuan' : mendatar() ? 'Geser jempol kiri untuk berjalan' : 'Sentuh tempat tujuan untuk berjalan'; };
addEventListener('resize', tata); tata(); setTimeout(() => { petunjuk.style.opacity = 0; }, 9000);

// ===== DENAH KECIL =====
const WARNA = { a: '#57BDE3', r: '#8FD694', p: '#E8C58C', s: '#F6DFA6', b: '#EFE2C8', k: '#D5D2CB', j: '#8D93A0' };
P.gambarDenah = (cv, k) => { const c = cv.getContext('2d'); cv.width = P.L * k; cv.height = P.T * k; for (let z = 0; z < P.T; z++) for (let x = 0; x < P.L; x++) { const i = z * P.L + x, t = P.tanah[i]; c.fillStyle = P.tinggi[i] ? '#9AA7A0' : P.jembatan[i] ? '#B9824F' : t !== 'a' && (P.padat[i] & 1) ? (x > 54 && z < 40 ? '#F39A76' : '#D9604C') : t === 'r' && P.padat[i] & 2 ? '#5FB870' : WARNA[t]; c.fillRect(x * k, z * k, k, k); } c.fillStyle = '#6B5744'; c.fillRect((P.REL.x1 - 2) * k, (P.REL.z + .35) * k, (P.REL.x2 - P.REL.x1 + 5) * k, k * .3); };
const dasarDenah = document.createElement('canvas'); P.gambarDenah(dasarDenah, 3); const cvD = $('#denah'), cD = cvD.getContext('2d');
const denah = () => { cD.drawImage(dasarDenah, 0, 0, 300, 240); cD.fillStyle = '#fff'; cD.strokeStyle = '#3b3024'; cD.lineWidth = 3; cD.beginPath(); cD.arc(aku.position.x * 3, aku.position.z * 3, 6, 0, 7); cD.fill(); cD.stroke(); };

// ===== PUTARAN =====
const JAUH = +q.get('jauh') || 1, arahKam = new THREE.Vector3(1, 1.18, 1).normalize(), fokus = new THREE.Vector3().copy(aku.position), hadap = { r: aku.rotation.y }; let lalu = performance.now(), waktu = 0, namaDaerah = '', hitung = 0;
const langkah = (dt) => {
  let vx = 0, vz = 0; const kn = (tombol.arrowright || tombol.d ? 1 : 0) - (tombol.arrowleft || tombol.a ? 1 : 0) + tuas.x, bw = (tombol.arrowdown || tombol.s ? 1 : 0) - (tombol.arrowup || tombol.w ? 1 : 0) + tuas.z;
  if (kn || bw) { vx = (kn + bw) * Math.SQRT1_2; vz = (bw - kn) * Math.SQRT1_2; rute = null; tanda.visible = false; }
  else if (rute) { while (rute.length && Math.hypot(rute[0][0] - aku.position.x, rute[0][1] - aku.position.z) < .18) rute.shift(); if (rute.length) { vx = rute[0][0] - aku.position.x; vz = rute[0][1] - aku.position.z; const d = Math.hypot(vx, vz); vx /= d; vz /= d; } else { rute = null; tanda.visible = false; } }
  const kuat = Math.min(1, Math.hypot(vx, vz));
  if (kuat > .08) {
    const laju = (kuat > .85 ? 3.4 : 2) * dt, x = aku.position.x, z = aku.position.z, nx = x + vx / kuat * laju * Math.min(1, kuat * 1.2), nz = z + vz / kuat * laju * Math.min(1, kuat * 1.2);
    const [gx, gz] = P.geser(nx, nz); if (P.bolehDi(gx, gz)) aku.position.set(gx, aku.position.y, gz); else if (P.bolehDi(gx, z)) aku.position.x = gx; else if (P.bolehDi(x, gz)) aku.position.z = gz;
    let s = Math.atan2(vx, vz) - hadap.r; s = Math.atan2(Math.sin(s), Math.cos(s)); hadap.r += s * Math.min(1, dt * 12); aku.rotation.y = hadap.r; aku.main(kuat > .85 ? 'sprint' : 'walk');
  } else aku.main('idle');
  aku.position.y += (P.y(aku.position.x, aku.position.z) - aku.position.y) * Math.min(1, dt * 14);
};
const bingkai = (kini) => {
  const dt = Math.min(.05, (kini - lalu) / 1000); lalu = kini; waktu += dt; N.waktu.value = waktu;
  langkah(dt); aku.X.update(dt);
  for (const g of warga) if (Math.abs(g.position.x - aku.position.x) + Math.abs(g.position.z - aku.position.z) < 26) g.X.update(dt);
  for (const f of gerak) f(dt, waktu);
  for (const k of koin) if (k.visible) { k.rotation.y += dt * 2.4; if (Math.hypot(k.position.x - aku.position.x, k.position.z - aku.position.z) < .55) { k.visible = false; dapat++; namaDaerah = ''; } }
  fokus.lerp(aku.position, Math.min(1, dt * 6)); const jarak = (kam.aspect < 1 ? 27 : 21) * JAUH; kam.position.copy(fokus).addScaledVector(arahKam, jarak); kam.lookAt(fokus.x, fokus.y + .35, fokus.z);
  S.fog.near = jarak + 16 * JAUH; S.fog.far = jarak + 44 * JAUH;
  for (const g of petak) g.visible = Math.abs(g.pusat[0] - fokus.x) < 34 * JAUH + 8 && Math.abs(g.pusat[1] - fokus.z) < 34 * JAUH + 8;
  if (hitung++ % 12 === 0) { const d = P.daerah(aku.position.x, aku.position.z).n + (dapat ? '  ·  ' + dapat + ' koin' : ''); if (d !== namaDaerah) $('#daerah').textContent = namaDaerah = d; denah(); }
  R.render(S, kam); requestAnimationFrame(bingkai);
};
$('#muat').remove(); requestAnimationFrame(bingkai);
window.GAME = { aku, R, S, kam, info: () => R.info.render, pindah: (x, z) => { aku.position.set(x, 0, z); fokus.copy(aku.position); rute = null; } };
}
