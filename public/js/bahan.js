'use strict';
// Bahan PBR: tekstur kayu, batu, rumput, genting, dan lainnya dihitung sekali saat game dibuka, tanpa berkas gambar.
// Semuanya disimpan dalam satu larik tekstur, jadi satu mesh besar tetap bisa memuat banyak bahan sekaligus.
{
const { TM, LAMP, R } = G;
const N = 256; // ukuran tiap tekstur (piksel)
// urutan bahan = nomor lapisan di larik tekstur. ulang: berapa kali tekstur berulang tiap satuan panjang
const BAHAN = G.BAHAN = { polos: 0, rumput: 1, tanah: 2, kayu: 3, batu: 4, daun: 5, genting: 6, plester: 7, air: 8, logam: 9,
  licin: 10, bulu: 11, bintik: 12, cincin: 13, butir: 14, urat: 15, belang: 16, // kulit buah dan sayur, lihat panen.js
  sisik: 17, sirip: 18, // ikan, lihat ikan.js
  kulitkayu: 19, ujung: 20, papan: 21, susun: 22 }; // kayu dan batu, lihat juga kayubatu.js
G.ULANG = [.5, .5, .4, .7, .4, .8, .42, .5, .22, .8, 2, 3, 2, 2, 2, 2, 2, 2, 2, .8, 1, .7, .7];

// ===== WARNA -> BAHAN =====
// Potongan yang tidak menyebut bahannya (o.m di p()) dikenali dari warnanya.
const PETA = {};
const daftar = (m, s) => s.split(' ').forEach((c) => { PETA['#' + c] = m; });
daftar(BAHAN.kayu, '8A5220 8A5A34 C98443 A8703C 6B4A2A E8C898 6B3F1A C77B4A E9D3AE 7F5230 946340 7A5030 5E4024 C9B46A');
daftar(BAHAN.susun, 'BDB3A4 9A8F84 7F756B');
daftar(BAHAN.batu, 'A8A195 C9C2B4 8F887C 9A9488 8F897D B5AC9C A8A297 857F74 4A3F38 554840 B5AFA3 D9D2C4');
daftar(BAHAN.air, '5EC1DE 4FB3D9 BFE3F2 A9D6EA 6FB4CF 7FD0E8 9EE0E8 B9E8EE');
daftar(BAHAN.tanah, 'B07A4A 7A5230 EBCF97 E3D6BC D9CDA0 F3E0A8 EDE6D2 F0DBAE D9B97E E2C48C CFC3AC E6EAEA C2B69E D9CEB8 EAD398 F8EABB 6B5A4C 5E5248 52474A 4E4239');
daftar(BAHAN.rumput, '8CCB5E 7EBE52 9AD66B 7FC455 72B74B 8ECF62 B9B65E AAA853 C9C46E');
daftar(BAHAN.plester, 'EEF5F7 DDEAEE');
daftar(BAHAN.logam, '5A5560 5A4A40 C97A3A E6EAF0');
G.bahanWarna = (c) => PETA[c] || 0;

// ===== MENGHITUNG TEKSTUR =====
// derau yang tepinya bersambung: berulang tiap P kotak
function petaDerau(P, Q, s) {
  const r = G.acakan(s), t = Float32Array.from({ length: P * Q }, () => r());
  return (x, y) => { x *= P; y *= Q; const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), i = ((X % P) + P) % P, j = ((Y % Q) + Q) % Q, k = (i + 1) % P, l = (j + 1) % Q; return (t[j * P + i] * (1 - a) + t[j * P + k] * a) * (1 - b) + (t[l * P + i] * (1 - a) + t[l * P + k] * a) * b; };
}
// sel: jarak ke titik terdekat dan nomor acak titik itu (untuk helai daun dan kerikil)
function petaSel(P, s) {
  const r = G.acakan(s), t = Array.from({ length: P * P }, () => [r(), r(), r()]);
  return (x, y) => { x *= P; y *= P; const X = Math.floor(x), Y = Math.floor(y); let d = 9, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = t[(Y + j + P) % P * P + (X + i + P) % P], a = X + i + c[0] - x, b = Y + j + c[1] - y, k = a * a + b * b; if (k < d) { d = k; n = c[2]; } } return [Math.sqrt(d), n]; };
}
// pecahan: jarak ke retakan terdekat (0 tepat di retakan) dan nomor acak pecahannya
function petaPecah(P, Q, s) {
  const r = G.acakan(s), t = Array.from({ length: P * Q }, () => [r(), r(), r()]);
  return (x, y) => { x *= P; y *= Q; const X = Math.floor(x), Y = Math.floor(y); let d = 9, e = 9, n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = t[(((Y + j) % Q) + Q) % Q * P + (((X + i) % P) + P) % P], p = X + i + c[0] - x, q = Y + j + c[1] - y, k = p * p + q * q; if (k < d) { e = d; d = k; n = c[2]; } else if (k < e) e = k; } return [Math.sqrt(e) - Math.sqrt(d), n]; };
}
// tiap bahan memberi [tinggi, kekasaran, terang] di titik (u, v). terang .5 = warna asli. kuat: sedalam apa lekuknya
// derau yang sering dipakai dihitung sekali untuk tiap piksel, lalu tinggal dibaca: jauh lebih cepat saat memuat
function tabel(f) {
  const t = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) t[y * N + x] = f(x / N, y / N);
  return (u, v) => t[((v * N + .5) & (N - 1)) * N + ((u * N + .5) & (N - 1))];
}
function resep() {
  const a = tabel(petaDerau(6, 6, 1)), b = tabel(petaDerau(16, 16, 2)), c = tabel(petaDerau(48, 48, 3)), helai = petaDerau(64, 14, 4), kerikil = petaSel(11, 7), daun = petaSel(9, 8), gores = petaDerau(4, 90, 10), pori = tabel(petaDerau(90, 90, 11)), noda = petaSel(14, 12), lingkar = petaDerau(6, 26, 13), goyang = petaDerau(4, 12, 14);
  const PI2 = Math.PI * 2, pecah = petaPecah(4, 4, 15), kulit = petaPecah(9, 3, 16), gurat = petaDerau(70, 10, 17), halusan = petaDerau(5, 90, 18), alur = petaDerau(3, 6, 6), MATA = [[.28, .36], [.77, .81]];
  const halus = (p, q, x) => { const k = Math.max(0, Math.min(1, (x - p) / (q - p))); return k * k * (3 - 2 * k); };
  // serat kayu memanjang ke arah u: garis lingkar tahun yang membelok di sekitar mata kayu, ditambah serat halus
  const serat = (u, v) => {
    let w = v + (alur(u, v) - .5) * .13, m = 0;
    for (const [x, y] of MATA) { let e = u - x, f = v - y; e -= Math.round(e); f -= Math.round(f); const d = Math.hypot(e * .5, f) / .055; w -= f * .85 * Math.exp(-d * d * .4); m = Math.max(m, Math.exp(-Math.pow(d * 2.2, 4))); }
    const k = w * 9, g = Math.pow(k - Math.floor(k), 2.4), s = halusan(u, v), t = halusan(u * 2 + .4, v * 2 + .3); return [s * .5 + t * .2 - g * .35 - m * .4, .7 + s * .16, .36 + s * .2 + t * .08 - g * .16 - m * .2];
  };
  return [
    [.4, (u, v) => { const k = c(u, v); return [k * .3, .72, .47 + k * .06]; }],
    [2.2, (u, v) => { const k = helai(u, v) * .6 + helai(u + .37, v * 2 + .2) * .4, l = a(u, v); return [k, .92, .18 + k * .5 + l * .14]; }],
    [1.6, (u, v) => { const [d, n] = kerikil(u, v), k = Math.max(0, 1 - d / (.2 + n * .22)) * (n > .55 ? 1 : 0), l = a(u, v) * .5 + b(u, v) * .3 + c(u, v) * .2; return [l * .8 + Math.sqrt(k) * .6, .95 - k * .2, .28 + l * .4 + k * .14]; }],
    [1.5, (u, v) => serat(u, v)],
    [3.2, (u, v) => { const l = a(u, v) * .42 + b(u, v) * .3 + c(u, v) * .18 + pori(u, v) * .1, [e] = pecah(u + b(u, v) * .05, v + b(v, u) * .05), k = Math.max(0, 1 - e * 14) * halus(.42, .6, a(v, u)), m = pori(v, u), n = c(v, u); return [l * 1.3 - k * .5, .82 + l * .14, .12 + l * .62 - k * .2 - halus(.76, .9, m) * .12 + halus(.8, .95, n) * .1]; }],
    [1.9, (u, v) => { const [d, n] = daun(u, v), [e, m] = daun(u * 2 + .3, v * 2 + .1); return [(1 - d) * .8 + (1 - e) * .5, .68 + n * .15, .12 + n * .3 + m * .2 + (1 - d) * .2]; }],
    [4, (u, v) => { const y = v * 5, j = Math.floor(y), x = u * 6 + (j % 2) * .5, i = Math.floor(x), f = x - i, g = y - j, l = Math.sin(f * Math.PI), n = G.derau(((i % 6) + 6) % 6 * 3.7, j * 5.1, 0, 12); return [Math.sqrt(l) * .7 + (1 - g) * .9, .62 + c(u, v) * .2, .26 + l * .16 + n * .16 + (g > .1 ? .08 : -.1)]; }],
    [1.3, (u, v) => { const l = b(u, v) * .5 + c(u, v) * .5; return [l * .7 + a(u, v) * .4, .9, .4 + l * .14 + a(u, v) * .06]; }],
    [1.5, (u, v) => { const k = Math.sin((u * 3 + v * 2 + a(u, v) * .7) * PI2) * .3 + Math.sin((u * -2 + v * 5 + a(u + .5, v) * .6) * PI2) * .25 + b(u, v) * .5; return [k, .12, .47 + k * .08]; }],
    [.8, (u, v) => { const s = gores(u, v), l = b(u, v); return [s * .4 + l * .2, .3 + s * .2, .42 + s * .16]; }],
    // licin (tomat, apel), bulu (persik), bintik (kentang, ubi), cincin (wortel, lobak), butir (jagung), urat (daun), belang (semangka)
    [.5, (u, v) => { const k = pori(u, v); return [k * .3, .24 + k * .08, .47 + b(u, v) * .06 + (k > .86 ? .1 : 0)]; }],
    [.25, (u, v) => { const k = pori(u, v); return [k * .5, 1, .46 + k * .08]; }],
    [2.2, (u, v) => { const [d, n] = noda(u, v), k = Math.max(0, 1 - d / (.12 + n * .2)), l = b(u, v) * .6 + c(u, v) * .4; return [l * .6 - k * .5, .88, .36 + l * .26 - k * .22]; }],
    [.9, (u, v) => { const k = Math.pow(1 - Math.abs(lingkar(u, v) * 2 - 1), 6); return [c(u, v) * .15 - k * .8, .58 + k * .2, .51 - k * .13 + c(u, v) * .04]; }],
    [5, (u, v) => { const x = u * 6, y = v * 5, f = x - Math.floor(x) - .5, g = y - Math.floor(y) - .5, k = Math.max(0, 1 - Math.pow(Math.abs(f * 2), 3.2)) * Math.max(0, 1 - Math.pow(Math.abs(g * 2), 3.2)); return [Math.sqrt(k), .3 + (1 - k) * .3, .2 + Math.sqrt(k) * .34]; }],
    [2.4, (u, v) => { const x = Math.abs(u - .5), y = (v - x * .9) * 7, k = Math.exp(-x * x * 1600), l = Math.exp(-Math.pow((y - Math.round(y)) * 9, 2)) * (1 - k); return [k + l * .55 + c(u, v) * .15, .62, .42 + k * .26 + l * .13 + c(u, v) * .06]; }],
    [.4, (u, v) => { const x = (u + (goyang(u, v) - .5) * .09 + (c(u, v) - .5) * .05) * 5, d = Math.abs(x - Math.round(x)), k = Math.max(0, Math.min(1, (.27 - d) * 14)); return [pori(u, v) * .2, .3, .56 - k * .5 + b(u, v) * .06]; }],
    // sisik (bertumpuk, ujung bebasnya ke arah ekor) dan sirip (jari-jari sirip)
    [2, (u, v) => { const y = v * 8, j = Math.floor(y), f = u * 8 + (j % 2) * .5, e = Math.abs(f - Math.floor(f) - .5), g = y - j, t = e * e * 2.4, h = g >= t ? g - t : g + 1 - (.5 - e) * (.5 - e) * 2.4, k = Math.max(0, 1 - h / 1.1); return [k + c(u, v) * .08, .26 + c(u, v) * .1, .3 + Math.pow(k, .5) * .24 + b(u, v) * .04]; }],
    [1.6, (u, v) => { const k = Math.pow(Math.abs(Math.cos(u * Math.PI * 9)), 6); return [k + c(u, v) * .1, .42, .42 + k * .18 + b(u, v) * .05]; }],
    // kulit kayu (retak memanjang ke arah v), ujung (lingkar tahun, pusatnya di tengah), papan (empat bilah), susun (dinding batu bersusun)
    [3.4, (u, v) => { const x = u + (b(u, v) - .5) * .07, [e, n] = kulit(x, v + (a(u, v) - .5) * .12), k = halus(.02, .34, e), f = gurat(u, v); return [k * (.75 + n * .25) + f * .3, .93, .1 + k * .3 + n * .1 + f * .14]; }],
    [1.4, (u, v) => { const x = u * 2 - 1, y = v * 2 - 1, d = Math.atan2(y, x), r = Math.hypot(x, y) * (1 + .05 * Math.sin(d * 3 + 1) + .03 * Math.sin(d * 5)), f = r * 7 + a(u, v) * .7, k = Math.pow(f - Math.floor(f), 1.8), s = Math.pow(Math.abs(Math.sin(d * 3.5 + 1 + b(u, v) * .5)), 90) * halus(.12, .4, r) * (1 - halus(.7, .95, r)), t = halus(.93, 1, r); return [-k * .35 - s * .9 + c(u, v) * .15, .8, .62 - k * .36 - s * .3 - t * .3 - (1 - halus(0, .1, r)) * .14 + c(u, v) * .06 - (1 - halus(.1, .55, r)) * .05]; }],
    [2.4, (u, v) => { const y = v * 4, j = Math.floor(y), g = y - j, x = u + j * .37, h = Math.min(g, 1 - g), z = Math.abs(((x % 1) + 1) % 1 - .5) * 4, k = halus(0, .05, Math.min(h, z)), [t, r, w] = serat(x, v + j * .13); return [t * .35 + k * 1.1, r, (w - .5) * .9 + .4 + (j % 4 * 7 % 4) * .035 - (1 - k) * .3]; }],
    [3.6, (u, v) => { const y = v * 5, j = Math.floor(y), x = u * 4 + (j % 5) * .43, i = Math.floor(x), n = (q) => G.derau(((q % 4) + 4) % 4 * 5.3 + .5, j * 3.7 + .5, 0, 31), l = x - i - (n(i) - .5) * .4, r = i + 1 - x + (n(i + 1) - .5) * .4, d = Math.min(Math.min(l, r) * 1.25, y - j, 1 - y + j) + (b(u, v) - .5) * .09, k = halus(.03, .17, d), w = G.derau(((i % 4) + 4) % 4 * 9.1 + .5, j * 6.3 + .5, 4, 32), t = b(u, v) * .5 + c(u, v) * .5; return [k * 1.1 + t * .5, .86 + t * .1, .12 + k * (.17 + w * .24) + t * .16]; }],
  ];
}
function hitungLarik() {
  const L = resep(), D = new Uint8Array(N * N * 4 * L.length), H = new Float32Array(N * N);
  L.forEach(([kuat, f], n) => {
    const o = n * N * N * 4;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [h, r, t] = f(x / N, y / N), i = y * N + x; H[i] = h; D[o + i * 4 + 2] = r * 255; D[o + i * 4 + 3] = Math.max(0, Math.min(1, t)) * 255; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, dx = (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) * kuat * 2, dy = (H[(y + 1) % N * N + x] - H[(y + N - 1) % N * N + x]) * kuat * 2, k = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      D[o + i * 4] = (-dx * k * .5 + .5) * 255; D[o + i * 4 + 1] = (-dy * k * .5 + .5) * 255;
    }
  });
  return D;
}
G.hitungLarik = hitungLarik; // dipanggil pekerja-tekstur.js
function buatLarik(D) {
  const t = new THREE.DataArrayTexture(D, N, N, D.length / (N * N * 4)); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}

function lapisPolos() {
  const n = G.ULANG.length, t = new THREE.DataArrayTexture(Uint8Array.from({ length: n * 4 }, (_, i) => [128, 128, 204, 128][i % 4]), 1, 1, n); t.needsUpdate = true; return t;
}
// Tekstur dihitung di proses terpisah (pekerja-tekstur.js), supaya layar awal langsung tampil dan tidak macet.
// Sampai selesai, benda memakai lapisan polos: warnanya sudah benar, hanya belum berserat.
G.teksturSiap = false;
function pasangLarik(D) { if (G.teksturSiap) return; const polos = larik.value; larik.value = buatLarik(D); polos.dispose(); G.teksturSiap = true; }
if (typeof document != 'undefined') {
  const sendiri = () => setTimeout(() => G.teksturSiap || pasangLarik(hitungLarik())); // proses terpisah tidak bisa dipakai: hitung di sini
  try { const w = new Worker('js/pekerja-tekstur.js'); w.onmessage = (e) => { w.terminate(); pasangLarik(e.data); }; w.onerror = () => { w.terminate(); sendiri(); }; } catch (e) { sendiri(); }
}

// ===== SHADER =====
// Menyisipkan tekstur PBR ke MeshStandardMaterial. mk() di inti.js mengisi atribut bahan (nomor lapisan) dan uvB.
const larik = { value: lapisPolos() }, waktu = G.waktuAir = { value: 0 };
G.pasangBahan = function (sh) {
  sh.uniforms.larik = larik; sh.uniforms.waktuAir = waktu;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float bahan; attribute vec2 uvB; varying vec2 vUvB; flat varying float vBahan;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvB = uvB; vBahan = bahan;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    precision highp sampler2DArray;
    uniform sampler2DArray larik; uniform float waktuAir; varying vec2 vUvB; flat varying float vBahan;`)
    .replace('#include <map_fragment>', `
    bool basah = vBahan > 7.5 && vBahan < 8.5;
    vec4 pbr = texture( larik, vec3( vUvB + ( basah ? vec2( waktuAir * .03, waktuAir * .012 ) : vec2( 0. ) ), vBahan ) );
    if ( basah ) pbr = mix( pbr, texture( larik, vec3( vUvB.yx * 1.7 - vec2( waktuAir * .021, waktuAir * .034 ), vBahan ) ), .5 );
    diffuseColor.rgb *= .5 + pbr.a;`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = pbr.b;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vBahan > 8.5 && vBahan < 9.5 ? .75 : 0.;')
    .replace('#include <normal_fragment_maps>', `{
      vec3 q0 = dFdx( - vViewPosition ), q1 = dFdy( - vViewPosition ); vec2 s0 = dFdx( vUvB ), s1 = dFdy( vUvB );
      vec3 a0 = cross( q1, normal ), a1 = cross( normal, q0 ), T = a0 * s0.x + a1 * s1.x, B = a0 * s0.y + a1 * s1.y;
      float m = max( dot( T, T ), dot( B, B ) ), k = m == 0. ? 0. : faceDirection / sqrt( m ); vec2 l = pbr.rg * 2. - 1.;
      normal = normalize( T * ( l.x * k ) + B * ( l.y * k ) + normal * sqrt( max( .05, 1. - dot( l, l ) ) ) );
    }`);
};
G.larikBahan = larik; // dipakai juga oleh air.js
for (const m of [TM, LAMP]) { m.onBeforeCompile = (sh) => { G.pasangBahan(sh); if (G.pasangUdara) G.pasangUdara(sh); }; m.customProgramCacheKey = () => 'bahan'; }
}
