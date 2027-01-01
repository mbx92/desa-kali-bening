'use strict';
// Membuka aset.js menjadi bentuk three.js: benda diam (digabung per petak), tokoh yang bisa bergerak, dan bahannya.
// Dimuat setelah gaya.js dan js/bahan.js, karena bahannya milik game lama.
const N = window.N = {};
{
const { model, orang, gambar, data } = window.ASET, biner = Uint8Array.from(atob(data), (c) => c.charCodeAt(0)).buffer;
window.ASET.data = null;

// ===== BAHAN =====
// Benda Kenney memakai bahan game lama (G.TM): warnanya dari titik, seratnya dari tekstur bahan.js, lengkap dengan bayangan.
// Warna titik disimpan apa adanya (sRGB), jadi diluruskan di kartu grafis.
const lurus = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\nvColor.rgb = pow(vColor.rgb, vec3(2.2));\n#endif'); };
{ const lama = G.TM.onBeforeCompile; G.TM.onBeforeCompile = (sh) => { lama(sh); lurus(sh); }; G.TM.customProgramCacheKey = () => 'kenney'; }
const bahan = { w: G.TM, air: G.AIR, alir: G.ALIR };
N.bahan = bahan;
// Gambar Retro Urban yang kusam diganti bahan game lama: [nomor bahan, warna]. 'cat' = warna cat gedung (o.cat di taruh)
const B = G.BAHAN, GANTI = { wall: [B.plester, 'cat'], wall_lines: [B.plester, 'cat'], metal_wall: [B.plester, 'cat'], concrete: [B.plester, [214, 208, 198]], metal: [B.logam, [108, 114, 126]], asphalt: [B.tanah, [92, 95, 104]],
  tiles: [B.susun, [206, 200, 190]], roof: [B.genting, [190, 96, 70]], roof_plates: [B.genting, [150, 110, 96]], planks: [B.kayu, [168, 112, 72]], dirt: [B.tanah, [176, 122, 74]] };
// yang tersisa (jendela, pintu, teralis) tetap memakai gambarnya
for (const [k, g] of Object.entries(gambar)) {
  if (GANTI[k]) continue;
  const t = new THREE.TextureLoader().load('data:image/png;base64,' + g); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter;
  const m = bahan[k] = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .7, color: new THREE.Color().setScalar(1.5), alphaTest: /bars|tree/.test(k) ? .5 : 0, side: /bars|tree/.test(k) ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = (sh) => { lurus(sh); G.pasangUdara(sh); }; m.customProgramCacheKey = () => 'gambar';
}
// N.kelas(nama, warna, rumput) -> nomor bahan untuk tiap titik; diisi peta.js
N.kelas = () => 0;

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
  // o: r putaran (radian), s ukuran (angka atau [x,y,z]), alir: bagian air memakai bahan air terjun, w(c, x, y, z) pengganti warna, t warna tanah untuk bagian rumput kepingan, m bahan paksa (angka atau fungsi warna)
  taruh(n, x, y, z, o = {}) {
    if (!model[n]) throw new Error('Model tidak ada: ' + n);
    const s = Array.isArray(o.s) ? o.s : [o.s || 1, o.s || 1, o.s || 1], cr = Math.cos(o.r || 0), sr = Math.sin(o.r || 0);
    const S = G.SKALA, UL = G.ULANG;
    for (const b of model[n]) {
      buka(b); const g = GANTI[b.k], jadiW = o.airJadi != null && b.k === 'air', kb = jadiW && o.alir ? 'alir' : g || jadiW ? 'w' : b.k, pakaiGambar = b.U && !g, W = this.k[kb] = this.k[kb] || { p: [], n: [], c: [], u: [], m: [], i: [], v: 0 };
      for (let i = 0; i < b.nv; i++) {
        const px = b.P[i * 3] / 2000 * s[0], py = b.P[i * 3 + 1] / 2000 * s[1], pz = b.P[i * 3 + 2] / 2000 * s[2], nx = b.Nn[i * 4], ny = b.Nn[i * 4 + 1], nz = b.Nn[i * 4 + 2];
        const X = x + px * cr + pz * sr, Y = y + py, Z = z - px * sr + pz * cr, NX = nx * cr + nz * sr, NZ = -nx * sr + nz * cr; W.p.push(X, Y, Z); W.n.push(NX, ny, NZ, 0);
        let c = [b.C[i * 4], b.C[i * 4 + 1], b.C[i * 4 + 2]], m = 0; const rumput = b.C[i * 4 + 3];
        if (g) { m = g[0]; c = g[1] === 'cat' ? o.cat || [238, 232, 222] : g[1]; }
        else if (jadiW) { m = B.air; c = o.airJadi; }
        else if (!b.U) { m = o.m != null ? (typeof o.m === 'function' ? o.m(c) : o.m) : rumput ? (o.mt == null ? B.rumput : o.mt) : N.kelas(n, c); if (o.t && rumput) c = o.t; else if (o.w) c = o.w(c, X, Y, Z) || c; }
        W.c.push(c[0], c[1], c[2], 255);
        if (pakaiGambar) W.u.push(b.U[i * 2] / 1024, b.U[i * 2 + 1] / 1024);
        else {
          // letak tekstur: diproyeksikan dari sisi yang paling dihadapi. Di dinding v ke atas; di atap v mengikuti arah miringnya.
          const ax = Math.abs(NX), ay = Math.abs(ny), az = Math.abs(NZ), k = S * UL[m] * (o.u || 1); let u, v;
          if (ay >= ax && ay >= az) { if (ax > az) { u = Z; v = X; } else { u = X; v = Z; } } else if (ax > az) { u = Z; v = Y; } else { u = X; v = Y; }
          W.u.push(u * k, v * k); W.m.push(m);
        }
      }
      for (const i of b.I) W.i.push(W.v + i); W.v += b.nv;
    }
    return this;
  }
  jadi(bayang = true) {
    const g = new THREE.Group();
    for (const [k, W] of Object.entries(this.k)) {
      const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(W.p, 3)); e.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(W.n), 4, true));
      e.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(W.c), 4, true));
      if (W.m.length) { e.setAttribute('uvB', new THREE.Float32BufferAttribute(W.u, 2)); e.setAttribute('bahan', new THREE.Float32BufferAttribute(W.m, 1)); } else e.setAttribute('uv', new THREE.Float32BufferAttribute(W.u, 2));
      e.setIndex(W.v > 65535 ? new THREE.Uint32BufferAttribute(W.i, 1) : new THREE.Uint16BufferAttribute(W.i, 1));
      const m = new THREE.Mesh(e, bahan[k]); m.castShadow = bayang && k !== 'air' && k !== 'alir'; m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m);
    }
    this.k = {}; return g;
  }
};
N.benda = (n, o, bayang = false) => new N.Wadah().taruh(n, 0, 0, 0, o).jadi(bayang);

// ===== TOKOH =====
const cache = {};
N.tokoh = (n) => {
  const d = orang[n], S = cache[n] = cache[n] || (() => {
    const b = buka(d.bagian[0]), e = new THREE.BufferGeometry(), nn = new Int8Array(b.Nn), kc = {};
    e.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(b.P, (x) => x / 2000), 3)); e.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); e.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(b.C).map((x, i) => i % 4 === 3 ? 255 : x), 4, true));
    e.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(biner, b.s, b.nv * 4), 4)); e.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(biner, b.b, b.nv * 4), 4, true)); e.setIndex(new THREE.BufferAttribute(b.I, 1));
    e.setAttribute('bahan', new THREE.BufferAttribute(new Float32Array(b.nv), 1)); e.setAttribute('uvB', new THREE.BufferAttribute(new Float32Array(b.nv * 2), 2));
    e.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, 0), .8);
    const F = new Float32Array(biner, d.balik, d.sendi.length * 16), balik = d.sendi.map((_, i) => new THREE.Matrix4().fromArray(F, i * 16));
    for (const [k, c] of Object.entries(d.klip)) kc[k] = new THREE.AnimationClip(k, -1, c.map((t) => { const a = new Float32Array(biner, t.t, t.n), v = new Float32Array(biner, t.v, t.n * (t.j === 'q' ? 4 : 3)), nm = d.sendi[t.s].n; return t.j === 'q' ? new THREE.QuaternionKeyframeTrack(nm + '.quaternion', a, v) : new THREE.VectorKeyframeTrack(nm + '.position', a, v); }));
    return { e, balik, kc };
  })();
  const T = d.sendi.map((s) => { const t = new THREE.Bone(); t.name = s.n; t.position.fromArray(s.p); t.quaternion.fromArray(s.q); return t; }), g = new THREE.Group(), m = new THREE.SkinnedMesh(S.e, bahan.w);
  d.sendi.forEach((s, i) => { if (s.i >= 0) T[s.i].add(T[i]); else g.add(T[i]); }); m.castShadow = true; g.add(m); m.bind(new THREE.Skeleton(T, S.balik), new THREE.Matrix4()); m.frustumCulled = true;
  const X = new THREE.AnimationMixer(g), A = {}; for (const k in S.kc) A[k] = X.clipAction(S.kc[k]);
  g.main = (k, lebur = .18, laju = 1) => { if (g.kini === k) return; const l = A[g.kini], b = A[k]; g.kini = k; b.reset().play(); b.timeScale = laju; if (l) b.crossFadeFrom(l, lebur, false); }; g.X = X; g.main('idle'); return g;
};
}
