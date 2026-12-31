'use strict';
// Membuka aset.js menjadi bentuk three.js: benda diam (digabung per petak), tokoh yang bisa bergerak, dan bahannya.
const N = window.N = {};
{
const { model, orang, gambar, data } = window.ASET, biner = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer;
window.ASET.data = null;

// ===== BAHAN =====
// Warna titik disimpan apa adanya (sRGB), jadi diluruskan di kartu grafis
N.waktu = { value: 0 };
const lurus = (b, air) => { b.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nvColor.rgb = pow(vColor.rgb, vec3(2.2));\n#endif');
  if (!air) return;
  s.uniforms.waktu = N.waktu; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunia;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunia = (modelMatrix * vec4(position, 1.)).xyz;');
  // riak: garis pendek terang yang bergeser pelan
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float waktu; varying vec3 vDunia;\nfloat acak(vec2 p){return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5);}')
    .replace('#include <color_fragment>', '#include <color_fragment>\nvec2 q = vDunia.xz * vec2(1.1, 3.2); q.x += waktu * .12; float baris = floor(q.y), r = acak(vec2(baris, floor(q.x + baris * .37)));\nvec2 g = fract(vec2(q.x + baris * .37, q.y)); float pj = smoothstep(.12, .3, g.x) * smoothstep(.88, .7, g.x) * smoothstep(.36, .44, g.y) * smoothstep(.64, .56, g.y);\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), pj * step(.8, r) * (.32 + .3 * sin(waktu * 1.3 + r * 40.)));');
}; b.customProgramCacheKey = () => 'kenney' + !!air; return b; };
const bahan = { w: lurus(new THREE.MeshLambertMaterial({ vertexColors: true })), air: lurus(new THREE.MeshLambertMaterial({ vertexColors: true }), true) };
N.bahan = bahan;
// gambar Retro Urban aslinya gelap dan kusam; dicerahkan supaya serasi dengan paket lain
const TERANG = { wall_lines: 3.2, metal_wall: 2.2, wall: 3, asphalt: 1.9, tiles: 1.45, treeA: 1.7 };
for (const [k, g] of Object.entries(gambar)) {
  const t = new THREE.TextureLoader().load('data:image/png;base64,' + g); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  bahan[k] = lurus(new THREE.MeshLambertMaterial({ map: t, vertexColors: true, color: new THREE.Color().setScalar(TERANG[k] || 1.5), alphaTest: /bars|tree/.test(k) ? .5 : 0, side: /bars|tree/.test(k) ? THREE.DoubleSide : THREE.FrontSide }));
}

// ===== BENTUK =====
const buka = (b) => b.P ? b : Object.assign(b, { P: new Int16Array(biner, b.p, b.nv * 3), Nn: new Int8Array(biner, b.n, b.nv * 4), C: new Uint8Array(biner, b.c, b.nv * 4), I: new Uint16Array(biner, b.i, b.ni), U: b.u != null && new Int16Array(biner, b.u, b.nv * 2) });
N.ada = (n) => !!model[n];
N.nama = Object.keys(model); N.namaOrang = Object.keys(orang);
N.kotak = (n) => { const o = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const b of model[n]) { buka(b); for (let i = 0; i < b.P.length; i++) { const k = i % 3, v = b.P[i] / 2000; o[k] = Math.min(o[k], v); o[k + 3] = Math.max(o[k + 3], v); } } return o; };
// segitiga satu model, dipakai peta.js untuk membaca tepi kepingan sungai dan jalan
N.segitiga = (n, kunci) => { const o = []; for (const b of model[n]) if (b.k === kunci) { buka(b); for (const i of b.I) o.push([b.P[i * 3] / 2000, b.P[i * 3 + 1] / 2000, b.P[i * 3 + 2] / 2000]); } return o; };

// Penampung: banyak benda diam digabung menjadi satu mesh per bahan
N.Wadah = class {
  constructor() { this.k = {}; }
  // o: r putaran (radian), s ukuran (angka atau [x,y,z]), w(c, x, y, z) pengganti warna, t warna tanah untuk bagian rumput kepingan
  taruh(n, x, y, z, o = {}) {
    if (!model[n]) throw new Error('Model tidak ada: ' + n);
    const s = Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1], cr = Math.cos(o.r || 0), sr = Math.sin(o.r || 0);
    for (const b of model[n]) {
      buka(b); const W = this.k[b.k] = this.k[b.k] || { p: [], n: [], c: [], u: [], i: [], v: 0 };
      for (let i = 0; i < b.nv; i++) {
        const px = b.P[i * 3] / 2000 * s[0], py = b.P[i * 3 + 1] / 2000 * s[1], pz = b.P[i * 3 + 2] / 2000 * s[2], nx = b.Nn[i * 4], nz = b.Nn[i * 4 + 2];
        const X = x + px * cr + pz * sr, Y = y + py, Z = z - px * sr + pz * cr; W.p.push(X, Y, Z); W.n.push(nx * cr + nz * sr, b.Nn[i * 4 + 1], -nx * sr + nz * cr, 0);
        let c = [b.C[i * 4], b.C[i * 4 + 1], b.C[i * 4 + 2]]; if (o.t && b.C[i * 4 + 3]) c = o.t; else if (b.U) { if (o.cat && /^(wall_lines|metal_wall|wall)$/.test(b.k)) c = o.cat; } else if (o.w) c = o.w(c, X, Y, Z) || c; W.c.push(c[0], c[1], c[2], 255);
        if (b.U) W.u.push(b.U[i * 2] / 1024, b.U[i * 2 + 1] / 1024);
      }
      for (const i of b.I) W.i.push(W.v + i); W.v += b.nv;
    }
    return this;
  }
  jadi(bayang = true) {
    const g = new THREE.Group();
    for (const [k, W] of Object.entries(this.k)) {
      const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(W.p, 3)); e.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(W.n), 4, true));
      if (W.u.length) e.setAttribute('uv', new THREE.Float32BufferAttribute(W.u, 2)); e.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(W.c), 4, true));
      e.setIndex(W.v > 65535 ? new THREE.Uint32BufferAttribute(W.i, 1) : new THREE.Uint16BufferAttribute(W.i, 1));
      const m = new THREE.Mesh(e, bahan[k]); m.castShadow = bayang && k !== 'air'; m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m);
    }
    this.k = {}; return g;
  }
};
N.benda = (n, o) => new N.Wadah().taruh(n, 0, 0, 0, o).jadi(false);

// ===== TOKOH =====
const cache = {};
N.tokoh = (n) => {
  const d = orang[n], S = cache[n] = cache[n] || (() => {
    const b = buka(d.bagian[0]), e = new THREE.BufferGeometry(), nn = new Int8Array(b.Nn), kc = {};
    e.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(b.P, (x) => x / 2000), 3)); e.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); e.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(b.C).map((x, i) => i % 4 === 3 ? 255 : x), 4, true));
    e.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(biner, b.s, b.nv * 4), 4)); e.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(biner, b.b, b.nv * 4), 4, true)); e.setIndex(new THREE.BufferAttribute(b.I, 1));
    e.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, 0), .8);
    const F = new Float32Array(biner, d.balik, d.sendi.length * 16), balik = d.sendi.map((_, i) => new THREE.Matrix4().fromArray(F, i * 16));
    for (const [k, c] of Object.entries(d.klip)) kc[k] = new THREE.AnimationClip(k, -1, c.map((t) => { const a = new Float32Array(biner, t.t, t.n), v = new Float32Array(biner, t.v, t.n * (t.j === 'q' ? 4 : 3)), nm = d.sendi[t.s].n; return t.j === 'q' ? new THREE.QuaternionKeyframeTrack(nm + '.quaternion', a, v) : new THREE.VectorKeyframeTrack(nm + '.position', a, v); }));
    return { e, balik, kc };
  })();
  const T = d.sendi.map((s) => { const t = new THREE.Bone(); t.name = s.n; t.position.fromArray(s.p); t.quaternion.fromArray(s.q); return t; }), g = new THREE.Group(), m = new THREE.SkinnedMesh(S.e, bahan.w);
  d.sendi.forEach((s, i) => { if (s.i >= 0) T[s.i].add(T[i]); else g.add(T[i]); }); g.add(m); m.bind(new THREE.Skeleton(T, S.balik), new THREE.Matrix4()); m.frustumCulled = true;
  const X = new THREE.AnimationMixer(g), A = {}; for (const k in S.kc) A[k] = X.clipAction(S.kc[k]);
  g.main = (k) => { if (g.kini === k) return; const l = A[g.kini], b = A[k]; g.kini = k; b.reset().play(); if (l) b.crossFadeFrom(l, .18, false); }; g.X = X; g.main('idle'); return g;
};
}
