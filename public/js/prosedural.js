'use strict';
// Bentuk prosedural: pohon, semak, batu, tebing, bukit, tepi air, jalan, dan rumput dihitung dari rumus dan sebuah benih.
// Benih yang sama selalu memberi bentuk yang sama, jadi semua pemain melihat pohon dan batu yang sama,
// dan sebuah pohon tetap pohon yang sama walau musim berganti (hanya warnanya yang berubah).
{
const { PI, clamp, V, p } = G;
// nomor bahan PBR (lihat bahan.js)
const RUMPUT = 1, BATU = 4, DAUN = 5, KULITKAYU = { m: 19 };

// ===== ACAK DAN DERAU =====
// bilangan acak 0..1 dari empat bilangan bulat (hitungan bulat, jadi hasilnya sama di semua perangkat)
function cincang(x, y, z, s) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 16), 2246822519); return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
// benih dari letak (x, z) sebuah benda
const benih = (x, z = 0) => Math.floor(cincang(Math.round(x * 10), Math.round(z * 10), 7, 11) * 1e9);
// pembuat bilangan acak dengan benih (mulberry32). r() memberi 0..1, r(a, b) memberi a..b
function acakan(s) {
  s |= 0;
  return (a = 0, b = 1) => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); };
}
// derau halus 0..1: nilai acak di titik bulat, disambung dengan mulus
const mulus = (t) => t * t * (3 - 2 * t), campur = (a, b, t) => a + (b - a) * t;
function derau(x, y, z, s) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = mulus(x - X), v = mulus(y - Y), w = mulus(z - Z);
  const baris = (j, k) => campur(cincang(X, Y + j, Z + k, s), cincang(X + 1, Y + j, Z + k, s), u);
  return campur(campur(baris(0, 0), baris(1, 0), v), campur(baris(0, 1), baris(1, 1), v), w);
}
// derau bertumpuk: bentuk besar ditambah rincian yang makin kecil, tetap 0..1
function lapis(x, y, s, n = 3) { let a = 1, h = 0, j = 0; for (let i = 0; i < n; i++) { h += a * derau(x, y, i * 7.3, s + i); j += a; x *= 2.03; y *= 2.03; a *= .5; } return h / j; }
const naik = (a, b, x) => mulus(clamp((x - a) / (b - a), 0, 1));

// ===== PEMBUAT BENTUK =====
const warna = {}, W = (c) => warna[c] || (warna[c] = new THREE.Color(c));
function bentuk(P, N, C) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); // tanpa N: bersegi, tiap sisi datar
  if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
// lembaran bersegi dari kisi titik(i, j). j bertambah ke atas lalu ke belakang. warnai(x, y, z, ny): warna tiap segitiga
function lembar(nx, ny, titik, warnai) {
  const T = [], Q = [], C = [], a = V(), b = V(), c = V();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) T.push(titik(i, j));
  const segi = (...t) => {
    a.set(...t[0]); b.set(...t[1]); c.set(...t[2]); const y = (a.y + b.y + c.y) / 3, x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3;
    b.sub(a); c.sub(a); b.cross(c).normalize(); const k = W(warnai(x, y, z, b.y)); for (const v of t) { Q.push(...v); C.push(k.r, k.g, k.b); }
  };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, m = k + nx + 1; segi(T[k], T[k + 1], T[m + 1]); segi(T[k], T[m + 1], T[m]); }
  return bentuk(Q, null, C);
}
// bidang datar menghadap ke atas dari daftar segitiga [[x, y, z] x 3]
function datar(S3) {
  const P = [], N = [];
  for (let [a, b, c] of S3) { if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]; for (const v of [a, b, c]) { P.push(...v); N.push(0, 1, 0); } }
  return bentuk(P, N);
}
// lingkaran atau lonjong dengan tepi berkelok. amp: sejauh apa tepinya keluar-masuk, lereng: lebar pinggir yang menurun ke tanah
function cakram(rx, rz, s, { amp = .5, n = 48, lereng = 0, tinggi = .16, kelok = 2.2 } = {}) {
  const T = [], tepi = (i, l) => { const a = i % n / n * PI * 2, c = Math.cos(a), d = Math.sin(a), k = (derau(c * kelok + 9, d * kelok + 9, 0, s) * 2 - 1) * amp + l; return [c * (rx + k), l ? -tinggi : 0, d * (rz + k)]; };
  for (let i = 0; i < n; i++) { const a = tepi(i, 0), b = tepi(i + 1, 0); T.push([[0, 0, 0], a, b]); if (lereng) { const c = tepi(i, lereng), d = tepi(i + 1, lereng); T.push([a, c, d], [a, d, b]); } }
  return datar(T);
}
// pita berkelok untuk jalan dan sungai: w x d seperti bidang biasa, memanjang ke sisi yang lebih panjang. ujung: panjang ujungnya yang membulat
function pita(w, d, s, { amp = .16, ujung = .5, rapat = 1 } = {}) {
  const X = w >= d, L = (X ? w : d) / 2, h = (X ? d : w) / 2, n = Math.max(2, Math.ceil(L * 2 / rapat)), T = [], S = [];
  const taruh = (u, a, b) => S.push([[u, b], [u, a]].map(([m, k]) => (X ? [m, 0, k] : [k, 0, m])));
  if (ujung) for (const k of [1, .7, .35]) taruh(-L - ujung * k, -h * Math.sqrt(1 - k * k), h * Math.sqrt(1 - k * k));
  for (let i = 0; i <= n; i++) { const u = -L + L * 2 * i / n; taruh(u, -h - (derau(u * .55, 3, 0, s) * 2 - 1) * amp, h + (derau(u * .55, 8, 0, s) * 2 - 1) * amp); }
  if (ujung) for (const k of [.35, .7, 1]) taruh(L + ujung * k, -h * Math.sqrt(1 - k * k), h * Math.sqrt(1 - k * k));
  for (let i = 1; i < S.length; i++) { const [a, b] = S[i - 1], [c, e] = S[i]; T.push([a, b, e], [a, e, c]); }
  return datar(T);
}

// ===== TUMBUHAN =====
// gumpalan daun: bola yang permukaannya digelembungkan derau, bagian bawahnya lebih gelap.
// Hanya beberapa cetakan yang dihitung; tiap pohon memutar dan memperbesarnya sendiri, supaya area cepat dibangun di HP.
const cetakan = {};
function gumpal(i, rinci = 2) {
  const kunci = i % 8 + '-' + rinci; if (cetakan[kunci]) return cetakan[kunci];
  const g = new THREE.IcosahedronGeometry(1, rinci), P = g.attributes.position.array, N = [], C = [], a = V(), t = V(), u = V(), q = V(), r = V();
  const kulit = (v, o) => { const k = derau(v.x * 1.7 + 5, v.y * 1.7 + 5, v.z * 1.7 + 5, 40 + i % 8); return o.copy(v).multiplyScalar(.8 + .4 * k); };
  for (let n = 0; n < P.length; n += 3) {
    a.set(P[n], P[n + 1], P[n + 2]).normalize(); t.set(-a.z, 0, a.x); if (t.lengthSq() < .01) t.set(1, 0, 0); t.normalize(); u.crossVectors(a, t);
    const o = kulit(a, V()); q.copy(a).addScaledVector(t, .08).normalize(); kulit(q, q).sub(o); r.copy(a).addScaledVector(u, .08).normalize(); kulit(r, r).sub(o);
    q.cross(r).normalize(); if (q.dot(a) < 0) q.negate(); N.push(q.x, q.y, q.z); P[n] = o.x; P[n + 1] = o.y; P[n + 2] = o.z;
    const k = .84 + .18 * naik(-.7, .5, o.y); C.push(k, k, k);
  }
  return (cetakan[kunci] = bentuk([...P], N, C));
}
// batang meruncing yang melewati titik-titik, dengan jari-jari di tiap titik
function batang(titik, jari, s = 7) {
  // tekstur melingkari batang (u) dan memanjang mengikutinya (v), tanpa sambungan
  const U = [], putaran = Math.max(1, Math.round(Math.max(...jari) * 5)), jauh = [0]; for (let i = 1; i < titik.length; i++) jauh.push(jauh[i - 1] + Math.hypot(...titik[i].map((v, k) => v - titik[i - 1][k])) * .8);
  const P = [], N = [], R = titik.map((c, i) => {
    const t = V(...titik[Math.min(i + 1, titik.length - 1)]).sub(V(...titik[Math.max(i - 1, 0)])).normalize(), u = V().crossVectors(t, Math.abs(t.z) > .9 ? V(1, 0, 0) : V(0, 0, 1)).normalize(), v = V().crossVectors(t, u);
    return Array.from({ length: s }, (_, k) => { const a = k / s * PI * 2, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); return [n.clone().multiplyScalar(jari[i]).add(V(...c)), n]; });
  });
  for (let i = 1; i < R.length; i++) for (let k = 0; k < s; k++) { const a = R[i - 1][k], b = R[i - 1][(k + 1) % s], c = R[i][(k + 1) % s], d = R[i][k]; for (const [q, n] of [a, b, c, a, c, d]) { P.push(q.x, q.y, q.z); N.push(n.x, n.y, n.z); }
    const e = k / s * putaran, f = (k + 1) / s * putaran, g = jauh[i - 1], h = jauh[i]; U.push(e, g, f, g, f, h, e, g, f, h, e, h); }
  return bentuk(P, N).setAttribute('uvB', new THREE.Float32BufferAttribute(U, 2));
}
const KAYU = ['#7E5B40', '#735038', '#8A664A'];
// pohon berdaun: batang melengkung, dahan mengelilinginya, segumpal daun di ujung tiap dahan dan satu di puncak
function pohonDaun(c, s, musim) {
  const r = acakan(s), T = r(1.7, 2.25), mx = r(-.28, .28), mz = r(-.2, .2), kayu = KAYU[Math.floor(r(0, 3))], q = [], n = r() < .45 ? 4 : 3, a0 = r(0, PI * 2), lebar = r(.85, 1.1);
  // musim semi: sebagian pohon berbunga lebat, sebagian hijau dengan sedikit bunga
  const pekat = r(), pilih = (i) => { const k = r(); return musim == 0 ? (pekat < .4 ? (k < .75 ? c[2] : c[1]) : k < .16 ? c[2] : c[i % 2]) : c[Math.floor(k * 3)]; };
  const daun = (x, y, z, k, w) => q.push(p(gumpal(Math.floor(r(0, 8))), w, x, y, z, { s: [k, k * r(.8, .95), k], r: [0, r(0, PI * 2), 0], m: DAUN }));
  q.push(p(batang([[0, -.05, 0], [mx * .15, .25, mz * .15], [mx * .7, T * .55, mz * .7], [mx, T, mz]], [.36, .24, .19, .13], 9), kayu, 0, 0, 0, KULITKAYU));
  for (let i = 0; i < n; i++) {
    const a = a0 + i * PI * 2 / n + r(-.35, .35), j = r(.72, .95) * lebar, y = T + r(.1, .65), dy = T * r(.5, .68), x = mx + Math.cos(a) * j, z = mz + Math.sin(a) * j;
    q.push(p(batang([[mx * .8, dy, mz * .8], [(mx + x) / 2, (dy + y) / 2 - .06, (mz + z) / 2], [x, y, z]], [.12, .09, .06], 5), kayu, 0, 0, 0, KULITKAYU)); daun(x, y + .1, z, r(.72, .92), pilih(i));
  }
  daun(mx, T + r(.95, 1.3), mz, r(.95, 1.12) * lebar, pilih(n)); return q;
}
// cemara: tajuk bertingkat yang pinggirnya bergerigi dan sedikit melandai
function cemara(h, s) {
  const r = acakan(s), n = r() < .5 ? 4 : 3, tinggi = r(3.5, 4.4), miring = r(-.12, .12), gerigi = 7, q = [p(batang([[0, -.05, 0], [0, .5, 0], [miring * .4, 1.4, 0]], [.27, .2, .14]), '#6B4A34', 0, 0, 0, KULITKAYU)];
  for (let k = 0; k < n; k++) {
    const f = k / n, y = .95 + f * (tinggi - 1.4), t = (tinggi - .95) / n * 1.55, R = campur(1.28, .5, f) * r(.92, 1.08), P = [], a0 = r(0, PI);
    const tepi = (i) => { const a = a0 + i / (gerigi * 2) * PI * 2, j = R * (i % 2 ? .74 : 1); return [Math.cos(a) * j, i % 2 ? .16 : 0, Math.sin(a) * j]; };
    for (let i = 0; i < gerigi * 2; i++) { const a = tepi(i), b = tepi((i + 1) % (gerigi * 2)); P.push(0, t, 0, ...b, ...a, 0, .3, 0, ...a, ...b); }
    q.push(p(bentuk(P), h[k % 2], miring * (y / 2), y, 0, { m: DAUN }));
  }
  return q;
}
function semak(c, s) {
  const r = acakan(s), n = 2 + Math.floor(r(0, 2)), q = [];
  for (let i = 0; i < n; i++) { const k = r(.65, .95) * (i ? .8 : 1); q.push(p(gumpal(Math.floor(r(0, 8)), 1), c[Math.floor(r(0, 2))], (i - (n - 1) / 2) * r(.8, 1.05), k * .35, r(-.25, .25), { s: [k * 1.15, k * .85, k], r: [0, r(0, 6), 0], m: DAUN })); }
  return q;
}
// pohon raksasa: batang berakar, lima dahan besar, dan tajuk lebar
function pohonRaksasa(c, s) {
  const r = acakan(s), q = [p(batang([[0, -.1, 0], [.05, .8, 0], [-.1, 2.4, .1], [0, 5, 0]], [1.55, 1.1, .95, .7], 16), '#6B4C34', 0, 0, 0, KULITKAYU)];
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + r(-.3, .3), j = r(1.9, 2.4); q.push(p(batang([[Math.cos(a) * .7, 1, Math.sin(a) * .7], [Math.cos(a) * 1.4, .35, Math.sin(a) * 1.4], [Math.cos(a + .15) * j, -.05, Math.sin(a + .15) * j]], [.4, .3, .08], 7), i % 2 ? '#6B4C34' : '#5E422C', 0, 0, 0, KULITKAYU)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + r(-.2, .2), x = Math.cos(a) * 2.7, z = Math.sin(a) * 2, y = r(5, 5.9); q.push(p(batang([[0, 3, 0], [x * .5, 3.9, z * .5], [x, y, z]], [.5, .36, .2], 7), '#6B4C34', 0, 0, 0, KULITKAYU), p(gumpal(i, 4), c[i % 2], x, y + .3, z, { s: [2.5, 2, 2.3], r: [0, r(0, 6), 0], m: DAUN })); }
  q.push(p(gumpal(6, 4), c[0], 0, 7.6, 0, { s: [3, 2.4, 2.8], m: DAUN })); return q;
}

// ===== BATU =====
// bongkah batu: bola kasar yang didorong derau lalu dipapas beberapa bidang. Sisi atasnya lebih terang, rusuknya sedikit tumpul.
// c: warna [bawah, sisi, atas], rinci: makin besar makin halus bentuknya
function bongkah(R, s, c = ['#857D72', '#A39B8E', '#C6BEB0'], gepeng = .8, rinci = R > .45 ? 3 : R > .3 ? 2 : 1) {
  const r = acakan(s), g = new THREE.IcosahedronGeometry(1, rinci), P = g.attributes.position.array, Q = [], C = [], N = [], F = [], a = V(), b = V(), d = V(), f = r(0, 50), rata = {}, w = c.map(W), k = new THREE.Color();
  const papas = Array.from({ length: 5 + rinci }, () => [V(r(-1, 1), r(-.2, 1), r(-1, 1)).normalize(), r(.72, .92)]);
  for (let i = 0; i < P.length; i += 3) {
    a.set(P[i], P[i + 1], P[i + 2]).normalize(); const x = a.x, y = a.y, z = a.z; a.multiplyScalar(.82 + .36 * derau(x * 1.3 + f, y * 1.3 + 9, z * 1.3 + 9, s));
    for (const [n, j] of papas) { const k = a.dot(n) - j; if (k > 0) a.addScaledVector(n, -k); }
    if (rinci > 1) a.multiplyScalar(.965 + .07 * derau(x * 4 + f, y * 4 + 9, z * 4 + 9, s + 1));
    Q.push(a.x * R * 1.12, a.y * R * gepeng, a.z * R);
  }
  const kunci = (i) => Math.round(P[i] * 500) + ',' + Math.round(P[i + 1] * 500) + ',' + Math.round(P[i + 2] * 500);
  for (let i = 0; i < Q.length; i += 9) { a.set(Q[i], Q[i + 1], Q[i + 2]); b.set(Q[i + 3], Q[i + 4], Q[i + 5]).sub(a); d.set(Q[i + 6], Q[i + 7], Q[i + 8]).sub(a); b.cross(d).normalize(); F.push(b.clone()); for (let n = 0; n < 9; n += 3) { const q = kunci(i + n); (rata[q] = rata[q] || V()).add(b); } }
  for (let i = 0; i < Q.length; i += 3) {
    a.copy(rata[kunci(i)]).normalize().multiplyScalar(rinci > 1 ? 1.1 : .35).add(F[Math.floor(i / 9)]).normalize(); N.push(a.x, a.y, a.z);
    const t = a.y, l = .9 + .2 * derau(Q[i] / R * 2 + f, Q[i + 1] / R * 2, Q[i + 2] / R * 2, s + 2); k.copy(w[0]).lerp(w[1], naik(-.6, .15, t)).lerp(w[2], naik(.25, .85, t)).multiplyScalar(l); C.push(k.r, k.g, k.b);
  }
  return bentuk(Q, N, C);
}
// batu besar yang bisa dipalu: satu bongkah dengan dua pecahan di kakinya
function batuBesar(s) { const r = acakan(s), a = r(0, 6); return [p(bongkah(.55, s), '#FFFFFF', 0, .28, 0, { m: BATU, u: 1.7 }), ...[0, 1].map((i) => { const b = a + i * r(2, 3.6), k = r(.16, .26); return p(bongkah(k, s + i + 1), '#FFFFFF', Math.cos(b) * .5, k * .45, Math.sin(b) * .42, { m: BATU, u: 1.7 }); })]; }
// batu-batu kecil mengelilingi kolam lonjong
function batuTepi(rx, rz, n, s) { const r = acakan(s); return Array.from({ length: n }, (_, i) => { const a = (i + r(-.35, .35)) / n * PI * 2, k = r(.16, .42); return p(bongkah(k, s + i), '#FFFFFF', Math.cos(a) * rx, .08 + k * .2, Math.sin(a) * rz, { m: BATU, u: 1.7 }); }); }
// dinding batu berlapis sepanjang x1..x2, menghadap +z. Bagian terdepannya di z = 0, sisanya masuk ke belakang.
// lekuk: [x, setengah lebar, maju] bagian yang diratakan lalu dimajukan (pintu tambang) atau dimundurkan (air terjun)
function dindingBatu({ x1, x2, h, s, c, puncak, lekuk = [], ragam = 2, dalam = 4.4 }) {
  const nx = Math.ceil((x2 - x1) / 1.15), nm = 8;
  return lembar(nx, nm + 2, (i, j) => {
    const x = x1 + (x2 - x1) * i / nx + (j % 2 ? .3 : 0) * (i > 0 && i < nx ? 1 : 0), H = h + (lapis(x * .16, 2, s) * 2 - 1) * ragam + (cincang(i, 1, 0, s) - .5) * .5;
    if (j > nm) return [x, H + (derau(x * .4, j, 0, s) - .5) * .8, -1.6 - (j - nm) / 2 * dalam];
    const y = H * j / nm + (j && j < nm ? (cincang(i, j, 0, s) - .5) * .45 : 0);
    // lapisan batu: tiap undakan mundur sedikit, ditambah tonjolan tegak dan retakan
    let z = -(Math.floor(y / 1.7 + derau(x * .25, 4, 0, s) * 1.5) * .24 + derau(x * .45, y * .3, 0, s) * .95 + cincang(i, j, 3, s) * .3);
    for (const [lx, l, maju] of lekuk) { const k = 1 - naik(l, l + 1.8, Math.abs(x - lx)); z = campur(z, maju, k); }
    return [x, y, z];
  }, (x, y, z, ny) => (ny > .78 && y > h * .5 ? puncak : ny > .5 ? c[2] : c[(Math.floor(y / 1.5 + derau(x * .3, y * .3, 0, s + 5) * 1.6) + 4) % 2]));
}

// ===== PEMANDANGAN JAUH =====
// perbukitan bergelombang dengan pohon-pohon kecil, lalu pegunungan bersalju. z: tepi terdekatnya
function perbukitan(z, s, musim) {
  const hijau = musim == 3 ? ['#DDEAEE', '#EEF5F7'] : musim == 2 ? ['#B49E52', '#C2AF60'] : ['#6DB257', '#7CC163'], pucuk = musim == 3 ? ['#A9C8C4', '#DCEAF0'] : musim == 2 ? ['#D9742B', '#E8963A'] : ['#4F9A48', '#5FAE4E'];
  const tinggi = (x, d) => naik(0, 9, d) * (1.2 + 4.2 * lapis(x * .07, d * .06, s)) - .15, r = acakan(s), q = [];
  q.push(p(lembar(44, 7, (i, j) => { const x = -66 + i * 3, d = j * 2.6; return [x, tinggi(x, d), z - d]; }, (x, y) => hijau[lapis(x * .12, y * .3, s + 9) > .5 ? 1 : 0]), '#FFFFFF', 0, 0, 0, { m: musim == 3 ? 7 : RUMPUT }));
  for (let i = 0; i < 60; i++) { const x = r(-52, 52), d = r(5, 14), k = r(.8, 1.4); q.push(p(new THREE.ConeGeometry(.9 * k, 2.4 * k, 5), pucuk[i % 2], x, tinggi(x, d) + k, z - d, { m: DAUN })); }
  // punggung gunung: derau dilipat supaya puncaknya runcing
  const gunung = (x, j) => [0, .45, 1][j] * (4 + 10 * (1 - Math.abs(lapis(x * .055, 1, s + 3, 4) * 2 - 1)) ** 2 + cincang(Math.round(x), j, 0, s) * 1.6);
  q.push(p(lembar(36, 2, (i, j) => { const x = -72 + i * 4 + (j == 1 ? 1.6 : 0); return [x, gunung(x, j), z - 19 - j * 3]; }, (x, y) => (y > 9.4 ? '#EAF2F8' : cincang(Math.round(x), Math.round(y), 0, s) > .5 ? '#8FB8CF' : '#A5C9DB')), '#FFFFFF', 0, 0, 0, { m: BATU }));
  return q;
}

// ===== RUMPUT =====
// rumpun rumput pendek, berkelompok mengikuti derau. n: jumlah titik yang dicoba, boleh(x, z): tempat yang boleh ditumbuhi
function rumput(hw, hd, n, s, c, boleh) {
  const r = acakan(s), P = [], N = [], C = [];
  for (let i = 0; i < n; i++) {
    const x = r(-hw, hw), z = r(-hd, hd), k = r(.75, 1.25), a0 = r(0, PI); if (derau(x * .16, z * .16, 0, s) < .42 || !boleh(x, z)) continue;
    const w = W(c[Math.floor(r(0, c.length))]);
    for (let b = 0; b < 4; b++) { const a = a0 + b * 1.7, j = .05 * k, h = (.24 + .14 * (b % 2)) * k, cx = x + Math.cos(a) * .09, cz = z + Math.sin(a) * .06; P.push(cx - j, 0, cz, cx + j, 0, cz, cx + Math.cos(a) * .14 * k, h, cz + Math.sin(a) * .08); for (let v = 0; v < 3; v++) { N.push(0, 1, 0); C.push(w.r, w.g, w.b); } }
  }
  return P.length ? bentuk(P, N, C) : null;
}

Object.assign(G, { benih, acakan, derau, lapisDerau: lapis, cakram, pita, lembar, gumpal, batang, pohonDaun, cemara, semakP: semak, pohonRaksasa, bongkah, batuBesar, batuTepi, dindingBatu, perbukitan, rumput });
}
