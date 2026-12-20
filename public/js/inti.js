'use strict';
// Inti permainan: layar 3D, pembuat bentuk, partikel, dan suara.
// Semua berkas di folder js/ berbagi isi lewat satu objek: G.
const G = window.G = {};
{
// ===== ANGKA TUNING =====
G.K = {
  JALAN: 5.2,                    // kecepatan jalan (satuan per detik)
  KAMERA: { y: 7.6, z: 11.5 },   // tinggi dan jarak kamera dari tokoh
  HARI_MUSIM: 8,                 // jumlah hari tiap musim
  JAM_BANGUN: 6, JAM_AKHIR: 24,  // satu hari berjalan dari pukul 06.00 sampai 24.00
  TENAGA: 100,                   // tenaga penuh
  TENAGA_BEGADANG: 60,           // tenaga pagi hari kalau tidak sempat tidur
  KOLOM: 10, BARIS: 6, JARAK: 2, // petak ladang
  MAKS_TERNAK: 8, MAKS_HIAS: 24, PALU: 4,
  LAJU_KUDA: 1.6,                // naik kuda: berapa kali lebih cepat dari jalan kaki
  ISI_PENYIRAM: [0, 12, 24, 36], // isi penyiram tiap tingkat
};
const $ = G.$ = (i) => document.getElementById(i), PI = G.PI = Math.PI;
const rnd = G.rnd = (a, b) => a + Math.random() * (b - a), clamp = G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const V = G.V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const calm = G.calm = matchMedia('(prefers-reduced-motion: reduce)');

let R;
try { R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('start').innerHTML = '<h1>Desa Kali Bening</h1><p>Perangkat ini belum bisa menampilkan 3D. Coba buka di browser atau HP lain.</p>'; throw e; }
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 1, .1, 120);
scene.background = new THREE.Color('#9BD9F0'); scene.fog = new THREE.Fog(scene.background.clone(), 26, 62);
const hemi = new THREE.HemisphereLight('#FFFFFF', '#B9A27A', 1.7), sun = new THREE.DirectionalLight('#FFF1D0', 2.3);
scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
const gm = new THREE.DataTexture(new Uint8Array([130, 200, 255]), 3, 1, THREE.RedFormat); gm.needsUpdate = true;
const TM = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm, side: THREE.DoubleSide });
const GLOW = new THREE.MeshBasicMaterial({ color: '#7FB6C9' });   // kaca jendela, menyala kuning saat malam
const LAMP = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm, emissive: '#FF3A1C', emissiveIntensity: .05 });
Object.assign(G, { R, scene, cam, hemi, sun, TM, GLOW, LAMP });

// ---- pembuat bentuk: banyak potongan digabung jadi satu mesh
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s);
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10), tor = (r, t, a = PI * 2) => new THREE.TorusGeometry(r, t, 6, 16, a);
// prisma segitiga untuk atap pelana: puncak di +x, panjang di sumbu y. Lihat gedung() di model.js.
const PRISMA = new THREE.CylinderGeometry(1, 1, 1, 3, 1, false, PI / 2).toNonIndexed(); PRISMA.computeVertexNormals();
const p = (g, c, x = 0, y = 0, z = 0, o = {}) => ({ g, c, x, y, z, r: o.r || [0, 0, 0], s: o.s || [1, 1, 1] });
// menggeser dan memperbesar sekumpulan potongan (untuk menaruh model kecil di dalam mesh besar)
const geser = (parts, x, y, z, k = 1) => parts.map((a) => ({ ...a, x: a.x * k + x, y: a.y * k + y, z: a.z * k + z, s: a.s.map((v) => v * k) }));
function mk(parts, mat = TM, sh = true) {
  const P = [], N = [], C = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  for (const a of parts) {
    const g = a.g.index ? a.g.toNonIndexed() : a.g.clone();
    m.compose(V(a.x, a.y, a.z), q.setFromEuler(new THREE.Euler(...a.r)), V(...a.s)); g.applyMatrix4(m); c.set(a.c);
    const n = g.attributes.position.count;
    for (const v of g.attributes.position.array) P.push(v);
    for (const v of g.attributes.normal.array) N.push(v);
    for (let i = 0; i < n; i++) C.push(c.r, c.g, c.b);
    g.dispose();
  }
  const B = new THREE.BufferGeometry();
  B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); B.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const o = new THREE.Mesh(B, mat); o.castShadow = o.receiveShadow = sh; return o;
}
const buang = (o) => o.traverse((a) => a.geometry && a.geometry.dispose());
Object.assign(G, { box, cyl, sph, cone, cap, tor, PRISMA, p, geser, mk, buang });

// ---- partikel
const PN = 320, pg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshBasicMaterial(), PN);
pg.frustumCulled = false; scene.add(pg);
const PS = Array.from({ length: PN }, () => ({ l: 0, p: V(), v: V(), k: 1, g: 6 })), dm = new THREE.Object3D(); let pi_ = 0;
for (let i = 0; i < PN; i++) pg.setColorAt(i, new THREE.Color('#fff'));
function part(x, y, z, vx, vy, vz, l, c, k = 1, gr = 6) { const i = pi_++ % PN, a = PS[i]; a.p.set(x, y, z); a.v.set(vx, vy, vz); a.l = a.m = l; a.k = k; a.g = gr; pg.setColorAt(i, new THREE.Color(c)); pg.instanceColor.needsUpdate = true; }
function puff(o, n, c, slow) { if (calm.matches) n = Math.min(n, 4); for (let i = 0; i < n; i++) part(o.x + rnd(-.4, .4) * (slow ? 2.6 : 1), o.y + rnd(-.2, .3), o.z + rnd(-.4, .4) * (slow ? 2.6 : 1), rnd(-2, 2) * (slow ? .4 : 1), slow ? rnd(-.5, .5) : rnd(1, 3.6), rnd(-2, 2) * (slow ? .4 : 1), slow ? 2.4 : .8, c, slow ? .8 : 1, slow ? 1.2 : 7); }
const kucur = (o) => { for (let i = 0; i < 18; i++) setTimeout(() => part(o.x + rnd(-.5, .5), 2, o.z + rnd(-.5, .5), 0, -2, 0, .5, '#5EC1DE', .8, 10), i * 35); };
function tikPartikel(d) {
  for (let i = 0; i < PN; i++) { const a = PS[i]; if (a.l > 0) { a.l -= d; a.v.y -= a.g * d; a.p.addScaledVector(a.v, d); dm.position.copy(a.p); dm.scale.setScalar(Math.max(0, a.l / a.m) * a.k); } else dm.scale.setScalar(0); dm.updateMatrix(); pg.setMatrixAt(i, dm.matrix); }
  pg.instanceMatrix.needsUpdate = true;
}
Object.assign(G, { part, puff, kucur, tikPartikel });

// ---- suara
let ac = null;
function tone(f, d = .12, type = 'sine', v = .16, to) {
  if (!window.SUARA) return;
  try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(a).connect(ac.destination); o.start(); o.stop(n + d); } catch (e) {}
}
const PEN = [294, 330, 370, 440, 494, 587, 659, 740];
const nyanyi = () => [587, 740, 880].forEach((f, i) => setTimeout(() => tone(f, .28, 'triangle', .16), i * 100));
const bunyiKoin = () => [880, 1175].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .14), i * 80));
const tolak = () => tone(200, .15, 'triangle', .15);
let mus = 0, mi = 3;
function musik(d) { mus -= d; if (mus > 0) return; mus = [.42, .42, .84, .42, 1.26][Math.floor(Math.random() * 5)]; mi = clamp(mi + Math.floor(rnd(-2, 3)), 0, 7); tone(PEN[mi], .9, 'triangle', .045); }
function ucap(x) { const s = window.speechSynthesis; if (!window.SUARA || !s) return; try { s.cancel(); const m = new SpeechSynthesisUtterance(x); m.lang = 'id-ID'; m.rate = .95; const v = s.getVoices().find((v) => /^id/i.test(v.lang)); if (v) m.voice = v; s.speak(m); } catch (e) {} }
Object.assign(G, { tone, nyanyi, bunyiKoin, tolak, musik, ucap });

// ---- angka kecil yang sering dipakai
G.num = (v, a, b, c = 0) => (Number.isFinite(v) ? clamp(v, a, b) : c);
G.bul = (v, a, b, c = 0) => Math.round(G.num(v, a, b, c));
G.larik = (x, m) => (Array.isArray(x) ? x.slice(0, m) : []);
G.baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
G.tulisL = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
// keadaan permainan yang dibaca banyak berkas
G.bermain = false; G.t = 0; G.panel = false; G.masak = false;
}
