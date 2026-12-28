'use strict';
// Rumah pemain: bahan bangunan, resep, tahap membangun, dan bentuk rumahnya. Jalannya membangun ada di tukang.js.
{
const { PI, box, cyl, sph, cone, tor, p, geser, mk, gedung, kaca, LAMP, BARANG, JB, K } = G;

// ===== BAHAN =====
// n: nama, h: harga jual, b: potongan modelnya (sama bentuknya dengan BARANG di model.js)
const BARU = {
  tanahliat: { n: 'Tanah liat', h: 3, b: () => [p(sph(.2, 9, 6), '#B5654A', -.05, .13, 0, { s: [1.2, .7, 1], m: 0 }), p(sph(.13, 8, 6), '#C77B5A', .13, .1, .09, { s: [1.1, .75, 1], m: 0 })] },
  pasir: { n: 'Pasir', h: 3, b: () => [p(cone(.27, .28, 14), '#F0DBAE', 0, .14, 0), p(cone(.15, .16, 12), '#F8EABB', .18, .08, .1)] },
  papan: { n: 'Papan', h: 3, b: () => [[0, .05, 0, .06], [.02, .13, .02, -.08], [-.02, .21, 0, .12]].map(([x, y, z, r], i) => p(box(.62, .06, .17), i % 2 ? '#E3BE87' : '#D19A5C', x, y, z, { r: [0, r, 0], m: 3 })) },
  bata: { n: 'Bata', h: 5, b: () => [[-.13, .07, 0], [.13, .07, 0], [0, .2, 0]].map((a, i) => p(box(.24, .11, .16), i % 2 ? '#C4694A' : '#B9583F', ...a, { m: 0 })) },
  genting: { n: 'Genting', h: 5, b: () => [0, 1, 2].map((i) => p(new THREE.CylinderGeometry(.16, .18, .4, 10, 1, true, -PI / 2, PI), i % 2 ? '#D9673F' : '#C9523A', 0, .06 + i * .07, .06 - i * .05, { r: [-PI / 2 + .25, 0, 0], m: 0 })).concat(p(box(.34, .03, .4), '#A8432E', 0, .05, .04, { r: [-.25, 0, 0], m: 0 })) },
  kaca: { n: 'Kaca', h: 12, b: () => [p(box(.44, .5, .05), '#8A5A34', 0, .27, 0), p(box(.36, .42, .06), '#BFE9F5', 0, .27, 0, { m: 0 }), p(box(.05, .3, .065), '#FFFFFF', -.06, .28, 0, { r: [0, 0, -.5], m: 0 })] },
  paku: { n: 'Paku', h: 2, b: () => [[-.12, 0, .3], [.02, .04, -.2], [.14, -.03, .1]].flatMap(([x, z, r]) => [p(cyl(.022, .008, .34, 6), '#8C94A0', x, .19, z, { r: [0, 0, r], m: 0 }), p(cyl(.06, .06, .03, 10), '#A9B1BD', x - Math.sin(r) * .17, .19 + Math.cos(r) * .17, z, { r: [0, 0, r], m: 0 })]) },
};
for (const j in BARU) { BARANG[j] = { e: 0, ...BARU[j], m: () => mk(BARU[j].b()) }; JB.push(j); }
// bahan bangunan tidak ikut terjual lewat "Semua hasil", dan tidak terlihat di ransel
G.BAHAN_RUMAH = ['kayu', 'batu', ...Object.keys(BARU)];
// tempat mencari tiap bahan
G.CARI = {
  kayu: 'Goyang pohon di Ladangku, atau tebang pohon di Hutan.', batu: 'Palu batu di Ladangku, atau di Gunung.', tanahliat: 'Gali di tepi Danau.', pasir: 'Gali di Pantai.', tembaga: 'Palu batu di Gunung atau di Tambang.', bunga: 'Pungut di Hutan saat Musim Semi atau Panas.',
  papan: 'Gergaji kayu di meja tukang.', paku: 'Tempa tembaga di meja tukang.', bata: 'Bakar tanah liat di tungku.', genting: 'Bakar tanah liat di tungku.', kaca: 'Lelehkan pasir di tungku.',
};
// resep: dari: [bahan, jumlah], jadi: jumlah hasil, bakar: 1 = lewat tungku dan baru jadi besok pagi
G.RESEP = { papan: { dari: ['kayu', 1], jadi: 2 }, paku: { dari: ['tembaga', 1], jadi: 6 }, bata: { dari: ['tanahliat', 1], jadi: 2, bakar: 1 }, genting: { dari: ['tanahliat', 1], jadi: 2, bakar: 1 }, kaca: { dari: ['pasir', 2], jadi: 1, bakar: 1 } };

// ===== TAHAP MEMBANGUN =====
// indeks = tingkat rumah yang dibangun. b: harga gambar rumah (koin). T: tahap berurutan, x: gunanya, b: bahan [barang, jumlah].
// pilih: bahan yang boleh dipilih. v dinding: 0 plester, 1 papan, 2 bata; v atap: 0 genting, 1 sirap kayu
const dinding = (a, b) => ({ n: 'Dinding', x: 'Melindungi dari angin dan hujan.', k: 'dinding', pilih: [{ n: 'Papan kayu', v: 1, b: [['papan', a]] }, { n: 'Bata merah', v: 2, b: [['bata', b]] }] });
const atap = (a, b) => ({ n: 'Atap', x: 'Supaya di dalam tetap kering.', k: 'atap', pilih: [{ n: 'Genting', v: 0, b: [['genting', b]] }, { n: 'Sirap kayu', v: 1, b: [['papan', a]] }] });
const BANGUN = G.BANGUN = [null,
  { n: 'Gubuk', b: 0, T: [{ n: 'Fondasi', x: 'Alas yang kuat supaya rumah tidak miring.', b: [['batu', 3]] }, { n: 'Rangka', x: 'Tulang yang menopang rumah.', b: [['kayu', 4]] }, { n: 'Dinding', x: 'Melindungi dari angin dan hujan.', b: [['papan', 6]], v: 1, k: 'dinding' }, { n: 'Atap', x: 'Supaya di dalam tetap kering.', b: [['papan', 4]], v: 1, k: 'atap' }] },
  { n: 'Rumah besar', b: 100, T: [{ n: 'Fondasi', x: 'Rumah yang lebih besar butuh alas yang lebih luas.', b: [['batu', 10]] }, { n: 'Rangka', x: 'Tulang yang menopang rumah.', b: [['kayu', 8]] }, dinding(14, 14), atap(12, 12), { n: 'Pintu dan jendela', x: 'Supaya cahaya masuk dan tamu bisa datang.', b: [['papan', 4], ['kaca', 2], ['paku', 6]] }] },
  { n: 'Rumah bertingkat', b: 250, T: [{ n: 'Penguat fondasi', x: 'Alasnya harus kuat menahan dua lantai.', b: [['batu', 14]] }, { n: 'Rangka atas', x: 'Tulang untuk lantai dua.', b: [['kayu', 12], ['paku', 6]] }, dinding(18, 18), atap(12, 12), { n: 'Jendela atas', x: 'Dari sini kamu bisa melihat seluruh ladang.', b: [['papan', 4], ['kaca', 3], ['paku', 6]] }] }];
// tambahan setelah rumah jadi
const TAMBAHAN = G.TAMBAHAN = [{ n: 'Kotak bunga', b: [['papan', 4], ['bunga', 2]] }, { n: 'Lampu dinding', b: [['kaca', 1], ['paku', 2]] }, { n: 'Teras', b: [['papan', 8], ['kayu', 4]] }, { n: 'Penunjuk angin', b: [['papan', 2], ['paku', 6]] }];
G.bahanTahap = (T, v) => (T.pilih ? (T.pilih.find((a) => a.v === v) || { b: [] }).b : T.b);

// ===== BENTUK RUMAH =====
// warna cat untuk tiap bahan; urutan warnanya sama supaya cat bisa diganti-ganti
const WDINDING = ['#FBEBC8', '#F6B9A8', '#BFE3D0', '#BBD3F2', '#E3C8F0'], WATAP = ['#C9523A', '#4F7C82', '#5B6FA0', '#3F8F5A', '#E0A83A'];
const WPAPAN = ['#D19A5C', '#D98A78', '#9CC7A8', '#94B4D9', '#BFA3D4'], WBATA = ['#B9583F', '#D98A5F', '#A8755A', '#8F6A6A', '#D9C3A8'], WSIRAP = ['#9A6238', '#6F8A86', '#75789C', '#6E9460', '#D0A24A'];
// UKURAN: [lebar, dalam, tinggi dinding] bagian bawah; lantai atas rumah bertingkat ada di ATAS
const UKURAN = [null, [4, 3, 2.1], [6.4, 4.2, 2.7], [6.4, 4.2, 2.7]], ATAS = { w: 3.6, d: 3, h: 1.9, y: 3.6, z: -.3 };
const acak = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
// gedung() dengan dinding dan atap dari bahan pilihan. tanpaAtap: bangunan yang belum beratap
function rakit(w, d, h, r, o) {
  const [, , dn, at, bd, ba] = r, wd = (bd == 1 ? WPAPAN : bd == 2 ? WBATA : WDINDING)[dn], wa = (ba ? WSIRAP : WATAP)[at];
  let q = gedung(w, d, { h, dinding: wd, atap: wa, ...o }); const ia = q.findIndex((a) => a.m == 6), id = q.findIndex((a) => a.m == 7);
  q[id] = { ...q[id], m: bd == 1 ? 3 : bd == 2 ? 0 : 7 }; if (ba) q[ia] = { ...q[ia], m: 3 }; if (o.tanpaAtap) q = q.slice(0, ia);
  if (bd == 1) for (let y = .72; y < h + .2; y += .42) q.push(p(box(w + .04, .04, d + .04), '#7A5030', 0, y, 0));
  if (bd == 2) { // beberapa bata menonjol, supaya dindingnya terlihat tersusun
    const sisi = (L, n, taruh) => { for (let i = 0; i < n; i++) { const b = Math.floor(acak(i + L) * (h / .22 - 1)), x = (Math.floor(acak(i * 3 + L) * (L / .5 - 1)) + (b % 2 ? .75 : .5)) * .5 - L / 2 + .1; taruh(x, .5 + b * .22, new THREE.Color(wd).offsetHSL(0, 0, i % 2 ? .07 : -.07)); } };
    sisi(w - .3, Math.round(w * 6), (x, y, c) => q.push(p(box(.42, .16, .04), c, x, y, d / 2 + .005, { m: 0 }))); for (const s of [-1, 1]) sisi(d - .3, Math.round(d * 4), (z, y, c) => q.push(p(box(.04, .16, .42), c, s * (w / 2 + .005), y, z, { m: 0 })));
  }
  return q;
}
// lubang pintu dan jendela yang belum dipasangi daun
const lubang = (d, pintu, jendela) => [...(pintu == null ? [] : [p(box(1.3, 1.9, .1), '#2A1C16', pintu, 1.25, d / 2 + .03, { m: 0 })]), ...jendela.map((x) => p(box(1.2, 1, .1), '#2A1C16', x, 1.75, d / 2 + .03, { m: 0 }))];
const rangka = (w, d, h) => [-1, 0, 1].flatMap((i) => [-1, 1].map((j) => p(box(.2, h, .2), '#C98443', i * w / 2, h / 2 + .3, j * d / 2))).concat([.55, 1].flatMap((k) => [-1, 1].flatMap((j) => [p(box(w + .3, .16, .16), '#A8703C', 0, h * k + .22, j * d / 2), p(box(.16, .16, d + .3), '#A8703C', j * w / 2, h * k + .22, 0)])));
const PINTU = [0, -.8, 0, 0], JENDELA = [[], [1], [-2.1, 2.1], [-2.1, 2.1]];

// r: [tingkat, sudah jadi (K.PALU), warna dinding, warna atap, bahan dinding, bahan atap, tambahan (bit)]
function rumahku(r) {
  r = [r[0], r[1], r[2] || 0, r[3] || 0, r[4] || 0, r[5] || 0, r[6] || 0]; const g = new THREE.Group(), l = r[0], [w, d, h] = UKURAN[l], z = d / 2, px = PINTU[l], js = JENDELA[l], t = (i) => r[6] >> i & 1;
  const q = rakit(w, d, h, r, { pintu: px, jendela: js, ...(l < 2 ? { tinggiAtap: 1.3 } : { cerobong: 2 }) });
  if (l == 3) q.push(...geser(rakit(ATAS.w, ATAS.d, ATAS.h, r, { pintu: false, jendela: [0], tinggiAtap: 1.2 }), 0, ATAS.y, ATAS.z));
  if (t(0)) for (const x of js) q.push(p(box(1.3, .26, .34), '#8A5A34', x, 1.02, z + .22), ...[-.45, -.15, .15, .45].flatMap((i, n) => [p(sph(.13, 7, 5), '#4E9A3C', x + i, 1.2, z + .24, { m: 0 }), p(sph(.09, 7, 5), ['#FF8FA8', '#FFD84D', '#FFFFFF', '#E8415A'][n], x + i, 1.32, z + .28, { m: 0 })]));
  if (t(2)) q.push(p(box(2.5, .14, 1.5), '#C98443', px, .16, z + 1), ...[-1, 1].flatMap((i) => [p(box(.13, 2.1, .13), '#8A5A34', px + i * 1.1, 1.2, z + 1.6), p(box(.09, .09, 1.3), '#A8703C', px + i * 1.1, .8, z + 1)]), p(box(2.7, .12, 1.7), WSIRAP[r[3]], px, 2.42, z + .95, { r: [.2, 0, 0], m: 3 }));
  if (t(3)) { const y = l == 3 ? ATAS.y + ATAS.h + 1.5 : l == 2 ? h + 1.8 : h + 1.6, x = l == 3 ? 1.2 : -w * .3, zz = l == 3 ? ATAS.z : 0; q.push(p(cyl(.035, .035, .9, 6), '#5A5560', x, y + .4, zz), p(box(.8, .05, .05), '#5A5560', x, y + .55, zz), p(cone(.1, .2, 4), '#E0483A', x + .48, y + .55, zz, { r: [0, 0, -PI / 2] }), p(sph(.17, 8, 6), '#E0483A', x, y + .98, zz, { s: [1.2, .9, .4], m: 0 }), p(sph(.1, 8, 6), '#E0483A', x + .17, y + 1.15, zz, { s: [1, 1, .5], m: 0 }), p(cone(.05, .12, 5), '#FFC94A', x + .29, y + 1.14, zz, { r: [0, 0, -PI / 2] }), p(cone(.13, .3, 4), '#FFC94A', x - .22, y + 1.08, zz, { r: [0, 0, .7], s: [1, 1, .4] })); }
  g.add(mk(q)); kaca(g, js, 1.75, z + .09); if (l == 3) kaca(g, [0], ATAS.y + 1.75, ATAS.d / 2 + ATAS.z + .09);
  if (t(1)) { const x = px + (l < 2 ? -.85 : .95); g.add(mk([p(box(.08, .08, .3), '#5A5560', x, 2.2, z + .15), p(cone(.16, .12, 6), '#5A5560', x, 2.12, z + .3)])); g.add(mk([p(cyl(.1, .08, .22, 8), '#FFE9A8', x, 1.96, z + .3)], LAMP, false)); }
  return g;
}
// rumah beserta pekerjaan yang sedang berjalan. r seperti di atas, lalu [tingkat yang dibangun, tahap yang sudah selesai, bahan dinding, bahan atap]
function lahanRumah(r) {
  const [l, palu, dn, at] = r, t = r[7] || 0, s = r[8] || 0, baru = [t, 0, dn, at, r[9] || 0, r[10] || 0], g = new THREE.Group(), q = [];
  if (!t) return rumahku(r);
  if (palu >= K.PALU && !(t == 2 && s >= 3)) g.add(rumahku(r));
  const [w, d, h] = UKURAN[t];
  if (t < 3) {
    if (s < 1) q.push(...[-1, 1].flatMap((i) => [-1, 1].map((j) => p(cyl(.05, .05, .6, 6), '#C98443', i * (w / 2 + .3), .3, j * (d / 2 + .3)))), ...[-1, 1].flatMap((i) => [p(box(w + .6, .04, .04), '#FFFFFF', 0, .45, i * (d / 2 + .3), { m: 0 }), p(box(.04, .04, d + .6), '#FFFFFF', i * (w / 2 + .3), .45, 0, { m: 0 })]));
    else if (s < 3) q.push(p(box(w + .5, .3, d + .5), '#BDB3A4', 0, .15, 0));
    if (s == 2) q.push(...rangka(w, d, h));
    if (s >= 3) q.push(...rakit(w, d, h, baru, { pintu: false, tanpaAtap: s < 4, tinggiAtap: t < 2 ? 1.3 : undefined }), ...lubang(d, PINTU[t], JENDELA[t]));
  } else {
    if (s >= 1) q.push(p(box(w + 1.1, .36, d + 1), '#A8A195', 0, .18, 0));
    if (s == 2) q.push(...geser(rangka(ATAS.w, ATAS.d, ATAS.h), 0, ATAS.y, ATAS.z));
    if (s >= 3) q.push(...geser([...rakit(ATAS.w, ATAS.d, ATAS.h, baru, { pintu: false, tanpaAtap: s < 4, tinggiAtap: 1.2 }), ...lubang(ATAS.d, null, [0])], 0, ATAS.y, ATAS.z));
  }
  // tumpukan bahan, dan tenda selama belum punya rumah
  q.push(...geser(BARANG.papan.b(), -3.7, 0, 3.5, 2.2), ...geser(BARANG[t > 1 ? 'bata' : 'kayu'].b(), -2.6, 0, 4, 1.8), p(cyl(.05, .05, 1.1, 6), '#8A5220', -4.4, .55, 3.7), p(box(.7, .42, .06), '#FFE3A0', -4.4, 1.05, 3.72), p(PRISMA3, '#C9523A', -4.4, 1.06, 3.77, { r: [PI / 2, 0, 0], s: [.17, .03, .17], m: 0 }));
  if (palu < K.PALU) q.push(p(cone(1.75, 2, 4), '#E8A23A', -5.6, 1, -.6, { r: [0, PI / 4, 0], m: 0 }), p(cone(.62, 1.3, 3), '#5A3A22', -5.6, .65, .2, { r: [-.3, 0, 0], s: [1, 1, .35], m: 0 }), p(cyl(.04, .04, .5, 5), '#8A5220', -5.6, 2.15, -.6), p(box(.36, .2, .03), '#E0483A', -5.4, 2.28, -.6, { m: 0 }));
  g.add(mk(q)); return g;
}
const PRISMA3 = new THREE.CylinderGeometry(1, 1, 1, 3);
G.mejaTukangB = () => [p(box(1.9, .14, .9), '#D19A5C', 0, .86, 0, { m: 3 }), ...[-1, 1].flatMap((i) => [-1, 1].map((j) => p(box(.14, .8, .14), '#8A5220', i * .8, .4, j * .33))), p(box(1.6, .08, .6), '#A8703C', 0, .3, 0), ...geser(BARANG.papan.b(), -.45, .93, 0, .9), p(box(.5, .16, .02), '#C3CBD6', .4, 1.02, .05, { r: [-1.2, .3, 0], m: 0 }), p(box(.16, .16, .07), '#C9523A', .7, 1, -.04, { r: [-1.2, .3, 0] }), p(cyl(.03, .03, .4, 6), '#8A5220', .1, 1, .3, { r: [0, .4, PI / 2] }), p(box(.1, .1, .2), '#5A5560', -.08, 1, .38, { r: [0, .4, 0] })];
Object.assign(G, { rumahku, lahanRumah, WDINDING, WATAP });
}
