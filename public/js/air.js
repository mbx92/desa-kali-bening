'use strict';
// Air jernih: dasar danau terlihat dari atas air.
// Dasarnya tidak dibuat sebagai bentuk 3D. Untuk tiap piksel air, arah pandang dibelokkan (dibiaskan) masuk ke air,
// lalu dicari titik dasar yang terkena. Jadi air tetap satu lembar datar yang tidak tembus pandang, dan ringan di HP.
{
const { p, mk, TM } = G;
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

// lembar: [bentuk, x, y, z, dalam]. dalam: kedalaman tetap 0..1 (sungai), atau 'tepi' / 'pulau' untuk cakram yang makin ke tengah makin dalam
G.airJernih = function (lembar, musim) {
  const es = musim == 3;
  const o = mk(lembar.map(([g, x, y, z, dalam]) => {
    const P = g.attributes.position, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { C[i * 3] = typeof dalam == 'number' ? dalam : P.getX(i) || P.getZ(i) ? 0 : 1; C[i * 3 + 1] = dalam == 'pulau' ? 1 : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return p(g, '#FFFFFF', x, y, z);
  }), AIR, false);
  o.receiveShadow = true;
  o.onBeforeRender = () => { AIR.envMapIntensity = TM.envMapIntensity; U.warna.value.set(es ? '#8CC4DC' : '#1C8AD6'); U.dasar.value.set(es ? '#C3CCC8' : '#D8C9A2'); U.sisa.value.set(.95, .32, .09).multiplyScalar(es ? 1.5 : 1); };
  return o;
};
}
