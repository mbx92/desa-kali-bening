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
  TENAGA_BEGADANG: 80,           // tenaga pagi hari kalau tidak sempat tidur
  KOLOM: 10, BARIS: 6, JARAK: 2, // petak ladang
  MAKS_TERNAK: 8, MAKS_HIAS: 24, PALU: 4,
  // ternak (jam desa): pulang ke kandang, keluar ke padang, jeda antar-ekor, lama berjalan di ladang dan di dalam kandang
  TERNAK: { masuk: 17.5, keluar: 6.05, jeda: .05, luar: .3, dalam: .2 },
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
const TM = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide }); // teksturnya dipasang di bahan.js
const GLOW = new THREE.MeshBasicMaterial({ color: '#7FB6C9' });   // kaca jendela, menyala kuning saat malam
const LAMP = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#FF8A30', emissiveIntensity: .05 });
Object.assign(G, { R, scene, cam, hemi, sun, TM, GLOW, LAMP });

// ---- pembuat bentuk: banyak potongan digabung jadi satu mesh
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s);
const sph = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10), tor = (r, t, a = PI * 2) => new THREE.TorusGeometry(r, t, 6, 16, a);
// prisma segitiga untuk atap pelana: puncak di +x, panjang di sumbu y. Lihat gedung() di model.js.
const PRISMA = new THREE.CylinderGeometry(1, 1, 1, 3, 1, false, PI / 2).toNonIndexed(); PRISMA.computeVertexNormals();
const p = (g, c, x = 0, y = 0, z = 0, o = {}) => ({ g, c, x, y, z, r: o.r || [0, 0, 0], s: o.s || [1, 1, 1], m: o.m, u: o.u || 1 }); // m: bahan, u: pengali kerapatan teksturnya
// menggeser dan memperbesar sekumpulan potongan (untuk menaruh model kecil di dalam mesh besar)
const geser = (parts, x, y, z, k = 1) => parts.map((a) => ({ ...a, x: a.x * k + x, y: a.y * k + y, z: a.z * k + z, s: a.s.map((v) => v * k) }));
// tiap potongan juga membawa bahan PBR (a.m, atau ditebak dari warnanya) dan letak teksturnya; lihat bahan.js
function mk(parts, mat = TM, sh = true) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), gs = parts.map((a) => (a.g.index ? a.g.toNonIndexed() : a.g.clone()));
  const T = gs.reduce((n, g) => n + g.attributes.position.count, 0), P = new Float32Array(T * 3), N = new Float32Array(T * 3), C = new Float32Array(T * 3), U = new Float32Array(T * 2), M = new Float32Array(T); let k = 0;
  parts.forEach((a, i) => {
    const g = gs[i], n = g.attributes.position.count, bh = a.m == null ? G.bahanWarna(a.c) : a.m;
    if (g.attributes.uvB) U.set(g.attributes.uvB.array, k * 2); else letakTekstur(g.attributes.position.array, a, bh, U, k * 2); M.fill(bh, k, k + n);
    m.compose(V(a.x, a.y, a.z), q.setFromEuler(new THREE.Euler(...a.r)), V(...a.s)); g.applyMatrix4(m); c.set(a.c);
    P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3);
    const w = g.attributes.color; // bentuk prosedural membawa warnanya sendiri, dikalikan warna potongan
    for (let v = 0, o = k * 3; v < n; v++, o += 3) { C[o] = w ? c.r * w.getX(v) : c.r; C[o + 1] = w ? c.g * w.getY(v) : c.g; C[o + 2] = w ? c.b * w.getZ(v) : c.b; }
    k += n; g.dispose();
  });
  const B = new THREE.BufferGeometry(), isi = (n, a, u) => B.setAttribute(n, new THREE.BufferAttribute(a, u));
  isi('position', P, 3); isi('normal', N, 3); isi('color', C, 3); isi('uvB', U, 2); isi('bahan', M, 1);
  const o = new THREE.Mesh(B, mat); o.castShadow = o.receiveShadow = sh; return o;
}
// letak tekstur tiap segitiga: diproyeksikan dari sisi yang paling dihadapinya. Serat kayu dan genting mengikuti sisi terpanjang.
function letakTekstur(X, a, bh, U, k) {
  const s = a.s, ul = G.ULANG[bh] * a.u, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], gx = a.x * .37 + a.z * .19, gy = a.y * .53 + a.z * .31; let pj = -1;
  if (bh == 3 || bh == 6 || bh == 21) { for (let i = 0; i < X.length; i++) { const v = X[i] * s[i % 3]; if (v < lo[i % 3]) lo[i % 3] = v; if (v > hi[i % 3]) hi[i % 3] = v; } const u = hi.map((v, i) => v - lo[i]); pj = u.indexOf(Math.max(...u)); }
  for (let i = 0; i < X.length; i += 9, k += 6) {
    const t = (v, j) => X[i + v * 3 + j] * s[j], ax = t(1, 0) - t(0, 0), ay = t(1, 1) - t(0, 1), az = t(1, 2) - t(0, 2), bx = t(2, 0) - t(0, 0), by = t(2, 1) - t(0, 1), bz = t(2, 2) - t(0, 2);
    const nx = Math.abs(ay * bz - az * by), ny = Math.abs(az * bx - ax * bz), nz = Math.abs(ax * by - ay * bx);
    let u = nx > ny && nx > nz ? 2 : 0, w = ny >= nx && ny >= nz ? 2 : 1; if (w == pj) [u, w] = [w, u];
    for (let v = 0; v < 3; v++) { U[k + v * 2] = (t(v, u) + gx) * ul; U[k + v * 2 + 1] = (t(v, w) + gy) * ul; }
  }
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
  pg.visible = PS.some((a) => a.l > 0); if (!pg.visible) return;
  for (let i = 0; i < PN; i++) { const a = PS[i]; if (a.l > 0) { a.l -= d; a.v.y -= a.g * d; a.p.addScaledVector(a.v, d); dm.position.copy(a.p); dm.scale.setScalar(Math.max(0, a.l / a.m) * a.k); } else dm.scale.setScalar(0); dm.updateMatrix(); pg.setMatrixAt(i, dm.matrix); }
  pg.instanceMatrix.needsUpdate = true;
}
Object.assign(G, { part, puff, kucur, tikPartikel });

// ---- suara
let ac = null;
const konteks = () => { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); return ac; };
function tone(f, d = .12, type = 'sine', v = .16, to) {
  if (!window.SUARA) return;
  try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state == 'suspended') ac.resume(); const o = ac.createOscillator(), a = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); a.gain.setValueAtTime(v, n); a.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(a).connect(ac.destination); o.start(); o.stop(n + d); } catch (e) {}
}
const PEN = [294, 330, 370, 440, 494, 587, 659, 740];
const nyanyi = () => bunyi('berhasil', .4) || [587, 740, 880].forEach((f, i) => setTimeout(() => tone(f, .28, 'triangle', .16), i * 100));
// ---- Rekaman di public/audio, dibuat dengan ElevenLabs (lihat public/audio/README.md).
// Suara yang belum ada rekamannya tetap memakai nada tone() di atas, jadi daftar ini boleh bertambah sedikit demi sedikit.
const SFX = ['koin', 'cangkul', 'siram', 'petik', 'tanam', 'sabit', 'kapak', 'palu', 'bangun', 'tempa', 'pohon', 'air', 'pungut', 'makan', 'lempar', 'gigit',
  'ayam', 'domba', 'sapi', 'bebek', 'kucing', 'kuda', 'pindah', 'berhasil', 'tolak', 'rendam', 'tidur', 'pagi'];
// area -> lagu (audio/lagu) dan area -> suara suasana (audio/suasana). Malam hari semua area luar memakai lagu 'malam'.
const LAGU = { ladang: 'ladang', rumah: 'ladang', kandang: 'ladang', desa: 'ladang', ternak: 'ladang', hutan: 'alam', danau: 'alam', terjun: 'alam', gunung: 'gunung', tambang: 'gunung', pantai: 'pantai' };
const SUASANA = { pantai: 'ombak', terjun: 'airterjun' };
const VOL_LAGU = .3, VOL_SUASANA = .3, rekam = {};
const muatAudio = (f) => fetch(f).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => new Promise((ok, gagal) => konteks().decodeAudioData(b, ok, gagal)));
// Tiap rekaman kerasnya berbeda dan sering diawali hening: samakan puncaknya dan lewati heningnya, supaya bunyi tepat saat aksi
function takar(b, maks = 12) {
  const d = b.getChannelData(0); let puncak = 0, i = 0;
  for (let n = 0; n < d.length; n++) { const a = Math.abs(d[n]); if (a > puncak) puncak = a; }
  while (i < d.length && Math.abs(d[i]) < puncak * .06) i++;
  return [b, Math.max(0, i / b.sampleRate - .004), Math.min(maks, .8 / (puncak || 1))];
}
// Mainkan rekaman. Mengembalikan false kalau rekamannya tidak ada, supaya pemanggil bisa memakai nada pengganti.
function bunyi(n, v = .5, laju = 1) {
  const r = rekam[n]; if (!r) return false; if (!window.SUARA) return true;
  try { const a = konteks(), s = a.createBufferSource(), g = a.createGain(); s.buffer = r[0]; s.playbackRate.value = laju; g.gain.value = v * r[2]; s.connect(g).connect(a.destination); s.start(0, r[1]); } catch (e) {}
  return true;
}
// Layar mati atau pindah tab: suara ikut berhenti, lalu lanjut saat kembali
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
// Dimuat pada sentuhan pertama: browser baru mengizinkan suara setelah layar disentuh
addEventListener('pointerdown', () => { muatNarator(); SFX.forEach((n) => muatAudio(`audio/sfx/${n}.mp3`).then((b) => { rekam[n] = takar(b); }).catch(() => {})); }, { once: true });
const bunyiKoin = () => bunyi('koin', .4) || [880, 1175].forEach((f, i) => setTimeout(() => tone(f, .16, 'triangle', .14), i * 80));
const tolak = () => bunyi('tolak', .4) || tone(200, .15, 'triangle', .15);
// Suara panjang ada dua lapis: lagu latar (diulang dengan jeda pendek) dan suasana (hujan, ombak, jangkrik; diulang tanpa jeda).
// Area tanpa lagu, atau kalau berkasnya gagal dimuat, memakai nada acak seperti dulu.
let mus = 0, mi = 3, gPanjang = null, bisu = null;
function lapis(folder, vol, sambung) {
  let kini = null;
  const putar = (l) => {
    const a = konteks(), t = a.currentTime, p = l.b.duration, s = l.s = a.createBufferSource(), g = l.g = a.createGain();
    if (!gPanjang) { gPanjang = a.createGain(); gPanjang.connect(a.destination); bisu = null; }
    s.buffer = l.b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * l.k, t + 1.5);
    if (sambung) s.loop = true;
    else { g.gain.setValueAtTime(vol * l.k, t + p - 2.5); g.gain.linearRampToValueAtTime(0, t + p - .05); s.onended = () => { if (kini === l) setTimeout(() => { if (kini === l) putar(l); }, 1500); }; }
    s.connect(g).connect(gPanjang); s.start(t);
  };
  return {
    ganti(n) {
      if ((kini ? kini.n : '') === n) return;
      if (kini && kini.s) { const l = kini, t = ac.currentTime; l.s.onended = null; l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0, t, .3); l.s.stop(t + 1.5); }
      kini = n ? { n } : null; if (!n) return;
      const ini = kini;
      muatAudio(`audio/${folder}/${n}.mp3`).then((b) => { ini.b = b; ini.k = sambung ? takar(b, 40)[2] : 1; if (kini === ini) putar(ini); }).catch(() => { ini.gagal = 1; });
    },
    jalan: () => !!kini && !kini.gagal,
  };
}
const lapLagu = lapis('lagu', VOL_LAGU, false), lapSuasana = lapis('suasana', VOL_SUASANA, true);
// Dipanggil tiap bingkai. Suara panjang berhenti di layar awal dan saat tidur, dan mengikuti tombol suara.
function musik(d) {
  const id = G.bermain && !G.terlelap && G.kini ? G.kini.id : '', malam = (G.mal || 0) > .6, dalam = id == 'tambang';
  lapLagu.ganti(!id ? '' : malam && !dalam ? 'malam' : LAGU[id] || '');
  lapSuasana.ganti(!id || dalam ? '' : SUASANA[id] || ((G.hujanK || 0) > .5 && G.musim() != 3 ? 'hujan' : malam ? 'jangkrik' : ''));
  if (gPanjang) { const b = window.SUARA ? 1 : 0; if (b !== bisu) { bisu = b; gPanjang.gain.setTargetAtTime(b, ac.currentTime, .12); } }
  if (!id || lapLagu.jalan()) return;
  mus -= d; if (mus > 0) return; mus = [.42, .42, .84, .42, 1.26][Math.floor(Math.random() * 5)]; mi = clamp(mi + Math.floor(rnd(-2, 3)), 0, 7); tone(PEN[mi], .9, 'triangle', .045);
}
// ---- Narator: tiap kalimat punya rekaman sendiri di audio/narator (suara "Imel", ElevenLabs; daftarnya di audio/narator/kalimat.json).
// Teks gelembung dipecah per kalimat lalu rekamannya diputar berurutan. Kalimat yang belum direkam dilewati, tidak dibacakan.
const VOL_NARATOR = .9, NAR = { ada: null, siap: null, buf: new Map(), urut: 0, s: null };
const kunciNar = (x) => { x = x.toLowerCase().replace(/\s+/g, ' ').trim(); let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
// Kalimat berisi nama teman atau angka tidak bisa direkam satu per satu, jadi diucapkan dalam bentuk umumnya
const LISAN = [[/^.+ datang!$/, 'Temanku datang!'], [/^Dapat (.+) dari .+!$/, 'Dapat $1!'], [/^Ini (rumah|ladang) .+!$/, 'Ini $1 temanku!'], [/^(Koinnya|Kayunya) kurang \d+\.$/, '$1 kurang.'],
  [/^Butuh \d+ .+, kamu punya \d+\.$/, 'Bahannya belum cukup.'], [/^Padang rumputmu penuh \(.+\)\.$/, 'Padang rumputmu penuh.'], [/^Dapat \d+ (.+)!$/, 'Dapat $1!'],
  [/^Kotak kirim: \+\d+ koin\.$/, 'Ada koin dari kotak kirim!'], [/^Hari ini (Musim .+ hari ke-\d+\.)$/, '$1']];
const muatNarator = () => NAR.siap || (NAR.siap = fetch('audio/narator/daftar.json').then((r) => r.json()).then((a) => { NAR.ada = new Set(a); }).catch(() => { NAR.ada = new Set(); }));
function ambilNarator(h) {
  if (NAR.buf.has(h)) return Promise.resolve(NAR.buf.get(h));
  return muatAudio(`audio/narator/${h}.m4a`).then((b) => { NAR.buf.set(h, b); if (NAR.buf.size > 60) NAR.buf.delete(NAR.buf.keys().next().value); return b; }).catch(() => null);
}
// Membacakan teks. Panggilan baru menghentikan bacaan sebelumnya; ucap('') hanya menghentikan.
function ucap(x) {
  const ini = ++NAR.urut; if (NAR.s) { try { NAR.s.stop(); } catch (e) {} NAR.s = null; }
  if (!window.SUARA || !x) return;
  muatNarator().then(() => {
    const kal = (String(x).match(/[^.!?]+[.!?]*/g) || []).map((k) => { k = k.trim(); for (const [r, g] of LISAN) if (r.test(k)) { k = k.replace(r, g); break; } return kunciNar(k); }).filter((h) => NAR.ada.has(h));
    return Promise.all(kal.map(ambilNarator));
  }).then(async (bufs) => {
    for (const b of bufs) {
      if (ini !== NAR.urut || !window.SUARA) return; if (!b) continue;
      await new Promise((ok) => { const a = konteks(), s = NAR.s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = VOL_NARATOR; s.connect(g).connect(a.destination); s.onended = ok; s.start(); });
    }
  }).catch(() => {});
}
Object.assign(G, { tone, bunyi, nyanyi, bunyiKoin, tolak, musik, ucap });

// ---- angka kecil yang sering dipakai
G.num = (v, a, b, c = 0) => (Number.isFinite(v) ? clamp(v, a, b) : c);
G.bul = (v, a, b, c = 0) => Math.round(G.num(v, a, b, c));
G.larik = (x, m) => (Array.isArray(x) ? x.slice(0, m) : []);
G.baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
G.tulisL = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
// keadaan permainan yang dibaca banyak berkas
G.bermain = false; G.t = 0; G.panel = false; G.masak = false;
}
