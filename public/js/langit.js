'use strict';
// Langit, udara, dan motion blur.
// Atmospheric scattering: warna langit dihitung dari hamburan cahaya di udara (Rayleigh: biru, Mie: silau di sekitar matahari),
// jadi pagi dan senja memerah sendiri saat matahari rendah. Rumus yang sama dipakai untuk kabut benda yang jauh.
{
const { K, V, R, scene, cam, sun, hemi, TM, LAMP, GLOW, clamp, calm } = G, pl = () => G.pl;
const U = { matahari: { value: V(0, 1, 0) }, surya: { value: V(1, 1, 1) }, malam: { value: 0 }, mendung: { value: 0 }, gua: { value: 0 } };
const BR = [.049, .113, .278], BM = .03; // hamburan Rayleigh (merah, hijau, biru) dan Mie untuk satu tebal udara
const HAMBUR = `
  uniform vec3 matahari, surya; uniform float malam, mendung, gua;
  vec3 langit( vec3 d ) {
    float h = max( d.y, 0. ), c = dot( d, matahari ), tebal = 1. / ( h + .15 * pow( 93.885 - degrees( acos( min( h, 1. ) ) ), - 1.253 ) );
    vec3 br = vec3( ${BR.join(', ')} ), b = br + ${BM};
    float fr = .75 * ( 1. + c * c ), fm = .4224 / pow( 1.5776 - 1.52 * c, 1.5 );
    vec3 masuk = surya * ( br * fr + ${BM} * min( fm, 7. ) ) / b * ( 1. - exp( - b * tebal ) );
    // sinar yang memantul berkali-kali di udara membuat langit tidak pernah gelap di sisi seberang matahari
    masuk += vec3( .34, .46, .56 ) * ( 1. - exp( - b * tebal * 2.2 ) ) * ( .25 + .75 * surya.g );
    vec3 w = 1. - exp( - masuk * 1.05 );
    w = mix( w, vec3( .40, .49, .56 ) * ( 1. - .25 * h ), mendung * .75 );
    return mix( w, mix( vec3( .030, .050, .150 ), vec3( .008, .014, .055 ), sqrt( h ) ), malam );
  }`;
// kabut jauh: cahaya benda berkurang (biru lebih cepat hilang), lalu digantikan cahaya langit di arah itu
G.pasangUdara = function (sh) {
  for (const k in U) sh.uniforms[k] = U[k];
  sh.vertexShader = sh.vertexShader.replace('#include <fog_pars_vertex>', '#include <fog_pars_vertex>\nvarying vec3 vUdara;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvUdara = mvPosition.xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <fog_pars_fragment>', `#include <fog_pars_fragment>\nvarying vec3 vUdara;${HAMBUR}`).replace('#include <fog_fragment>', '')
    .replace('#include <tonemapping_fragment>', `
    #ifdef USE_FOG
      if ( gua > .5 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, smoothstep( fogNear, fogFar, vFogDepth ) );
      else {
        float jarak = length( vUdara ) - 20.;
        if ( jarak > 0. ) { // benda dekat tidak berkabut, jadi hitungan langitnya dilewati: sebagian besar layar
        vec3 arah = normalize( vUdara ) * mat3( viewMatrix );
        vec3 sisa = exp( - jarak * ( vec3( .0040, .0058, .0092 ) + .0040 + mendung * .012 ) );
        gl_FragColor.rgb = gl_FragColor.rgb * sisa + langit( normalize( vec3( arah.x, max( arah.y, 0. ) + .07, arah.z ) ) ) * ( 1. - sisa );
        }
      }
    #endif
    #include <tonemapping_fragment>`);
};
GLOW.onBeforeCompile = G.pasangUdara; GLOW.customProgramCacheKey = () => 'udara';

// ---- kubah langit, selalu berpusat di kamera dan digambar di belakang semuanya
const kubah = (() => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 arah; void main() { arah = position; gl_Position = projectionMatrix * vec4( mat3( modelViewMatrix ) * position, 1. ); }',
    fragmentShader: `varying vec3 arah; ${HAMBUR}
      void main() {
        vec3 d = normalize( arah ), w = langit( d ); float c = dot( d, matahari );
        w += surya * smoothstep( .9994, .9998, c ) * 3. * ( 1. - mendung ) * ( 1. - malam ) * step( 0., d.y );
        // bintang
        vec3 k = floor( d * 90. ), f = fract( d * 90. ) - .5; float a = fract( sin( dot( k, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
        w += step( .985, a ) * smoothstep( .3, .05, length( f ) ) * malam * ( 1. - mendung ) * smoothstep( .02, .2, d.y ) * .8;
        gl_FragColor = vec4( w, 1. );
        #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; return o;
})();
scene.add(kubah);

// ---- pantulan langit di air dan logam: potret kubah langit yang diperbarui kira-kira tiap jam desa
const pmrem = new THREE.PMREMGenerator(R), panggung = new THREE.Scene(), kubahP = new THREE.Mesh(kubah.geometry, kubah.material); kubahP.frustumCulled = false; panggung.add(kubahP);
let pantul = null, kunciPantul = '';
function segarPantul(j, mal, basah) {
  const k = [Math.round(j), Math.round(mal * 2), Math.round(basah)].join(); if (k === kunciPantul) return; kunciPantul = k;
  const lama = pantul; pantul = pmrem.fromScene(panggung, 0, .1, 20); scene.environment = pantul.texture; if (lama) lama.dispose();
}
// ---- letak matahari menurut jam desa. Dipanggil tikWaktu() di dunia.js tiap bingkai.
const SENJA = new THREE.Color('#FF8A4C'), SIANG = new THREE.Color('#FFF3DC'), BULAN = new THREE.Color('#A9BCFF');
G.arahSurya = V(9, 19, 9); // arah cahaya yang membuat bayangan; tidak pernah terlalu rendah supaya bayangan tetap wajar
G.tikLangit = function (mal, basah, dalam) {
  const j = G.bermain ? G.pukul() : 10, a = (j - 6) / 12 * Math.PI, tinggi = Math.max(.02, Math.sin(clamp(a, 0, Math.PI)));
  U.matahari.value.set(Math.cos(a), Math.sin(a) + .03, -.55).normalize();
  const m = 1 / (tinggi + .15 * Math.pow(93.885 - Math.acos(tinggi) * 180 / Math.PI, -1.253));
  U.surya.value.set(...BR.map((b) => Math.exp(-(b + BM * .5) * m * .8)));
  U.malam.value = mal; U.mendung.value = basah; U.gua.value = dalam ? 1 : 0; kubah.visible = !dalam;
  const t = clamp((j - 18) / 1.2, 0, 1), x = Math.cos(clamp(a, 0, Math.PI));
  G.arahSurya.set(8 + x * 9, 19 - Math.abs(x) * 7, 12).lerp(V(-7, 19, 8), dalam ? 1 : t);
  sun.color.copy(SIANG).lerp(SENJA, dalam ? 0 : clamp(1 - tinggi * 1.8, 0, 1)).lerp(BULAN, dalam ? 0 : mal * .8);
  const rendah = dalam ? 0 : clamp(1 - tinggi * 1.8, 0, 1) * (1 - mal); hemi.color.lerp(SENJA, rendah * .45);
  // salju memantulkan banyak cahaya: redupkan sedikit supaya teksturnya tetap terlihat
  if (!dalam && G.musim() == 3) { sun.intensity *= .74; hemi.intensity *= .74; }
  TM.envMapIntensity = LAMP.envMapIntensity = dalam ? .08 : .55;
  if (G.mutu > 0 || !pantul) segarPantul(j, mal, basah);
};

// ===== MOTION BLUR =====
// Layar digambar dulu ke tekstur beserta kedalamannya. Dari kedalaman itu letak tiap piksel di dunia diketahui,
// lalu dicari letaknya pada bingkai sebelumnya, dan warnanya diratakan sepanjang jejak itu.
// Tokoh pemain ikut bergerak bersama kamera, jadi geraknya dikurangkan supaya ia tetap tajam.
G.mutu = 2; // 2: semua efek, 1: tanpa motion blur, 0: juga tanpa bayangan. Turun sendiri di perangkat lambat (kendali.js)
const RANA = 1 / 50; // lama "rana kamera" terbuka (detik): makin besar, makin kabur
const layarV = new THREE.Vector2(), vpLama = new THREE.Matrix4(), vp = new THREE.Matrix4(), camLama = V(), plLama = V(); let rt = null, siap = false;
const UB = { warna: { value: null }, dalam: { value: null }, balik: { value: new THREE.Matrix4() }, lama: { value: vpLama }, tokoh: { value: V() }, geser: { value: V() }, ukur: { value: new THREE.Vector2(.9, 2.7) }, kuat: { value: 0 } };
const kanta = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), lembarG = new THREE.Scene();
lembarG.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: UB, depthTest: false, depthWrite: false, fog: false,
  vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = vec4( position.xy, 0., 1. ); }',
  fragmentShader: `
    varying vec2 q; uniform sampler2D warna; uniform highp sampler2D dalam; uniform mat4 balik, lama; uniform vec3 tokoh, geser; uniform vec2 ukur; uniform float kuat;
    vec3 dunia( vec2 u ) { vec4 p = balik * vec4( vec3( u, texture2D( dalam, u ).r ) * 2. - 1., 1. ); return p.xyz / p.w; }
    bool diTokoh( vec3 w ) { vec3 d = w - tokoh; return d.y > .04 && d.y < ukur.y && dot( d.xz, d.xz ) < ukur.x * ukur.x; }
    void main() {
      vec4 c = texture2D( warna, q );
      if ( kuat > 0. ) {
        vec3 w = dunia( q ); bool t = diTokoh( w ); vec4 l = lama * vec4( t ? w - geser : w, 1. );
        vec2 v = ( q - ( l.xy / l.w * .5 + .5 ) ) * kuat; float n = length( v ); v *= min( 1., .035 / max( n, 1e-5 ) );
        if ( n > .0006 ) { float b = 1.; for ( int i = 0; i < 8; i ++ ) { vec2 u = q + v * ( ( float( i ) + .5 ) / 8. - .5 ); if ( t || ! diTokoh( dunia( u ) ) ) { c += texture2D( warna, u ); b += 1.; } } c /= b; }
      }
      gl_FragColor = vec4( c.rgb, 1. );
      #include <colorspace_fragment>
    }` })));
lembarG.children[0].frustumCulled = false;
function siapkanRT() {
  R.getDrawingBufferSize(layarV); if (rt && rt.width == layarV.x && rt.height == layarV.y) return;
  if (rt) { rt.depthTexture.dispose(); rt.dispose(); }
  rt = new THREE.WebGLRenderTarget(layarV.x, layarV.y, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(layarV.x, layarV.y, THREE.UnsignedIntType) });
  UB.warna.value = rt.texture; UB.dalam.value = rt.depthTexture;
}
// menggambar satu bingkai. d: lama bingkai (detik)
G.gambar = function (d) {
  G.waktuAir.value = G.t;
  if (G.mutu < 2 || calm.matches) { if (rt) { rt.depthTexture.dispose(); rt.dispose(); rt = null; } siap = false; return R.render(scene, cam); }
  siapkanRT(); R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null);
  vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const o = pl().position;
  UB.balik.value.copy(vp).invert(); UB.tokoh.value.copy(o); UB.geser.value.subVectors(o, plLama); UB.ukur.value.set(G.naik ? 2 : .9, G.naik ? 4.2 : 2.7);
  // setelah pindah area atau lompatan kamera, satu bingkai tidak dikaburkan
  UB.kuat.value = siap && d > 0 && G.bermain && camLama.distanceTo(cam.position) < 1.5 ? Math.min(1, RANA / d) : 0;
  R.render(lembarG, kanta); vpLama.copy(vp); camLama.copy(cam.position); plLama.copy(o); siap = true;
};
}
