'use strict';
// Kosmetik tokoh pemain: bentuk, harga, dan syaratnya. Lemari untuk memakainya ada di lemari.js.
{
const { PI, box, cyl, sph, cone, cap, tor, p } = G;
// bentuk pipih dari gambar: bintang dan hati
const pipih = (gambar, k, tebal = .05) => { const s = new THREE.Shape(); gambar(s); const g = new THREE.ExtrudeGeometry(s, { depth: tebal / k, bevelEnabled: false, curveSegments: 8 }); g.scale(k, k, k); return g; };
const bintang = (k, t) => pipih((s) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? .45 : 1, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); }, k, t);
const hati = (k, t) => pipih((s) => { s.moveTo(0, -1); s.bezierCurveTo(-1.5, 0, -1.1, 1, -.5, .9); s.bezierCurveTo(-.2, .9, 0, .7, 0, .45); s.bezierCurveTo(0, .7, .2, .9, .5, .9); s.bezierCurveTo(1.1, 1, 1.5, 0, 0, -1); }, k, t);
// sayap: lembaran melengkung dari titik-titik tepinya (sisi kanan; sisi kiri dicerminkan lewat putaran)
const lembar = (titik, t = .03) => pipih((s) => { s.moveTo(...titik[0]); s.splineThru(titik.slice(1).map((a) => new THREE.Vector2(...a))); s.closePath(); }, 1, t);
const keliling = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * PI * 2)).flat();
// titik di permukaan baju: a sudut (PI / 2 = depan), y tinggi
const diBaju = (a, y) => { const d = Math.max(0, Math.abs(y - .74) - .15), r = Math.sqrt(Math.max(0, .283 ** 2 - d * d)); return [Math.cos(a) * r, y, Math.sin(a) * r * .85]; };
const kanan = (f) => [-1, 1].flatMap(f);

// tempat memakai. Yang di kepala dan wajah ikut gerak kepala; sisanya menempel di badan.
G.TEMPAT = { kepala: 'Kepala', wajah: 'Wajah', leher: 'Leher', punggung: 'Punggung', motif: 'Motif baju' };
// ===== DAFTAR KOSMETIK =====
// id, t: tempat, n: nama, b: harga koin, lv: level minimal, atau misi: hadiah misi (id di cerita.js), m: potongan modelnya
// Titik nol kepala dan wajah ada di tengah kepala (jari-jari 0.5, wajah menghadap +z); titik nol lainnya di tanah.
const KOSMETIK = [
  { id: 'bunga', t: 'kepala', n: 'Mahkota bunga', misi: 'chen1', m: () => [p(tor(.45, .035), '#5FAE4E', 0, .27, -.05, { r: [PI / 2, 0, 0] }), ...keliling(9, (i, a) => { const x = Math.cos(a) * .47, z = Math.sin(a) * .47 - .05, c = ['#FF8FA8', '#FFFFFF', '#FFC94A'][i % 3]; return [...keliling(5, (_, b) => [p(sph(.05, 6, 5), c, x + Math.cos(b) * .06 * Math.sin(a), .29 + Math.sin(b) * .06, z - Math.cos(b) * .06 * Math.cos(a))]), p(sph(.04, 6, 5), i % 3 == 2 ? '#E8743A' : '#F2B24C', x * 1.06, .29, (z + .05) * 1.06 - .05)]; })] },
  { id: 'pita', t: 'kepala', n: 'Pita merah', b: 40, lv: 1, m: () => [...kanan((i) => [p(sph(.17, 12, 8), '#E8415A', .1 + i * .17, .53, .1, { s: [1.1, .8, .5], r: [0, 0, i * .35] }), p(cone(.07, .22, 6), '#C92F48', .1 + i * .08, .4, .15, { r: [0, 0, PI + i * .5], s: [1, 1, .4] })]), p(sph(.08, 10, 8), '#C92F48', .1, .53, .15)] },
  { id: 'kucing', t: 'kepala', n: 'Telinga kucing', b: 80, lv: 2, m: () => [p(tor(.49, .03, PI), '#3A3A44', 0, .06, 0), ...kanan((i) => [p(cone(.15, .3, 4), '#3A3A44', i * .28, .56, 0, { s: [1, 1, .55], r: [0, 0, -i * .3] }), p(cone(.09, .19, 4), '#FF9DBB', i * .275, .54, .055, { s: [1, 1, .4], r: [0, 0, -i * .3] })])] },
  { id: 'kelinci', t: 'kepala', n: 'Telinga kelinci', misi: 'rini1', m: () => [p(tor(.49, .03, PI), '#FFFFFF', 0, .06, 0), ...kanan((i) => [p(cap(.1, .34), '#FFFFFF', i * .2, .76, 0, { s: [1, 1, .55], r: [0, 0, -i * .16] }), p(cap(.055, .28), '#FF9DBB', i * .2, .76, .05, { s: [1, 1, .4], r: [0, 0, -i * .16] })])] },
  { id: 'helm', t: 'kepala', n: 'Helm penambang', misi: 'karta2', m: () => [p(new THREE.SphereGeometry(.55, 20, 10, 0, PI * 2, 0, PI / 2), '#FFC21A', 0, .12, -.05), p(cyl(.62, .62, .04, 22), '#F0A80E', 0, .13, .01), p(box(.1, .06, .9), '#F0A80E', 0, .62, -.05), p(cyl(.13, .13, .12, 14), '#4A4A55', 0, .36, .46, { r: [PI / 2, 0, 0] }), p(cyl(.1, .1, .13, 14), '#FFF6C9', 0, .36, .47, { r: [PI / 2, 0, 0] })] },
  { id: 'penyihir', t: 'kepala', n: 'Topi penyihir', b: 220, lv: 3, m: () => [p(cyl(.72, .74, .05, 24), '#5A3F9E', 0, .3, -.03), p(cyl(.24, .44, .42, 16), '#6B4DB8', 0, .5, -.03), p(cone(.24, .46, 16), '#6B4DB8', .06, .9, -.06, { r: [-.1, 0, -.28] }), p(cyl(.43, .46, .1, 18), '#FFC94A', 0, .37, -.03), p(bintang(.1), '#FFE680', 0, .56, .36, { r: [-.4, 0, 0] })] },
  { id: 'bajaklaut', t: 'kepala', n: 'Topi bajak laut', b: 320, lv: 4, m: () => [p(sph(.5, 18, 10), '#2F2F3A', 0, .27, -.05, { s: [1, .75, 1] }), p(cyl(.72, .55, .3, 3), '#2F2F3A', 0, .36, -.02, { r: [0, PI, 0], s: [1.05, 1, .85] }), p(sph(.1, 10, 8), '#FFFFFF', 0, .47, .4, { s: [1, .9, .5] }), ...kanan((i) => [p(sph(.024, 6, 5), '#2A1512', i * .038, .475, .452), p(cap(.02, .22), '#FFFFFF', 0, .37, .41, { r: [0, 0, i * 1.2] })])] },
  { id: 'mahkota', t: 'kepala', n: 'Mahkota raja', b: 900, lv: 7, m: () => [p(cyl(.36, .33, .16, 20), '#FFC21A', 0, .5, -.04), ...keliling(7, (i, a) => { const x = Math.cos(a + .3) * .33, z = Math.sin(a + .3) * .33 - .04; return [p(cone(.09, .24, 4), '#FFC21A', x, .68, z), p(sph(.045, 8, 6), ['#E8415A', '#3FA8E0', '#4CC27A'][i % 3], x * 1.03, .81, z), p(sph(.035, 8, 6), ['#3FA8E0', '#4CC27A', '#E8415A'][i % 3], x * 1.1, .5, (z + .04) * 1.1 - .04)]; }), p(sph(.3, 14, 8), '#C92F48', 0, .5, -.04, { s: [1, .7, 1] })] },

  { id: 'badut', t: 'wajah', n: 'Hidung badut', b: 30, lv: 1, m: () => [p(sph(.085, 12, 8), '#F0302E', 0, -.04, .47), p(sph(.022, 6, 5), '#FFFFFF', .025, 0, .54)] },
  { id: 'kacabulat', t: 'wajah', n: 'Kacamata bulat', misi: 'darma2', m: () => [...kanan((i) => [p(new THREE.TorusGeometry(.13, .02, 8, 24), '#C9A227', i * .17, 0, .47), p(cap(.014, .4), '#C9A227', i * .4, .02, .24, { r: [PI / 2 - .05, 0, i * .35] })]), p(cap(.016, .05), '#C9A227', 0, .02, .48, { r: [0, 0, PI / 2] })] },
  { id: 'kacahitam', t: 'wajah', n: 'Kacamata hitam', b: 150, lv: 2, m: () => [...kanan((i) => [p(sph(.14, 14, 8), '#1E1E28', i * .17, 0, .44, { s: [1.05, .85, .42] }), p(box(.05, .02, .01), '#8FA2C0', i * .17 + .03, .045, .502, { r: [0, 0, .5] }), p(cap(.02, .4), '#1E1E28', i * .4, .02, .23, { r: [PI / 2 - .05, 0, i * .35] })]), p(box(.1, .035, .04), '#1E1E28', 0, .03, .48)] },
  { id: 'kumis', t: 'wajah', n: 'Kumis keriting', b: 100, lv: 3, m: () => kanan((i) => [p(cap(.035, .1), '#5A3420', i * .075, -.085, .46, { r: [0, 0, i * 1.3] }), p(new THREE.TorusGeometry(.055, .024, 8, 14, PI * 1.2), '#5A3420', i * .175, -.055, .435, { r: [0, 0, i > 0 ? PI : -PI * .2] })]) },
  { id: 'kacahati', t: 'wajah', n: 'Kacamata hati', b: 380, lv: 5, m: () => [...kanan((i) => [p(hati(.155, .05), '#FF4F7B', i * .175, .005, .44), p(cap(.018, .4), '#C92F5A', i * .41, .03, .23, { r: [PI / 2 - .05, 0, i * .35] })]), p(box(.07, .03, .03), '#C92F5A', 0, .05, .47)] },

  { id: 'dasi', t: 'leher', n: 'Dasi kupu-kupu', b: 50, lv: 1, m: () => [...kanan((i) => [p(cone(.09, .17, 4), '#2F6FD0', i * .09, 1, .24, { r: [0, 0, i * PI / 2], s: [1, 1, .5] })]), p(sph(.045, 8, 6), '#1F4FA0', 0, 1, .26)] },
  { id: 'kerang', t: 'leher', n: 'Kalung kerang', misi: 'sinta1', m: () => [p(tor(.2, .014), '#C9A06A', 0, 1.0, .02, { r: [PI / 2 + .35, 0, 0] }), ...[-2, -1, 0, 1, 2].map((i) => p(sph(i ? .04 : .065, 10, 6), i % 2 ? '#FFFFFF' : '#FFB8A0', i * .075, .92 + Math.abs(i) * .022, .255 - Math.abs(i) * .018, { s: [1, 1.1, .5] }))] },
  { id: 'syal', t: 'leher', n: 'Syal hangat', b: 120, lv: 2, m: () => [p(tor(.2, .085), '#E8743A', 0, 1.05, 0, { r: [PI / 2, 0, 0] }), p(cap(.075, .3), '#E8743A', -.14, .84, .24, { r: [.1, 0, -.1], s: [1, 1, .5] }), ...[.76, .86].map((y) => p(box(.16, .045, .085), '#FFF1D6', -.14 - (.84 - y) * .1, y, .245, { r: [.1, 0, -.1] }))] },
  { id: 'medali', t: 'leher', n: 'Medali penolong', misi: 'lurah2', m: () => [...kanan((i) => [p(box(.05, .26, .02), i > 0 ? '#E0302E' : '#FFFFFF', i * .07, .93, .25, { r: [-.15, 0, -i * .45] })]), p(cyl(.115, .115, .035, 22), '#FFC21A', 0, .77, .27, { r: [PI / 2, 0, 0] }), p(bintang(.075, .02), '#FFF3B0', 0, .77, .285)] },

  { id: 'jubah', t: 'punggung', n: 'Jubah pahlawan', b: 180, lv: 2, m: () => { const g = new THREE.CylinderGeometry(.22, .5, .78, 18, 6, true, PI * .62, PI * .76), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = (.39 - y) / .78; P.setZ(i, P.getZ(i) - k * k * .14 + Math.sin(P.getX(i) * 22) * .02 * k); } g.computeVertexNormals(); const dalam = g.clone(), I = dalam.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; dalam.computeVertexNormals(); return [p(g, '#D92B3A', 0, .68, -.08), p(dalam, '#A81F2C', 0, .68, -.07), ...kanan((i) => [p(sph(.05, 8, 6), '#FFC21A', i * .17, 1.02, .16)])]; } },
  { id: 'kura', t: 'punggung', n: 'Cangkang kura-kura', b: 260, lv: 3, m: () => [p(sph(.36, 16, 12), '#4C9A4A', 0, .76, -.27, { s: [.95, 1.1, .62] }), p(tor(.35, .05), '#F2DFA0', 0, .76, -.24, { s: [.97, 1.12, 1] }), ...[[0, .8, 0], [.17, .93, 1], [-.17, .93, 1], [.17, .64, 1], [-.17, .64, 1]].map(([x, y, t]) => p(cyl(.085, .1, .05, 6), '#357A38', x, y, -.27 - (t ? .165 : .215), { r: [PI / 2 - (y - .76) * .9, 0, x * 1.4] }))] },
  { id: 'balon', t: 'punggung', n: 'Balon warna-warni', b: 300, lv: 4, m: () => [[-.3, 2.35, '#F0445A'], [.28, 2.45, '#3FA8E0'], [0, 2.75, '#FFC94A']].flatMap(([x, y, c], i) => { const z = -.55 - i * .06, dy = y - .3 - .95, n = Math.hypot(x, dy); return [p(sph(.25, 14, 10), c, x, y, z, { s: [1, 1.18, 1] }), p(cone(.05, .07, 6), c, x, y - .31, z), p(cyl(.008, .008, n, 4), '#FFFFFF', x / 2, .95 + dy / 2, (z - .24) / 2, { r: [Math.atan2(z + .24, dy), 0, -Math.atan2(x, dy)] })]; }) },
  { id: 'kupu', t: 'punggung', n: 'Sayap kupu-kupu', b: 480, lv: 5, m: () => kanan((i) => { const o = (x, y, z) => ({ r: [0, i > 0 ? .35 : PI - .35, 0], x: x * i, y, z }), f = (g, c, dx, y, dz) => { const a = o(dx, y, dz); return p(g, c, a.x, a.y, a.z, { r: a.r }); }; return [f(lembar([[0, 0], [.22, .42], [.62, .56], [.7, .22], [.4, -.02], [0, 0]]), '#7A4FD0', .05, .88, -.29), f(lembar([[0, 0], [.4, -.04], [.52, -.3], [.28, -.44], [.06, -.2], [0, 0]]), '#F0609A', .05, .86, -.29), f(lembar([[.12, .1], [.28, .38], [.54, .44], [.56, .24], [.34, .06], [.12, .1]], .05), '#B79AF5', .05, .88, -.3), f(lembar([[.1, -.06], [.34, -.1], [.4, -.27], [.26, -.33], [.1, -.06]], .05), '#FFB3D0', .05, .86, -.3)]; }) },
  { id: 'bidadari', t: 'punggung', n: 'Sayap bulu putih', b: 1200, lv: 8, m: () => kanan((i) => Array.from({ length: 7 }, (_, n) => p(sph(.1, 10, 8), n % 2 ? '#F2F7FF' : '#FFFFFF', i * (.2 + n * .075), 1.16 + Math.sin(n * .42) * .12 - n * .03, -.32 - n * .012, { s: [.75, 2.7 - n * .16, .35], r: [0, 0, i * (.25 + n * .13)] }))) },

  { id: 'garis', t: 'motif', n: 'Baju garis', b: 30, lv: 1, m: () => [.58, .7, .82].map((y) => p(new THREE.TorusGeometry(.272, .022, 6, 28), '#FFFFFF', 0, y, 0, { r: [PI / 2, 0, 0], s: [1, .85, 1] })) },
  { id: 'polkadot', t: 'motif', n: 'Baju polkadot', b: 60, lv: 1, m: () => [.58, .72, .86].flatMap((y, j) => keliling(8, (i, a) => { const [x, h, z] = diBaju(a + j % 2 * PI / 8, y); return [p(sph(.036, 8, 6), '#FFFFFF', x, h, z)]; })) },
  { id: 'kodok', t: 'motif', n: 'Baju kodok', b: 140, lv: 2, m: () => [p(cyl(.292, .27, .2, 22), '#3F6FB8', 0, .6, 0, { s: [1, 1, .87] }), p(box(.3, .24, .06), '#3F6FB8', 0, .81, .255), p(box(.13, .08, .05), '#2F5596', 0, .8, .27), ...kanan((i) => [p(box(.05, .2, .03), '#3F6FB8', i * .13, .96, .2, { r: [-.45, 0, 0] }), p(sph(.026, 8, 6), '#FFC94A', i * .12, .89, .287)])] },
  { id: 'hati', t: 'motif', n: 'Baju hati', b: 200, lv: 3, m: () => [p(hati(.13, .05), '#FF6F91', 0, .76, .222), p(hati(.075, .06), '#FFD3DE', 0, .765, .224)] },
  { id: 'bintang', t: 'motif', n: 'Baju bintang', b: 280, lv: 4, m: () => [p(bintang(.14, .05), '#FFD84D', 0, .75, .222), ...[[2.3, .62], [.84, .62], [2.35, .88], [.8, .88]].map(([a, y]) => { const [x, h, z] = diBaju(a, y); return p(bintang(.045, .03), '#FFFFFF', x, h, z - .005, { r: [0, PI / 2 - a, 0] }); })] },
].map((a) => ({ ...a, m: () => a.m().map((q) => ({ ...q, m: 0 })) }));
const cari = Object.fromEntries(KOSMETIK.map((a) => [a.id + '@' + a.t, a]));
// kosmetik di sebuah tempat, atau undefined kalau tidak ada
G.kosmetik = (t, id) => cari[id + '@' + t];
G.KOSMETIK = KOSMETIK;
// memasang kosmetik pada tokoh pemain
G.pasangKosmetik = function (o, g) {
  for (const t in G.TEMPAT) { const k = G.kosmetik(t, g[t]); if (k) o.userData[t == 'kepala' || t == 'wajah' ? 'hd' : 'bd'].add(G.mk(k.m())); }
  o.userData.tanpaRansel = !!G.kosmetik('punggung', g.punggung); return o;   // tempat ransel dipakai kosmetik punggung
};
}
