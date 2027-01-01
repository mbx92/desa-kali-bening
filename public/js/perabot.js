'use strict';
// Perabot dan ornamen dari Kenney (www.kenney.nl, CC0). Bentuknya di perabot-data.js; warna dan seratnya memakai bahan game sendiri supaya menyatu.
{
const { p, mk, geser, cone, LAMP, BAHAN: B } = G, SKALA = 1 / 5000, jadi = {};
const RUPA = { // golongan warna Kenney -> [warna, bahan]
  kayu: ['#B9763A', B.kayu], kayuTua: ['#8A5A34', B.kayu], krem: ['#E9D3AE', B.polos], logam: ['#B9BDBB', B.polos], logamTua: ['#4A4540', B.polos], putih: ['#F3EAD3', B.polos], kaca: ['#8FB9BE', B.polos],
  merah: ['#C9523A', B.polos], hijau: ['#4FA043', B.polos], hijauTua: ['#3F8A3A', B.polos], biru: ['#4F7C9A', B.polos], kuning: ['#FFE9A8', B.polos], air: ['#5EC1DE', B.air],
};
function bentuk(nama) {
  return jadi[nama] = jadi[nama] || Object.entries(G.PERABOT[nama]).map(([m, s]) => {
    const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(new Int16Array(b.buffer), (v) => v * SKALA), 3)); g.computeVertexNormals(); return [m, g];
  });
}
// potongan untuk mk(). k: skala, atau [x, y, z]. ry: arah hadap. rupa: ganti warna golongan tertentu. saring(m): ambil sebagian golongannya saja
const perabot = G.perabot = (nama, k = 2.1, { y = 0, ry = 0, rupa = {}, saring = () => true } = {}) => bentuk(nama).filter(([m]) => saring(m)).map(([m, g]) => { const [c, bahan] = rupa[m] || RUPA[m]; return p(g, c, 0, y, 0, { m: bahan, s: Array.isArray(k) ? k : [k, k, k], r: [0, ry, 0] }); });

// ===== ORNAMEN =====
const BATU = { logam: ['#BDB3A4', B.batu], logamTua: ['#9A8F84', B.batu] };
const O = G.ORNAMEN = {
  tong: () => perabot('tong', 2.3, { rupa: { merah: ['#A8703C', B.kayu], logam: ['#5A5560', B.polos] } }),
  jerami: () => perabot('jerami', 1.7, { rupa: { kayu: ['#E8C25A', B.rumput], merah: ['#C98443', B.polos] } }),
  semak: () => perabot('semak', [1.9, 2.3, 1.15], { ry: Math.PI / 2, rupa: { ...BATU, hijau: ['#5DA84A', B.daun] } }),
  bendera: () => perabot('bendera', 1.9, { ry: -Math.PI / 2, rupa: { biru: ['#E0483A', B.polos] } }),
  peti: () => perabot('peti', 2.6, { rupa: { logam: ['#FFC94A', B.polos] } }),
  kotak: (k = 2.2) => perabot('kotak', k),
  apiUnggun: () => perabot('apiUnggun', 3, { rupa: { kayu: ['#9A8F84', B.batu] } }),
  gerobak: () => perabot('gerobak', 1.35, { rupa: { logam: ['#5A5560', B.polos] } }),
  airMancur: () => perabot('airMancur', [.85, 1.1, .85], { rupa: BATU }),
  lapakMerah: () => perabot('lapakMerah', [2.3, 1.95, 1.7]), lapakHijau: () => perabot('lapakHijau', [2.3, 1.95, 1.7]),
};
const nyala = () => mk([p(cone(.17, .55, 7), '#FF8B2E', 0, .42, 0), p(cone(.1, .36, 7), '#FFD84D', .03, .36, .1)], LAMP, false);
// hiasan halaman yang bisa dibeli. Nomornya tersimpan di progres pemain: tambahkan hanya di ujung, jangan diurutkan ulang.
G.HIASAN.push(
  { n: 'Tong kayu', b: 10, r: .3, m: () => mk(O.tong()) },
  { n: 'Jerami', b: 10, r: .45, m: () => mk(O.jerami()) },
  { n: 'Pagar semak', b: 12, r: .4, m: () => mk(O.semak()) },
  { n: 'Bendera', b: 15, r: .2, m: () => mk(O.bendera()) },
  { n: 'Api unggun', b: 25, r: .4, m: () => { const g = mk(O.apiUnggun()); g.add(nyala()); return g; } },
  { n: 'Peti harta', b: 40, r: .4, m: () => mk(O.peti()) },
  { n: 'Gerobak', b: 60, r: .75, m: () => mk([...O.gerobak(), ...geser(O.jerami(), 0, .42, -.1, .8)]) },
  { n: 'Air mancur', b: 120, r: .9, m: () => mk(O.airMancur()) },
);
}
