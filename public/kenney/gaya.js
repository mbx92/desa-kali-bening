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
}
