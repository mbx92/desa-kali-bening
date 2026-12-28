'use strict';
// Air jernih: dasar danau, kolam, dan sungai terlihat dari atas air.
// Dasarnya tidak dibuat sebagai bentuk 3D. Untuk tiap piksel air, arah pandang dibelokkan (dibiaskan) masuk ke air,
// lalu dicari titik dasar yang terkena. Jadi air tetap satu lembar datar yang tidak tembus pandang, dan ringan di HP.
{
const { p, mk, TM, clamp } = G;
const AIR = new THREE.MeshStandardMaterial({ vertexColors: true });
// warna: air yang dalam. dasar: pasir di dasar. sisa: seberapa cepat merah, hijau, dan biru hilang tiap satuan kedalaman
const U = { warna: { value: new THREE.Color() }, dasar: { value: new THREE.Color() }, sisa: { value: G.V() } };
AIR.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, { larik: G.larikBahan, waktuAir: G.waktuAir, warnaAir: U.warna, dasarAir: U.dasar, sisaAir: U.sisa });
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunia = ( modelMatrix * vec4( position, 1. ) ).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    precision highp sampler2DArray;
    uniform sampler2DArray larik; uniform float waktuAir; uniform vec3 warnaAir, dasarAir, sisaAir; varying vec3 vDunia;
    // jaring cahaya matahari yang menari di dasar air
    float jaring( vec2 q ) {
      vec2 i = q; float c = 0.;
      for ( int n = 1; n < 5; n ++ ) { float t = waktuAir * .55 * ( 1. - 3.5 / float( n ) ); i = q + vec2( cos( t - i.x ) + sin( t + i.y ), sin( t - i.y ) + cos( t + i.x ) ); c += 1. / length( vec2( q.x / ( sin( i.x + t ) * 200. ), q.y / ( cos( i.y + t ) * 200. ) ) ); }
      return min( 1., pow( abs( 1.17 - pow( c / 4., 1.4 ) ), 8. ) );
    }
    vec3 acak( vec2 k ) { return fract( sin( vec3( dot( k, vec2( 127.1, 311.7 ) ), dot( k, vec2( 269.5, 183.3 ) ), dot( k, vec2( 419.2, 371.9 ) ) ) ) * 43758.5453 ); }`)
    .replace('#include <map_fragment>', `
    vec2 q = vDunia.xz;
    vec2 riak = texture( larik, vec3( q * .16 + waktuAir * vec2( .022, .009 ), 8. ) ).rg + texture( larik, vec3( q.yx * .27 - waktuAir * vec2( .015, .024 ), 8. ) ).rg - 1.;
    // vColor.r: 0 di tepi, 1 di tengah. vColor.g: 1 kalau ada pulau di tengah, jadi dasarnya naik lagi di sana
    float dalamAir = .1 + 1.9 * smoothstep( - .08, .6, vColor.r ) * ( 1. - .8 * vColor.g * smoothstep( .74, .9, vColor.r ) );
    vec3 masuk = refract( normalize( vDunia - cameraPosition ), normalize( vec3( riak.x * .22, 1., riak.y * .22 ) ), .75 );
    vec2 bawah = q + masuk.xz / max( .3, - masuk.y ) * dalamAir;
    float pasir = texture( larik, vec3( bawah * .3, 2. ) ).a, bercak = texture( larik, vec3( bawah * .045, 4. ) ).a;
    vec3 terlihat = dasarAir * ( .42 + pasir * .8 ) * mix( vec3( .80, .88, .72 ), vec3( 1.08 ), smoothstep( .3, .5, bercak ) );
    // kerikil dan batu yang tersebar di dasar: paling banyak satu di tiap kotak
    vec2 kotak = floor( bawah * 1.3 ); vec3 a = acak( kotak ); vec2 b = fract( bawah * 1.3 ) - .3 - a.xy * .4; float besar = .1 + a.z * .2, batu = 1. - smoothstep( besar * .8, besar, length( b * vec2( 1., 1.25 ) ) );
    terlihat = mix( terlihat, vec3( .50, .44, .37 ) * ( .7 + a.x * .5 - b.y / besar * .35 ), batu * step( .5, a.y ) );
    terlihat *= .96 + jaring( mod( bawah * 2., 6.28318 ) - 250. ) * .8 * smoothstep( .3, .9, dalamAir );
    diffuseColor.rgb = mix( warnaAir, terlihat, exp( - sisaAir * dalamAir / max( .3, - masuk.y ) ) );`)
    .replace('#include <color_fragment>', '')
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = .1;')
    .replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( riak.x * .3, 1., riak.y * .3, 0. ) ).xyz );');
  G.pasangUdara(sh);
};
AIR.customProgramCacheKey = () => 'air';

// lembar: [bentuk, x, y, z, dalam]. dalam: kedalaman tetap 0..1 (sungai), 'tepi' / 'pulau' untuk cakram yang makin ke tengah makin dalam,
// atau kosong kalau bentuknya sudah membawa kedalaman sendiri (G.sungai)
G.airJernih = function (lembar, musim) {
  const es = musim == 3;
  const o = mk(lembar.map(([g, x, y, z, dalam]) => {
    if (dalam == null) return p(g, '#FFFFFF', x, y, z);
    const P = g.attributes.position, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { C[i * 3] = typeof dalam == 'number' ? dalam : P.getX(i) || P.getZ(i) ? 0 : 1; C[i * 3 + 1] = dalam == 'pulau' ? 1 : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return p(g, '#FFFFFF', x, y, z);
  }), AIR, false);
  o.receiveShadow = true;
  o.onBeforeRender = () => { AIR.envMapIntensity = TM.envMapIntensity; U.warna.value.set(es ? '#8CC4DC' : '#1C8AD6'); U.dasar.value.set(es ? '#C3CCC8' : '#D8C9A2'); U.sisa.value.set(.95, .32, .09).multiplyScalar(es ? 1.5 : 1); };
  return o;
};

// ===== SUNGAI =====
// Sungai mengikuti titik [x, z, lebar, tinggi air]. Panggil sebelum G.bunga dan G.tepi, supaya rumput dan pohon tidak tumbuh di air.
// kolam: [x, z, rx, rz, benih, amp, kelok] cakram tempat sungai bermula. Titik pertama ada di dalam kolam itu, dan kedalamannya
// dibuat sama dengan kolam, jadi sambungannya tidak terlihat. Hasil: tepi (potongan untuk mk) dan air (lembar untuk G.airJernih)
G.sungai = function (A, titik, { s, warna, kolam, dalam = .3, pinggir = .5 }) {
  const kurva = new THREE.CatmullRomCurve3(titik.map(([x, z]) => G.V(x, 0, z)), false, 'catmullrom', .5), S = [], n = titik.length - 1; let jauh = 0;
  // sejauh apa titik (x, z) dari pinggir kolam: 0 di pinggir, 1 di tengah. Rumus pinggirnya sama dengan G.cakram
  const diKolam = (x, z) => { if (!kolam) return 0; const [a, b, rx, rz, bn, amp, kelok] = kolam, u = Math.atan2((z - b) / rz, (x - a) / rx), c = Math.cos(u), d = Math.sin(u), k = (G.derau(c * kelok + 9, d * kelok + 9, 0, bn) * 2 - 1) * amp; return Math.max(0, 1 - Math.hypot(x - a, z - b) / Math.hypot(c * (rx + k), d * (rz + k))); };
  for (let i = 0; i < n; i++) {
    const a = titik[i], b = titik[i + 1], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7);
    for (let j = i ? 1 : 0; j <= m; j++) {
      const f = j / m, o = kurva.getPoint((i + f) / n), g = kurva.getTangent((i + f) / n), l = S[S.length - 1]; if (l) jauh += Math.hypot(o.x - l.x, o.z - l.z);
      const w = (v) => (G.derau(jauh * .55, v, 0, s) * 2 - 1) * .22; S.push({ x: o.x, z: o.z, sx: -g.z, sz: g.x, kiri: (a[2] + (b[2] - a[2]) * f) / 2 + w(3), kanan: (a[2] + (b[2] - a[2]) * f) / 2 + w(8), y: a[3] + (b[3] - a[3]) * f, k: kolam ? clamp(jauh / 3.5, 0, 1) : 1 });
    }
  }
  (A.sungai = A.sungai || []).push(...S.map((a) => ({ x: a.x, z: a.z, r: Math.max(a.kiri, a.kanan) + pinggir })));
  const pita = (lebih, turun, ruas) => {
    const P = [], N = [], C = [], baris = S.map((a) => ruas.map((v) => { const j = v * ((v < 0 ? a.kiri : a.kanan) + lebih), x = a.x + a.sx * j, z = a.z + a.sz * j; return [x, a.y - turun, z, Math.max(dalam * a.k * (1 - v * v), diKolam(x, z))]; }));
    for (let i = 1; i < baris.length; i++) for (let j = 1; j < ruas.length; j++) { const a = baris[i - 1][j - 1], b = baris[i - 1][j], c = baris[i][j], d = baris[i][j - 1]; for (const v of [a, b, c, a, c, d]) { P.push(v[0], v[1], v[2]); N.push(0, 1, 0); C.push(v[3], 0, 0); } }
    const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
  };
  const tepi = pita(pinggir, .03, [-1, 1]); tepi.deleteAttribute('color');
  return { tepi: p(tepi, warna, 0, 0, 0), air: [pita(0, 0, [-1, -.5, 0, .5, 1]), 0, 0, 0] };
};
// apakah titik (x, z) berada di sungai atau tepinya, dengan jarak tambahan t
G.diSungai = (A, x, z, t = 0) => (A.sungai || []).some((a) => Math.hypot(a.x - x, a.z - z) < a.r + t);
}
