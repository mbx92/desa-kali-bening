'use strict';
// Gaya grafis game lama untuk dunia Kenney.
// Berkas ini menyiapkan layar, cahaya, bayangan, dan kabut persis seperti js/inti.js, lalu index.html memuat
// js/prosedural.js, js/bahan.js (tekstur kayu, batu, rumput, genting) dan js/langit.js (langit dan udara) milik game lama apa adanya.
// Jadi bentuknya dari Kenney, tetapi "kulit" dan cahayanya sama dengan Desa Kali Bening.
const G = window.G = {};
{
const q = new URLSearchParams(location.search), PI = G.PI = Math.PI;
G.clamp = (v, a, b) => Math.max(a, Math.min(b, v)); G.rnd = (a, b) => a + Math.random() * (b - a);
const V = G.V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
G.calm = matchMedia('(prefers-reduced-motion: reduce)');
G.SKALA = 2.2; // satu kepingan Kenney = 2,2 satuan game lama, supaya tokoh setinggi tokoh lama dan angka kamera, kabut, dan tekstur lama bisa dipakai
G.K = { KAMERA: { y: 7.6, z: 11.5 }, JALAN: 5.2 };
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('layar'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('foto') });
R.shadowMap.enabled = !q.has('tanpabayang'); R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 1, .1, 120);
scene.background = new THREE.Color('#9BD9F0'); scene.fog = new THREE.Fog(scene.background.clone(), 26, 62);
const hemi = new THREE.HemisphereLight('#FFFFFF', '#B9A27A', 1.7), sun = new THREE.DirectionalLight('#FFF1D0', 2.3);
scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
const TM = new THREE.MeshStandardMaterial({ vertexColors: true }), GLOW = new THREE.MeshBasicMaterial({ color: '#7FB6C9' });
const LAMP = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#FF8A30', emissiveIntensity: .05 });
Object.assign(G, { R, scene, cam, hemi, sun, TM, GLOW, LAMP });
// yang ditanyakan langit.js kepada game: jam, musim, dan tokoh. Contoh ini selalu pukul 10 pagi di musim semi.
G.bermain = true; G.jam = +q.get('jam') || 10; G.pukul = () => G.jam; G.musim = () => 0; G.t = 0; G.naik = false; G.pl = { position: V() };

// Disalin dari js/inti.js apa adanya, supaya benda buatan rumus milik game lama (js/panen.js, js/kayubatu.js) bisa dipakai di sini.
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
// Bedanya dengan game lama: di dunia Kenney warna titik disimpan sebagai warna layar dan diluruskan di kartu grafis (lihat model.js),
// jadi warna hasil mk dikembalikan dulu ke warna layar supaya tidak digelapkan dua kali.
G.mk = (...a) => { const o = mk(...a), c = o.geometry.attributes.color.array; for (let i = 0; i < c.length; i++) c[i] = Math.pow(c[i], 1 / 2.2); return o; };

// ===== AIR JERNIH =====
// Disalin dari js/air.js: dasar air terlihat dari atas tanpa dibuat sebagai bentuk 3D. Bedanya, kedalaman dibaca dari
// peta kecil (jarak tiap kepingan air ke darat), bukan dari warna titik, karena kepingan sungai Kenney tidak membawa kedalaman.
const AIR = G.AIR = new THREE.MeshStandardMaterial({ vertexColors: true });
const U = { warna: { value: new THREE.Color('#1C8AD6') }, dasar: { value: new THREE.Color('#D8C9A2') }, sisa: { value: V(.95, .32, .09) } };
G.petaAir = { value: null }; G.ukurPeta = { value: new THREE.Vector2(1, 1) };
AIR.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { larik: G.larikBahan, waktuAir: G.waktuAir, warnaAir: U.warna, dasarAir: U.dasar, sisaAir: U.sisa, petaAir: G.petaAir, ukurPeta: G.ukurPeta });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunia = ( modelMatrix * vec4( position, 1. ) ).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    precision highp sampler2DArray;
    uniform sampler2DArray larik; uniform sampler2D petaAir; uniform vec2 ukurPeta; uniform float waktuAir; uniform vec3 warnaAir, dasarAir, sisaAir; varying vec3 vDunia;
    float jaring( vec2 q ) {
      vec2 i = q; float c = 0.;
      for ( int n = 1; n < 5; n ++ ) { float t = waktuAir * .55 * ( 1. - 3.5 / float( n ) ); i = q + vec2( cos( t - i.x ) + sin( t + i.y ), sin( t - i.y ) + cos( t + i.x ) ); c += 1. / length( vec2( q.x / ( sin( i.x + t ) * 200. ), q.y / ( cos( i.y + t ) * 200. ) ) ); }
      return min( 1., pow( abs( 1.17 - pow( c / 4., 1.4 ) ), 8. ) );
    }
    vec3 acak( vec2 k ) { return fract( sin( vec3( dot( k, vec2( 127.1, 311.7 ) ), dot( k, vec2( 269.5, 183.3 ) ), dot( k, vec2( 419.2, 371.9 ) ) ) ) * 43758.5453 ); }`)
    .replace('#include <map_fragment>', `
    vec2 q = vDunia.xz;
    vec2 riak = texture( larik, vec3( q * .16 + waktuAir * vec2( .022, .009 ), 8. ) ).rg + texture( larik, vec3( q.yx * .27 - waktuAir * vec2( .015, .024 ), 8. ) ).rg - 1.;
    float dalamAir = .1 + 1.9 * smoothstep( .08, .9, texture2D( petaAir, ( q / ${G.SKALA.toFixed(1)} + .5 ) / ukurPeta ).r );
    vec3 masuk = refract( normalize( vDunia - cameraPosition ), normalize( vec3( riak.x * .22, 1., riak.y * .22 ) ), .75 );
    vec2 bawah = q + masuk.xz / max( .3, - masuk.y ) * dalamAir;
    float pasir = texture( larik, vec3( bawah * .3, 2. ) ).a, bercak = texture( larik, vec3( bawah * .045, 4. ) ).a;
    vec3 terlihat = dasarAir * ( .42 + pasir * .8 ) * mix( vec3( .80, .88, .72 ), vec3( 1.08 ), smoothstep( .3, .5, bercak ) );
    vec2 kotak = floor( bawah * 1.3 ); vec3 a = acak( kotak ); vec2 b = fract( bawah * 1.3 ) - .3 - a.xy * .4; float besar = .1 + a.z * .2, batu = 1. - smoothstep( besar * .8, besar, length( b * vec2( 1., 1.25 ) ) );
    terlihat = mix( terlihat, vec3( .50, .44, .37 ) * ( .7 + a.x * .5 - b.y / besar * .35 ), batu * step( .5, a.y ) );
    terlihat *= .96 + jaring( mod( bawah * 2., 6.28318 ) - 250. ) * .8 * smoothstep( .3, .9, dalamAir );
    diffuseColor.rgb = mix( warnaAir, terlihat, exp( - sisaAir * dalamAir / max( .3, - masuk.y ) ) );`)
    .replace('#include <color_fragment>', '')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = .1;')
    .replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( riak.x * .3, 1., riak.y * .3, 0. ) ).xyz );');
  G.pasangUdara(sh);
};
AIR.customProgramCacheKey = () => 'air'; AIR.envMapIntensity = .55;

// ===== AIR TERJUN =====
// Air yang jatuh: garis-garis putih mengalir turun dan buih di kakinya, dihitung dari rumus di kartu grafis (tanpa berkas gambar).
// Arah alir dibaca dari letak titik: di bibir tebing air maju (z), di muka tebing air turun (y).
const ALIR = G.ALIR = new THREE.MeshStandardMaterial({ roughness: .3 });
ALIR.onBeforeCompile = (sh) => {
  sh.uniforms.waktuAir = G.waktuAir;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunia = ( modelMatrix * vec4( position, 1. ) ).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    uniform float waktuAir; varying vec3 vDunia;
    float acakA( vec2 k ) { return fract( sin( dot( k, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
    float derauA( vec2 q ) { vec2 i = floor( q ), f = fract( q ); f = f * f * ( 3. - 2. * f ); return mix( mix( acakA( i ), acakA( i + vec2( 1., 0. ) ), f.x ), mix( acakA( i + vec2( 0., 1. ) ), acakA( i + vec2( 1., 1. ) ), f.x ), f.y ); }`)
    .replace('#include <map_fragment>', `
    vec3 d = vDunia / ${G.SKALA.toFixed(1)}; float l = d.y - d.z, t = mod( waktuAir, 600. );
    float a = derauA( vec2( d.x * 13., l * 1.5 + t * 2.8 ) ), b = derauA( vec2( d.x * 29. + 7., l * 3. + t * 4.4 ) ), c = derauA( vec2( d.x * 4., l * .7 + t * 1.5 ) );
    vec3 w = mix( vec3( .27, .64, .84 ), vec3( .52, .83, .93 ), c );
    w = mix( w, vec3( .95, .99, 1. ), smoothstep( .48, .72, a * .55 + b * .45 ) );
    w = mix( w, vec3( 1. ), clamp( smoothstep( .8, .05, d.y ) * ( .3 + b * 1.1 ), 0., 1. ) );
    diffuseColor.rgb = pow( w, vec3( 2.2 ) );`)
    .replace('#include <color_fragment>', '')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * .25;');
  G.pasangUdara(sh);
};
ALIR.customProgramCacheKey = () => 'alir';
}
