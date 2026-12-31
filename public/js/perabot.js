'use strict';
// Perabot dari Kenney Furniture Kit (CC0). Bentuknya di perabot-data.js; warna dan seratnya memakai bahan game sendiri supaya menyatu.
{
const { p, BAHAN: B } = G, SKALA = 1 / 10000, jadi = {};
const RUPA = { // nama bahan Kenney -> [warna, bahan]
  wood: ['#B9763A', B.kayu], woodDark: ['#8A5A34', B.kayu], metal: ['#B9BDBB', B.polos], metalLight: ['#F3EAD3', B.polos], metalMedium: ['#6E6A66', B.polos], metalDark: ['#4A4540', B.polos],
  glass: ['#8FB9BE', B.polos], carpetWhite: ['#FFF6E3', B.polos], lamp: ['#FFE9A8', B.polos], _defaultMat: ['#5EC1DE', B.polos],
};
function bentuk(nama) {
  return jadi[nama] = jadi[nama] || Object.entries(G.PERABOT[nama]).map(([m, s]) => {
    const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(b.buffer), (v) => v * SKALA), 3)); g.computeVertexNormals(); return [m, g];
  });
}
// potongan untuk mk(). k: skala, atau [x, y, z]. rupa: ganti warna bahan tertentu. saring(m): ambil sebagian bahannya saja
G.perabot = (nama, k = 2.1, { y = 0, rupa = {}, saring = () => true } = {}) => bentuk(nama).filter(([m]) => saring(m)).map(([m, g]) => { const [c, bahan] = rupa[m] || RUPA[m]; return p(g, c, 0, y, 0, { m: bahan, s: Array.isArray(k) ? k : [k, k, k] }); });
}
