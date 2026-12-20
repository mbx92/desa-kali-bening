'use strict';
// Model 3D: tokoh, hewan, barang, bangunan, pohon, dan perabot. Semuanya dirakit dari bentuk dasar.
{
const { PI, rnd, box, cyl, sph, cone, cap, tor, PRISMA, p, geser, mk, GLOW, LAMP } = G;

// ---- warna tiap musim: 0 semi, 1 panas, 2 gugur, 3 dingin
G.MUSIM = ['Musim Semi', 'Musim Panas', 'Musim Gugur', 'Musim Dingin'];
G.WARNA = [
  { tanah: '#8CCB5E', bintik: ['#7EBE52', '#9AD66B'], daun: ['#6FC25A', '#8AD070', '#FFC6D4'], semak: ['#5FAE4E', '#74C25C'], bunga: 1 },
  { tanah: '#7FC455', bintik: ['#72B74B', '#8ECF62'], daun: ['#4FA043', '#5FB24C', '#74C25C'], semak: ['#4F9A48', '#64B255'], bunga: 1 },
  { tanah: '#B9B65E', bintik: ['#AAA853', '#C9C46E'], daun: ['#E8963A', '#D9742B', '#F2C14E'], semak: ['#C98443', '#D9A04E'], bunga: 0 },
  { tanah: '#EEF5F7', bintik: ['#DDEAEE', '#FFFFFF'], daun: ['#DCEAF0', '#EAF4F8', '#FFFFFF'], semak: ['#D5E6EE', '#EAF4F8'], bunga: 0 },
];

// ---- tokoh
const KULIT = ['#F6CDA9', '#E0A679', '#B97A50', '#8A5535'], BAJU = ['#E0483A', '#2F8FD0', '#F2A82C', '#3FA86A', '#B565C9'], TOPI = ['tanpa', 'koki', 'petani', 'naga'];
function kepala(sk, hair, kind) {
  const q = [p(sph(.46, 20, 14), sk, 0, 0, 0, { s: [1, .94, .94] }), p(sph(.09, 8, 6), sk, -.45, -.02, 0), p(sph(.09, 8, 6), sk, .45, -.02, 0)];
  for (const i of [-1, 1]) q.push(p(sph(.07, 10, 8), '#2A1512', i * .17, .0, .41, { s: [1, 1.3, .5] }), p(sph(.024, 6, 5), '#FFFFFF', i * .17 + .02, .035, .45), p(sph(.07, 8, 6), '#F29A86', i * .28, -.13, .36, { s: [1, .65, .4] }));
  q.push(p(tor(.08, .018, PI), '#9A3B2C', 0, -.12, .425, { r: [0, 0, PI] }), p(new THREE.SphereGeometry(.5, 20, 12, 0, PI * 2, 0, PI * .5), hair, 0, .05, -.05, { r: [-.32, 0, 0] }), p(sph(.46, 16, 10), hair, 0, .02, -.12, { s: [1.03, .98, .9] }));
  if (kind == 'cepol') for (const i of [-1, 1]) q.push(p(sph(.19), hair, i * .36, .42, -.05), p(tor(.13, .04), '#E0483A', i * .31, .34, -.05, { r: [PI / 2, i * .6, 0] }));
  if (kind == 'kuncir') q.push(p(sph(.15), '#E0483A', 0, .22, -.5, { s: [1, 1, .5] }), p(cap(.15, .35), hair, 0, -.08, -.66, { r: [.35, 0, 0] }));
  if (kind == 'ikal') for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; q.push(p(sph(.17, 8, 6), hair, Math.cos(a) * .36, .32 + Math.sin(i * 2) * .05, Math.sin(a) * .34 - .1)); }
  if (kind == 'nenek') q.push(p(sph(.22), hair, 0, .5, -.15), p(cyl(.025, .025, .7, 6), '#C9382A', 0, .5, -.15, { r: [0, 0, 1.2] }), ...[-1, 1].map((i) => p(tor(.13, .022), '#C9382A', i * .17, 0, .45)), p(box(.1, .03, .03), '#C9382A', 0, .01, .46));
  if (kind == 'pak') for (const i of [-1, 1]) q.push(p(cap(.035, .14), hair, i * .09, -.1, .44, { r: [0, 0, i * 1.15] }));
  if (kind == 'jenggot') q.push(p(sph(.2, 10, 8), hair, 0, -.3, .3, { s: [1.3, .9, .7] }));
  return mk(q);
}
function topi(k) {
  if (k == 'koki') return mk([p(cyl(.36, .34, .26, 14), '#FFFFFF', 0, .5, -.04), p(sph(.3), '#FFFFFF', -.18, .74, -.04), p(sph(.3), '#FFFFFF', .18, .74, -.04), p(sph(.32), '#FFFFFF', 0, .82, -.04)]);
  if (k == 'petani') return mk([p(cone(.86, .5, 20), '#E5C271', 0, .56, -.02), p(tor(.84, .03), '#B88F3E', 0, .32, -.02, { r: [PI / 2, 0, 0] })]);
  if (k == 'naga') return mk([p(sph(.54, 16, 10), '#E0483A', 0, .2, -.12, { s: [1, .85, .95] }), p(sph(.2), '#FFC94A', 0, .6, .22), ...[-1, 1].flatMap((i) => [p(sph(.15), '#FFFFFF', i * .24, .56, .28), p(sph(.07), '#2A1512', i * .24, .57, .41), p(cone(.1, .42, 8), '#FFC94A', i * .32, .82, -.1, { r: [-.3, 0, -i * .4] }), p(sph(.15), '#3FA86A', i * .5, .35, -.1)])]);
  return null;
}
function orang({ sk, hair, kind, baju, celana = '#4A5A8A', rok, k = 1, hat }) {
  const o = new THREE.Group(), bd = new THREE.Group(); o.add(bd);
  bd.add(mk([p(rok ? cone(.46, .95, 16) : cap(.28, .3), baju, 0, rok ? .78 : .74, 0, { s: [1, 1, .85] }), p(box(.07, .34, .05), '#FFC94A', .08, .86, rok ? .24 : .23, { r: [rok ? -.3 : 0, 0, .25] }), p(tor(.17, .045), '#FFC94A', 0, 1.06, 0, { r: [PI / 2, 0, 0] })]));
  const hd = new THREE.Group(); hd.position.y = 1.46; hd.add(kepala(sk, hair, kind)); const t = topi(hat); if (t) hd.add(t); bd.add(hd);
  const arm = (i) => { const a = new THREE.Group(); a.position.set(i * .31, 1, 0); a.add(mk([p(cap(.095, .28), baju, i * .06, -.16, 0, { r: [0, 0, i * .3] }), p(sph(.105, 10, 8), sk, i * .13, -.4, 0)])); bd.add(a); return a; };
  const leg = (i) => { const a = new THREE.Group(); a.position.set(i * .14, .46, 0); a.add(mk([p(cap(.11, .2), celana, 0, -.17, 0), p(sph(.14, 10, 8), '#3A1715', 0, -.38, .05, { s: [1, .62, 1.35] })])); o.add(a); return a; };
  o.userData = { bd, hd, aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1), jt: rnd(0, 9) }; o.scale.setScalar(k); return o;
}
const rupa = (g) => orang({ sk: KULIT[g.kulit], hair: ['#2A1512', '#2A1512', '#3B1F14', '#4A2A18'][g.rambut], kind: ['pendek', 'cepol', 'kuncir', 'ikal'][g.rambut], baju: BAJU[g.baju], hat: TOPI[g.topi] });
// gerakan badan: jalan, lambai, joget, lompat, mengayun alat
function gerak(o, sp, d) {
  const u = o.userData, t = G.t; u.jt += d * (2 + sp * 2.1);
  const a = Math.sin(u.jt * 1.2) * Math.min(1, sp / 3) * .75; u.lL.rotation.x = a; u.lR.rotation.x = -a;
  u.ayun = Math.max(0, (u.ayun || 0) - d * 3);
  u.aL.rotation.x = u.jinjing ? -.3 : -a; u.aR.rotation.x = u.ayun ? -2.4 * Math.sin(u.ayun * PI) : a;
  u.aR.rotation.z = u.lambai > 0 ? 2.5 + Math.sin(t * 12) * .35 : 0;
  u.lambai = Math.max(0, (u.lambai || 0) - d); u.joget = Math.max(0, (u.joget || 0) - d);
  u.bd.rotation.y = u.joget ? Math.sin(u.joget * 5) * .9 : 0; u.bd.rotation.z = u.joget ? Math.sin(u.joget * 10) * .16 : 0;
  if (u.joget) { u.aL.rotation.z = -1.6 + Math.sin(u.joget * 10); u.aR.rotation.z = 1.6 + Math.sin(u.joget * 10); } else u.aL.rotation.z = u.jinjing ? -.3 : 0;
  u.bd.position.y = Math.abs(Math.sin(u.jt * 1.2)) * Math.min(1, sp / 3) * .09; u.hd.rotation.z = Math.sin(u.jt * .6) * .05;
  u.lompat = Math.max(0, (u.lompat || 0) - d * 2); o.position.y = (u.naik ? 1.25 : 0) + Math.sin(u.lompat * PI) * .7;
  // duduk di atas kuda: kaki mengangkang ke depan
  if (u.naik) { u.lL.rotation.x = u.lR.rotation.x = -1.2; u.lL.rotation.z = -.55; u.lR.rotation.z = .55; } else u.lL.rotation.z = u.lR.rotation.z = 0;
}
Object.assign(G, { KULIT, BAJU, TOPI, orang, rupa, gerak });

// ---- hewan
const ayam = () => mk([p(sph(.26, 12, 8), '#E9A24C', 0, .36, 0, { s: [.9, .9, 1.1] }), p(sph(.16, 10, 8), '#F2B866', 0, .68, .18), p(cone(.06, .14, 6), '#F2D03A', 0, .67, .36, { r: [PI / 2, 0, 0] }), p(sph(.07, 6, 5), '#E0483A', 0, .85, .16, { s: [.5, 1, 1.4] }), p(cone(.14, .34, 6), '#B8602A', 0, .5, -.3, { r: [-.7, 0, 0] }), p(sph(.025, 6, 5), '#2A1512', -.09, .72, .29), p(sph(.025, 6, 5), '#2A1512', .09, .72, .29), p(cyl(.02, .02, .2, 4), '#F2982C', -.08, .1, 0), p(cyl(.02, .02, .2, 4), '#F2982C', .08, .1, 0)]);
const domba = () => mk([p(sph(.36), '#FFF8F0', 0, .55, 0, { s: [.9, .85, 1.15] }), ...[0, 1, 2, 3, 4, 5, 6].map((i) => p(sph(.17, 8, 6), '#FFFFFF', Math.cos(i * .9) * .24, .68 + (i % 2) * .08, Math.sin(i * .9) * .32)), p(sph(.19), '#5A4A48', 0, .68, .46, { s: [.85, 1, 1] }), ...[-1, 1].flatMap((i) => [p(sph(.035, 6, 5), '#FFFFFF', i * .08, .73, .63), p(sph(.07, 6, 5), '#5A4A48', i * .2, .72, .42, { s: [1.5, .6, .8] }), ...[-.2, .2].map((z) => p(cyl(.055, .055, .3, 6), '#5A4A48', i * .16, .15, z))])]);
const sapi = () => mk([p(cap(.36, .5), '#FFFFFF', 0, .75, 0, { r: [PI / 2, 0, 0] }), p(sph(.2), '#3A3A44', .24, .9, .1, { s: [.8, 1, 1.2] }), p(sph(.2), '#3A3A44', -.22, .85, -.3, { s: [.8, 1, 1.1] }), p(sph(.27), '#FFFFFF', 0, 1.1, .66), p(sph(.17), '#F5B5A8', 0, 1.02, .86, { s: [1.15, .8, .8] }), p(sph(.1), '#F2A0A0', 0, .42, -.15), ...[-1, 1].flatMap((i) => [p(sph(.04, 6, 5), '#2A1512', i * .13, 1.18, .88), p(cone(.05, .18, 6), '#E9D3AE', i * .15, 1.38, .62), p(sph(.09, 6, 5), '#3A3A44', i * .3, 1.16, .6, { s: [1.4, .6, .7] }), ...[-.3, .3].map((z) => p(cyl(.08, .08, .44, 8), '#FFFFFF', i * .2, .22, z))])]);
const kucing = () => mk([p(cap(.2, .36), '#F2F2F2', 0, .34, 0, { r: [PI / 2, 0, 0] }), p(sph(.24, 12, 10), '#F2F2F2', 0, .58, .36), p(cone(.09, .18, 4), '#3A3A44', -.13, .82, .34), p(cone(.09, .18, 4), '#3A3A44', .13, .82, .34), p(sph(.14, 8, 6), '#3A3A44', .08, .46, -.12, { s: [1.1, .8, 1.4] }), p(cap(.045, .4), '#3A3A44', 0, .6, -.42, { r: [-.5, 0, 0] }), p(sph(.035, 6, 5), '#2A1512', -.09, .6, .57), p(sph(.035, 6, 5), '#2A1512', .09, .6, .57), p(sph(.03, 6, 5), '#F29A86', 0, .53, .6), ...[-.1, .1].flatMap((x) => [-.18, .18].map((z) => p(cyl(.05, .05, .24, 6), '#F2F2F2', x, .12, z)))]);
const jerami = () => mk([0, 1, 2, 3, 4, 5, 6].map((i) => p(cone(.05, .5, 5), i % 2 ? '#E8C25A' : '#8CC95A', (i - 3) * .05, .25, (i % 3 - 1) * .05, { r: [0, 0, (3 - i) * .13] })));
const bebek = () => mk([p(sph(.34, 12, 8), '#FFFFFF', 0, .3, 0, { s: [.85, .75, 1.15] }), p(sph(.2, 10, 8), '#FFFFFF', 0, .68, .28), p(cone(.1, .22, 8), '#F2982C', 0, .66, .5, { r: [PI / 2, 0, 0] }), p(sph(.03, 6, 5), '#2A1512', -.1, .74, .42), p(sph(.03, 6, 5), '#2A1512', .1, .74, .42), p(cone(.14, .25, 6), '#FFFFFF', 0, .44, -.4, { r: [-1, 0, 0] }), p(cyl(.025, .025, .14, 4), '#F2982C', -.1, .07, 0), p(cyl(.025, .025, .14, 4), '#F2982C', .1, .07, 0)]);
// kuda tunggangan: punggungnya setinggi 0.95
const kuda = () => mk([p(cap(.36, .9), '#A8703C', 0, .95, 0, { r: [PI / 2, 0, 0] }), p(cap(.2, .5), '#A8703C', 0, 1.35, .72, { r: [.9, 0, 0] }), p(sph(.24), '#A8703C', 0, 1.62, 1, { s: [.85, .9, 1.35] }), p(sph(.13), '#E8C898', 0, 1.56, 1.28, { s: [1, .9, 1] }), p(box(.1, .5, .5), '#5E3A1C', 0, 1.5, .6, { r: [.9, 0, 0] }), p(cap(.07, .5), '#5E3A1C', 0, .85, -.85, { r: [-.5, 0, 0] }), ...[-1, 1].flatMap((i) => [p(cone(.07, .16, 4), '#A8703C', i * .13, 1.86, .9), p(sph(.035, 6, 5), '#2A1512', i * .19, 1.66, 1.12), ...[-.5, .45].map((z) => p(cyl(.09, .08, .7, 8), '#8A5A34', i * .22, .35, z)), ...[-.5, .45].map((z) => p(cyl(.1, .1, .1, 8), '#3A2A22', i * .22, .05, z))]), p(box(.6, .08, .5), '#C9382A', 0, 1.33, -.05)]);
Object.assign(G, { ayam, domba, sapi, kucing, jerami, bebek, kuda });

// ---- barang. n: nama, h: harga jual, e: tenaga kalau dimakan, b: potongan modelnya
const daun = (n, r, h, y) => Array.from({ length: n }, (_, i) => p(cone(.06, h, 6), i % 2 ? '#5DAA45' : '#7CC95A', Math.cos(i / n * PI * 2) * r, y, Math.sin(i / n * PI * 2) * r, { r: [Math.sin(i / n * PI * 2) * .5, 0, -Math.cos(i / n * PI * 2) * .5] }));
const kepalaKubis = () => [p(sph(.34, 12, 8), '#BEE07A', 0, .3, 0), ...[0, 1, 2, 3, 4].map((i) => p(sph(.3, 10, 6), i % 2 ? '#6FBF4A' : '#86CF5C', Math.cos(i * 1.256) * .26, .22, Math.sin(i * 1.256) * .26, { s: [1, .85, .5], r: [0, -i * 1.256 + PI / 2, 0] }))];
const BARANG = {
  lobak: { n: 'Lobak', h: 25, e: 6, b: () => [p(sph(.2), '#FFFFFF', 0, .19, 0, { s: [1, 1.1, 1] }), p(sph(.15), '#F3C6DA', 0, .3, 0), ...daun(5, .07, .26, .48)] },
  kentang: { n: 'Kentang', h: 50, e: 8, b: () => [p(sph(.2), '#C9A06A', -.06, .17, 0, { s: [1.2, .85, .9] }), p(sph(.15), '#B98D58', .14, .13, .08, { s: [1.1, .8, .9] }), p(sph(.03, 5, 4), '#8A6A3E', -.1, .26, .1), p(sph(.03, 5, 4), '#8A6A3E', .02, .2, .17)] },
  stroberi: { n: 'Stroberi', h: 40, e: 8, b: () => [p(sph(.2), '#E0384A', 0, .22, 0, { s: [1, 1.15, 1] }), ...[0, 1, 2, 3, 4, 5].map((i) => p(sph(.025, 5, 4), '#FFE08A', Math.cos(i * 1.05) * .185, .2 + (i % 2) * .09, Math.sin(i * 1.05) * .185)), ...daun(5, .09, .18, .44)] },
  tomat: { n: 'Tomat', h: 35, e: 8, b: () => [p(sph(.21), '#E8452F', 0, .21, 0, { s: [1.05, .92, 1.05] }), ...[0, 1, 2, 3, 4].map((i) => p(cone(.04, .16, 4), '#4E9A3C', Math.cos(i * 1.256) * .07, .4, Math.sin(i * 1.256) * .07, { r: [Math.sin(i * 1.256) * 1.1, 0, -Math.cos(i * 1.256) * 1.1] }))] },
  jagung: { n: 'Jagung', h: 55, e: 10, b: () => [p(cap(.11, .3), '#FFD84D', 0, .3, 0), p(cone(.14, .4, 6), '#6FBF4A', -.08, .2, 0, { r: [0, 0, .25] }), p(cone(.14, .4, 6), '#86CF5C', .08, .2, 0, { r: [0, 0, -.25] })] },
  semangka: { n: 'Semangka', h: 150, e: 14, b: () => [p(sph(.26), '#3F9A4A', 0, .25, 0, { s: [1.15, .95, 1] }), ...[-1, 0, 1].map((i) => p(sph(.262, 10, 8), '#2A6E36', i * .13, .25, 0, { s: [.22, .95, 1] }))] },
  wortel: { n: 'Wortel', h: 35, e: 6, b: () => [p(cone(.16, .48, 12), '#F28A2E', 0, .24, 0, { r: [PI, 0, 0] }), ...daun(4, .05, .26, .58)] },
  ubi: { n: 'Ubi', h: 60, e: 10, b: () => [p(sph(.19), '#A8508A', 0, .16, 0, { s: [1.5, .8, .85] }), p(cone(.08, .2, 6), '#A8508A', .33, .16, 0, { r: [0, 0, -PI / 2] })] },
  labu: { n: 'Labu', h: 160, e: 14, b: () => [...[0, 1, 2, 3, 4].map((i) => p(sph(.2), i % 2 ? '#F0932B' : '#E67E22', Math.cos(i * 1.256) * .12, .2, Math.sin(i * 1.256) * .12, { s: [1, .95, 1] })), p(cyl(.035, .05, .16, 6), '#4E7A35', 0, .44, 0, { r: [0, 0, .2] })] },
  kubis: { n: 'Kubis', h: 55, e: 6, b: () => geser(kepalaKubis(), 0, 0, 0, .55) },
  persik: { n: 'Persik', h: 12, e: 8, b: () => [p(sph(.2, 10, 8), '#FF9A6B', 0, .2, 0), p(sph(.16, 8, 6), '#FFC08A', -.06, .25, .06), p(sph(.08, 6, 4), '#4E9A3C', .05, .4, 0, { s: [1.6, .4, .8] })] },
  apel: { n: 'Apel', h: 14, e: 8, b: () => [p(sph(.2, 10, 8), '#D93A32', 0, .2, 0, { s: [1, .95, 1] }), p(cyl(.02, .02, .12, 5), '#6B4A2A', 0, .42, 0), p(sph(.07, 6, 4), '#4E9A3C', .07, .44, 0, { s: [1.6, .4, .8] })] },
  telur: { n: 'Telur', h: 30, e: 10, b: () => [p(sph(.17), '#FFF1D6', 0, .2, 0, { s: [1, 1.25, 1] })] },
  wol: { n: 'Wol', h: 70, e: 0, b: () => [p(sph(.2), '#FFF8F0', 0, .2, 0), ...[0, 1, 2, 3, 4, 5].map((i) => p(sph(.1, 8, 6), '#FFFFFF', Math.cos(i * 1.05) * .16, .2 + (i % 2) * .1, Math.sin(i * 1.05) * .16))] },
  susu: { n: 'Susu', h: 90, e: 15, b: () => [p(cyl(.14, .15, .34, 14), '#FFFFFF', 0, .17, 0), p(cyl(.07, .13, .12, 14), '#FFFFFF', 0, .4, 0), p(cyl(.08, .08, .06, 12), '#3B8FD0', 0, .48, 0), p(cyl(.152, .152, .1, 14), '#8CC8F0', 0, .18, 0)] },
  kayu: { n: 'Kayu', h: 4, e: 0, b: () => [[0, .1, -.11], [0, .1, .11], [0, .28, 0]].flatMap((a) => [p(cyl(.1, .1, .5, 10), '#A8703C', ...a, { r: [0, 0, PI / 2] }), p(cyl(.075, .075, .52, 10), '#E8C898', ...a, { r: [0, 0, PI / 2] })]) },
  batu: { n: 'Batu', h: 4, e: 0, b: () => [p(sph(.2, 8, 6), '#A8A195', -.05, .15, 0, { s: [1.2, .8, 1] }), p(sph(.14, 7, 5), '#C9C2B4', .13, .12, .08)] },
  jiaozi: { n: 'Jiaozi', h: 0, e: 40, b: () => [0, 1, 2].flatMap((j) => [p(sph(.13, 10, 6), '#FFF0D2', [-.14, .14, 0][j], .12, [.06, .06, -.14][j], { s: [1.3, .8, .85] })]) },
  nasi: { n: 'Nasi kepal', h: 0, e: 25, b: () => [p(cone(.24, .34, 3), '#FFFFFF', 0, .19, 0, { s: [1, 1, .55] }), p(box(.2, .14, .19), '#2F3A2E', 0, .09, 0)] },
  sup: { n: 'Sup hangat', h: 0, e: 55, b: () => [p(cyl(.26, .16, .2, 16), '#E9D3AE', 0, .1, 0), p(cyl(.23, .23, .03, 16), '#F2A82C', 0, .2, 0), p(sph(.05, 6, 5), '#6FBF4A', .08, .22, .05), p(sph(.05, 6, 5), '#E8452F', -.07, .22, -.04)] },
};
// ikan: badan lonjong, ekor, sirip
const ikan = (c, c2, k = 1) => () => geser([p(sph(.2, 10, 8), c, 0, .2, 0, { s: [1.7, .9, .6] }), p(cone(.16, .26, 4), c2, -.42, .2, 0, { r: [0, 0, -PI / 2], s: [1, 1, .4] }), p(cone(.08, .16, 4), c2, 0, .38, 0, { s: [1, 1, .4] }), p(sph(.03, 6, 5), '#2A1512', .24, .24, .09), p(sph(.03, 6, 5), '#2A1512', .24, .24, -.09)], 0, 0, 0, k);
Object.assign(BARANG, {
  jamur: { n: 'Jamur', h: 20, e: 8, b: () => [p(cyl(.07, .09, .22, 8), '#FFF6E3', 0, .11, 0), p(sph(.2, 10, 6), '#E0483A', 0, .24, 0, { s: [1, .6, 1] }), ...[0, 1, 2].map((i) => p(sph(.04, 5, 4), '#FFFFFF', Math.cos(i * 2.1) * .11, .33, Math.sin(i * 2.1) * .11))] },
  beri: { n: 'Beri hutan', h: 15, e: 6, b: () => [...[0, 1, 2, 3].map((i) => p(sph(.1, 8, 6), i % 2 ? '#8A4FB0' : '#6E3A96', Math.cos(i * 1.57) * .1, .12 + (i % 2) * .08, Math.sin(i * 1.57) * .1)), p(sph(.08, 6, 4), '#4E9A3C', 0, .3, 0, { s: [1.6, .4, 1] })] },
  bunga: { n: 'Bunga liar', h: 10, e: 0, b: () => [p(cyl(.025, .025, .4, 5), '#4E9A3C', 0, .2, 0), ...[0, 1, 2, 3, 4].map((i) => p(sph(.08, 7, 5), '#FF8FA8', Math.cos(i * 1.256) * .1, .42, Math.sin(i * 1.256) * .1)), p(sph(.07, 6, 5), '#FFD84D', 0, .44, 0)] },
  kenari: { n: 'Kenari', h: 25, e: 8, b: () => [p(sph(.17, 8, 6), '#8A5A34', -.06, .15, 0, { s: [1, .9, 1] }), p(sph(.14, 8, 6), '#A8703C', .14, .12, .06), p(cone(.1, .1, 6), '#5E3A1C', -.06, .32, 0)] },
  telurbebek: { n: 'Telur bebek', h: 45, e: 12, b: () => [p(sph(.19), '#D9EEF0', 0, .22, 0, { s: [1, 1.25, 1] })] },
  wader: { n: 'Ikan wader', h: 20, e: 10, b: ikan('#C9D2D9', '#9FB0BC', .75) },
  mujair: { n: 'Ikan mujair', h: 30, e: 12, b: ikan('#8FA6A0', '#6E8A84') },
  ikanmas: { n: 'Ikan mas', h: 55, e: 15, b: ikan('#F2A23A', '#E0483A') },
  lele: { n: 'Ikan lele', h: 70, e: 18, b: ikan('#5A5560', '#3A3A44', 1.1) },
  gabus: { n: 'Ikan gabus', h: 120, e: 20, b: ikan('#4F7C82', '#2F5A60', 1.3) },
  pelangi: { n: 'Ikan pelangi', h: 85, e: 18, b: ikan('#F29A86', '#5EC1DE', 1.05) },
  kembung: { n: 'Ikan kembung', h: 25, e: 10, b: ikan('#7FA6C9', '#5B7FA8', .85) },
  kakap: { n: 'Ikan kakap', h: 60, e: 16, b: ikan('#E0483A', '#B5342A', 1.1) },
  cumi: { n: 'Cumi-cumi', h: 45, e: 14, b: () => [p(cone(.16, .44, 8), '#F6D9D0', 0, .34, 0), ...[0, 1, 2, 3, 4].map((i) => p(cyl(.02, .02, .22, 4), '#F2B8A8', Math.cos(i * 1.256) * .08, .08, Math.sin(i * 1.256) * .08)), p(sph(.03, 6, 5), '#2A1512', .07, .22, .12), p(sph(.03, 6, 5), '#2A1512', -.07, .22, .12)] },
  tuna: { n: 'Ikan tuna', h: 140, e: 22, b: ikan('#3F5A8A', '#2A3F66', 1.4) },
  // dari tambang
  tembaga: { n: 'Tembaga', h: 15, e: 0, b: () => [p(sph(.2, 7, 5), '#8F887C', 0, .15, 0, { s: [1.2, .8, 1] }), ...[[-.1, .24, .08], [.12, .2, -.05], [.02, .22, .14]].map((a) => p(sph(.07, 6, 4), '#C97A3A', ...a))] },
  perak: { n: 'Perak', h: 30, e: 0, b: () => [p(sph(.2, 7, 5), '#8F887C', 0, .15, 0, { s: [1.2, .8, 1] }), ...[[-.1, .24, .08], [.12, .2, -.05], [.02, .22, .14]].map((a) => p(sph(.07, 6, 4), '#E6EAF0', ...a))] },
  emas: { n: 'Emas', h: 60, e: 0, b: () => [p(sph(.2, 7, 5), '#8F887C', 0, .15, 0, { s: [1.2, .8, 1] }), ...[[-.1, .24, .08], [.12, .2, -.05], [.02, .22, .14]].map((a) => p(sph(.08, 6, 4), '#FFC94A', ...a))] },
  permata: { n: 'Permata', h: 150, e: 0, b: () => [p(cone(.18, .22, 6), '#7FD6E8', 0, .3, 0), p(cone(.18, .2, 6), '#5EC1DE', 0, .1, 0, { r: [PI, 0, 0] })] },
  // dari pantai
  kerang: { n: 'Kerang', h: 18, e: 0, b: () => [p(sph(.2, 10, 6), '#FFD9C7', 0, .1, 0, { s: [1.1, .45, 1] }), ...[-.1, 0, .1].map((x) => p(box(.03, .04, .3), '#F2A88F', x, .19, 0, { r: [0, x * 2, 0] }))] },
  bintanglaut: { n: 'Bintang laut', h: 35, e: 0, b: () => [...[0, 1, 2, 3, 4].map((i) => p(cone(.09, .3, 5), '#F2982C', Math.sin(i * 1.256) * .15, .06, Math.cos(i * 1.256) * .15, { r: [PI / 2, 0, -i * 1.256], s: [1, 1, .5] })), p(sph(.1, 8, 5), '#F2B24C', 0, .07, 0, { s: [1, .5, 1] })] },
  mutiara: { n: 'Mutiara', h: 200, e: 0, b: () => [p(sph(.22, 10, 6), '#E6D9E8', 0, .08, 0, { s: [1.1, .35, 1] }), p(sph(.13, 12, 10), '#FFFFFF', 0, .2, 0)] },
  eskelapa: { n: 'Es kelapa', h: 0, e: 35, b: () => [p(sph(.24, 12, 8), '#5FAE4E', 0, .24, 0), p(cyl(.14, .14, .03, 12), '#FFFFFF', 0, .46, 0), p(cyl(.015, .015, .3, 5), '#E0483A', .06, .56, 0, { r: [0, 0, -.3] })] },
  ikanbakar: { n: 'Ikan bakar', h: 0, e: 60, b: () => [p(cyl(.012, .012, .7, 5), '#C98443', 0, .2, 0, { r: [0, 0, PI / 2] }), ...ikan('#B8702A', '#8A5220')()] },
});
for (const k in BARANG) BARANG[k].m = () => mk(BARANG[k].b());
const JB = Object.keys(BARANG);
Object.assign(G, { BARANG, JB, kepalaKubis });
// tunas dan tanaman muda di petak
G.tunas = () => [p(cyl(.03, .03, .25, 5), '#4E9A3C', 0, .12, 0), p(sph(.1, 8, 5), '#7CC95A', -.09, .26, 0, { s: [1.3, .5, .8] }), p(sph(.1, 8, 5), '#7CC95A', .09, .26, 0, { s: [1.3, .5, .8] })];
G.tanamanMuda = () => [p(cyl(.04, .04, .4, 5), '#4E9A3C', 0, .2, 0), ...[0, 1, 2, 3].map((i) => p(sph(.16, 8, 5), i % 2 ? '#6FBF4A' : '#86CF5C', Math.cos(i * 1.57) * .16, .3 + (i % 2) * .12, Math.sin(i * 1.57) * .16, { s: [1.3, .45, .9], r: [0, -i * 1.57, 0] }))];
// rintangan di ladang
G.gulma = () => [0, 1, 2, 3, 4].map((i) => p(cone(.1, .5 + (i % 2) * .2, 5), i % 2 ? '#3F8A3F' : '#5FAE4E', Math.cos(i * 1.256) * .22, .25, Math.sin(i * 1.256) * .22, { r: [Math.sin(i * 1.256) * .3, 0, -Math.cos(i * 1.256) * .3] }));
G.batuBesar = () => [p(sph(.5, 8, 6), '#A8A195', 0, .3, 0, { s: [1.15, .8, 1] }), p(sph(.3, 7, 5), '#C9C2B4', .3, .2, .25), p(sph(.22, 6, 5), '#8F887C', -.35, .15, -.2)];
G.tunggul = () => [p(cyl(.42, .5, .5, 10), '#8A5A34', 0, .25, 0), p(cyl(.36, .36, .04, 10), '#E8C898', 0, .51, 0), p(cyl(.18, .18, .045, 10), '#C9A06A', 0, .512, 0), p(box(.16, .2, .3), '#8A5A34', .5, .1, .1, { r: [0, .4, 0] })];

// ---- ransel di punggung. Hasil panen yang dibawa terlihat menyembul dari atasnya (paling banyak 3).
const LETAK = [[-.11, 0], [.11, 0], [0, -.06]];
const ransel = (terbuka) => mk([
  p(box(.44, .46, .24), '#C8703A', 0, .8, -.36), p(box(.3, .2, .07), '#E39A56', 0, .72, -.5), p(box(.08, .05, .02), '#FFC94A', 0, .8, -.54),
  ...(terbuka ? [p(box(.46, .05, .26), '#9C4F25', 0, 1.02, -.36)] : [p(box(.47, .13, .27), '#9C4F25', 0, 1.02, -.36), p(box(.07, .1, .02), '#FFC94A', 0, .97, -.5)]),
  ...[-1, 1].flatMap((i) => [p(box(.07, .44, .04), '#8A5220', i * .17, .92, .22, { r: [.12, 0, 0] }), p(box(.07, .05, .5), '#8A5220', i * .17, 1.13, -.06)])]);
G.muat = function (g, o, isi) {
  G.buang(g); g.clear(); o.userData.bd.add(g);
  const b = ransel(isi.length > 0); isi.forEach((j, i) => { const k = BARANG[JB[j]].m(); k.scale.multiplyScalar(.8); k.position.set(LETAK[i][0], 1.06, -.36 + LETAK[i][1]); b.add(k); }); g.add(b);
  o.userData.jinjing = 0;
};

// ---- bangunan beratap pelana. Pintu dan jendela menghadap selatan (ke kamera).
function gedung(w, d, o = {}) {
  const h = o.h || 2.7, wd = o.dinding || '#F3E2BF', at = o.atap || '#C9523A', kayu = o.kayu || '#8A5A34', th = o.tinggiAtap || Math.max(1.3, d * .36), q = [];
  q.push(p(box(w + .5, .3, d + .5), '#BDB3A4', 0, .15, 0), p(box(w, h, d), wd, 0, h / 2 + .3, 0), p(box(w + .12, .22, d + .12), kayu, 0, h + .2, 0));
  for (const i of [-1, 1]) q.push(p(box(.22, h, .22), kayu, i * w / 2, h / 2 + .3, d / 2 + .02));
  const px = o.pintu == null ? 0 : o.pintu;
  if (o.pintu !== false) q.push(p(box(1.3, 1.9, .12), kayu, px, 1.25, d / 2 + .04), p(box(1.5, .14, .16), kayu, px, 2.26, d / 2 + .04), p(sph(.07), '#FFC94A', px + .4, 1.2, d / 2 + .14), p(box(1.7, .16, .7), '#D9CDB8', px, .08, d / 2 + .55));
  for (const x of o.jendela || []) q.push(p(box(1.25, 1.05, .1), kayu, x, 1.75, d / 2 + .03), p(box(1.4, .1, .22), kayu, x, 1.2, d / 2 + .08));
  q.push(p(PRISMA, at, 0, h + .3 + th / 3, 0, { r: [0, 0, PI / 2], s: [th / 1.5, w + 1, (d + 1.3) / 1.732] }), p(box(w + 1.1, .14, .34), '#3A2A22', 0, h + .3 + th, 0));
  if (o.cerobong != null) q.push(p(box(.6, 1.5, .6), '#9A8F84', o.cerobong, h + th * .7, -d * .15), p(box(.72, .14, .72), '#7F756B', o.cerobong, h + th * .7 + .8, -d * .15));
  return q;
}
// kaca jendela yang menyala saat malam
function kaca(g, xs, y, z, k = 1) { for (const x of xs) { const n = new THREE.Mesh(new THREE.PlaneGeometry(1.05 * k, .85 * k), GLOW); n.position.set(x, y, z); g.add(n); } }
// rumah pemain: 1 gubuk, 2 rumah genting, 3 rumah bertingkat
const WDINDING = ['#FBEBC8', '#F6B9A8', '#BFE3D0', '#BBD3F2', '#E3C8F0'], WATAP = ['#C9523A', '#4F7C82', '#5B6FA0', '#3F8F5A', '#E0A83A'];
function rumahku([l, , dn, at]) {
  const g = new THREE.Group(), wd = WDINDING[dn] || WDINDING[0], wa = WATAP[at] || WATAP[0];
  if (l < 2) { g.add(mk(gedung(4, 3, { h: 2.1, dinding: wd, atap: wa, pintu: -.8, jendela: [1], tinggiAtap: 1.3 }))); kaca(g, [1], 1.75, 1.59); return g; }
  const q = gedung(6.4, 4.2, { dinding: wd, atap: wa, jendela: [-2.1, 2.1], cerobong: 2 });
  if (l == 3) q.push(...geser(gedung(3.6, 3, { h: 1.9, dinding: wd, atap: wa, pintu: false, jendela: [0], tinggiAtap: 1.2 }), 0, 3.6, -.3));
  g.add(mk(q)); kaca(g, [-2.1, 2.1], 1.75, 2.19); if (l == 3) kaca(g, [0], 5.35, 1.29); return g;
}
Object.assign(G, { gedung, kaca, rumahku, WDINDING, WATAP });

// ---- pohon dan semak, warnanya mengikuti musim
G.pohonB = function (musim, jenis = 'daun') {
  const c = G.WARNA[musim].daun;
  if (jenis == 'cemara') { const h = musim == 3 ? ['#4F8A5A', '#EAF4F8'] : ['#3F8A3F', '#4F9A48']; return [p(cyl(.18, .26, 1.2, 8), '#7A5030', 0, .6, 0), p(cone(1.2, 1.6, 8), h[0], 0, 1.8, 0), p(cone(.95, 1.4, 8), h[1], 0, 2.7, 0), p(cone(.65, 1.2, 8), h[0], 0, 3.5, 0)]; }
  return [p(cyl(.2, .32, 1.9, 8), '#8A5A34', 0, .95, 0), p(cyl(.1, .14, 1, 6), '#8A5A34', .4, 1.7, 0, { r: [0, 0, -.8] }), p(sph(1.05, 12, 9), c[0], 0, 2.7, 0), p(sph(.8, 12, 9), c[1], .8, 2.35, .2), p(sph(.8, 12, 9), c[2], -.75, 2.4, .1), p(sph(.7, 12, 9), c[2], .1, 3.4, -.1)];
};
G.semakB = (musim, i = 0) => [p(sph(1, 10, 7), G.WARNA[musim].semak[i % 2], 0, .2, 0, { s: [1.5, .75, 1] })];

// ---- perabot
// pagar dari (x1,z1) ke (x2,z2)
G.pagarB = function (x1, z1, x2, z2, c = '#FFFFFF') {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / 1.3)), q = [], a = Math.atan2(x2 - x1, z2 - z1), L = Math.hypot(x2 - x1, z2 - z1);
  for (let i = 0; i <= n; i++) q.push(p(box(.14, .75, .14), c, x1 + (x2 - x1) * i / n, .37, z1 + (z2 - z1) * i / n));
  for (const y of [.28, .56]) q.push(p(box(.07, .09, L), c, (x1 + x2) / 2, y, (z1 + z2) / 2, { r: [0, a, 0] }));
  return q;
};
G.papanB = (c = '#E9D3AE') => [p(cyl(.06, .08, 1.1, 8), '#8A5220', 0, .55, 0), p(box(1.2, .66, .1), '#8A5220', 0, 1.1, 0), p(box(1.04, .5, .1), c, 0, 1.1, .03)];
G.kotakKirimB = () => [p(box(1.5, .8, 1), '#8A5220', 0, .4, 0), p(box(1.6, .14, 1.1), '#C98443', 0, .87, 0, { r: [-.15, 0, 0] }), p(box(.3, .2, .06), '#FFC94A', 0, .5, .51), p(box(.1, .6, 1.04), '#6B3F1A', -.5, .4, 0), p(box(.1, .6, 1.04), '#6B3F1A', .5, .4, 0)];
G.sumurB = () => [p(cyl(1, 1.05, .8, 16), '#BDB3A4', 0, .4, 0), p(cyl(.8, .8, .82, 16), '#5EC1DE', 0, .4, 0), ...[-1, 1].map((i) => p(box(.14, 1.9, .14), '#8A5A34', i * .95, .95, 0)), p(PRISMA, '#C9523A', 0, 2.1, 0, { r: [0, 0, PI / 2], s: [.4, 2.4, .8] })];
// lapak dengan tenda bergaris, untuk toko dan kedai
G.lapakB = function (c1 = '#E0483A', c2 = '#FFF6E3') {
  const q = [p(box(3.4, .9, 1), '#C77B4A', 0, .45, 0), p(box(3.6, .12, 1.2), '#E9D3AE', 0, .95, 0)];
  for (const x of [-1.65, 1.65]) q.push(p(cyl(.07, .07, 2.9, 8), '#8A5A34', x, 1.45, -.9), p(cyl(.07, .07, 2.6, 8), '#8A5A34', x, 1.3, .5));
  for (let i = 0; i < 6; i++) q.push(p(box(.64, .1, 2.1), i % 2 ? c2 : c1, -1.6 + i * .64, 2.82, -.2, { r: [.2, 0, 0] }));
  return q;
};
G.landasanB = () => [p(box(.7, .5, .5), '#6B5A4A', 0, .25, 0), p(box(1, .22, .45), '#5A5560', 0, .62, 0), p(cone(.2, .4, 4), '#5A5560', .62, .62, 0, { r: [0, 0, -PI / 2] }), p(box(.5, .7, .5), '#8A5A34', -1.1, .35, .2), p(cyl(.05, .05, .7, 6), '#8A5A34', -1.1, .95, .2, { r: [.5, 0, .3] }), p(box(.3, .22, .22), '#5A5560', -.95, 1.2, .38)];
G.tungkuB = () => [p(box(1.6, 1.3, 1.2), '#9A8F84', 0, .65, 0), p(box(.8, .6, .1), '#2A211D', 0, .5, .61), p(box(.5, .3, .06), '#FF8B2E', 0, .4, .64), p(box(.6, 1.6, .6), '#7F756B', 0, 2.1, -.2)];
G.dapurB = () => [p(box(2.6, .95, 1.2), '#C77B4A', 0, .47, 0), p(box(2.8, .14, 1.4), '#E9D3AE', 0, 1, 0), p(box(.7, .45, .1), '#3A1715', -.6, .4, .62), p(box(.4, .2, .06), '#FF8B2E', -.6, .3, .66), p(cyl(.55, .55, .3, 18), '#D99A4E', -.6, 1.22, 0), p(cyl(.55, .55, .3, 18), '#C98443', -.6, 1.53, 0), p(cone(.62, .36, 18), '#E0A55B', -.6, 1.85, 0), p(sph(.09), '#8A5220', -.6, 2.05, 0), p(cyl(.3, .2, .2, 12), '#FFFFFF', .6, 1.17, .2)];
G.bangkuB = () => [p(box(1.6, .1, .45), '#C98443', 0, .42, 0), p(box(1.6, .35, .08), '#C98443', 0, .75, -.2), ...[-.65, .65].map((x) => p(box(.1, .42, .4), '#8A5220', x, .21, 0))];
G.gapuraB = () => [...[-1.7, 1.7].flatMap((x) => [p(box(.34, 3, .34), '#8A5A34', x, 1.5, 0), p(box(.6, .3, .6), '#BDB3A4', x, .15, 0)]), p(box(4.4, .3, .4), '#8A5A34', 0, 3, 0), p(box(3, .7, .16), '#E9D3AE', 0, 2.5, 0)];
G.penghalangB = () => [...[-1.1, 1.1].flatMap((x) => [p(box(.16, 1.1, .16), '#8A5220', x, .55, 0)]), p(box(2.8, .22, .12), '#E0483A', 0, .85, 0, { r: [0, 0, .1] }), p(box(2.8, .22, .12), '#FFF6E3', 0, .5, 0, { r: [0, 0, -.1] })];
G.lampuJalan = function () { const g = mk([p(cyl(.07, .1, 2.6, 8), '#5A4A40', 0, 1.3, 0), p(box(.5, .08, .08), '#5A4A40', .2, 2.6, 0)]), l = mk([p(sph(.2, 10, 8), '#FFE9A8', .4, 2.42, 0), p(cone(.26, .18, 8), '#5A4A40', .4, 2.62, 0)], LAMP); g.add(l); return g; };
// hiasan halaman yang bisa dibeli
G.HIASAN = [
  { n: 'Pagar', b: 5, m: () => mk([...[-.42, .42].map((x) => p(box(.12, .7, .12), '#FFFFFF', x, .35, 0)), ...[.25, .52].map((y) => p(box(1, .1, .07), '#FFFFFF', 0, y, 0))]) },
  { n: 'Bunga', b: 5, m: () => mk([[-.25, .1, '#FF8FA8'], [.2, .2, '#FFD84D'], [0, -.2, '#C78BE0'], [.28, -.18, '#FFFFFF']].flatMap(([x, z, c]) => [p(cyl(.025, .025, .35, 5), '#4E9A3C', x, .17, z), p(sph(.14, 8, 6), c, x, .38, z, { s: [1, .6, 1] }), p(sph(.06, 6, 5), '#F2A23A', x, .45, z)])) },
  { n: 'Lampu taman', b: 15, r: .25, m: () => { const g = G.lampuJalan(); g.scale.setScalar(.65); return g; } },
  { n: 'Bangku', b: 20, r: .45, m: () => mk(geser(G.bangkuB(), 0, 0, 0, .65)) },
  { n: 'Pohon bunga', b: 25, r: .3, m: () => mk([p(cyl(.09, .14, .9, 8), '#8A5A34', 0, .45, 0), p(sph(.5), '#FFB3C7', 0, 1.25, 0), p(sph(.36), '#FF9DB8', .32, 1.1, .1), p(sph(.36), '#FFC6D4', -.3, 1.15, .05)]) },
  { n: 'Kolam kecil', b: 40, r: .45, m: () => mk([p(cyl(.52, .55, .16, 18), '#BDB3A4', 0, .08, 0), p(cyl(.42, .42, .17, 18), '#5EC1DE', 0, .09, 0), p(cyl(.12, .12, .03, 10), '#4FAE5A', .15, .19, .1), p(sph(.06, 6, 5), '#FF9DBB', .15, .23, .1)]) },
];
}
