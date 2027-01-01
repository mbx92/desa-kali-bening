'use strict';
// Bagian dalam bangunan milik pemain: Rumah dan Kandang. Masuk lewat pintunya di Ladangku, keluar lewat keset di selatan.
// Rumah dan kandang teman bisa dimasuki juga: isinya dibaca dari ringkasan ladang yang ia siarkan (G.isiLadang).
{
const { K, PI, rnd, V, p, mk, S, TERNAK, box, cyl, sph, cone, AREA, geser, puff } = G, pl = G.pl;
const dasar = (m) => (m == null ? {} : { m });

// ---- jendela dilihat dari dalam: siang tampak langit, malam tampak gelap
const LUAR = new THREE.MeshBasicMaterial({ color: '#BFE6F5', fog: false }), LSIANG = new THREE.Color('#BFE6F5'), LMALAM = new THREE.Color('#1E2A5A'), LMENDUNG = new THREE.Color('#A9BAC6');
const jendela = (A, x, z, y = 1.9, w = 1.5) => {
  A.pasang([p(box(w + .24, 1.34, .12), '#8A5A34', 0, y, 0), p(box(w + .5, .1, .34), '#C98443', 0, y - .7, .12)], x, z + .05);
  const k = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.1), LUAR); k.position.set(x, y, z + .13); A.o.add(k);
  A.pasang([p(box(.07, 1.1, .05), '#8A5A34', 0, y, 0), p(box(w, .07, .05), '#8A5A34', 0, y, 0)], x, z + .15);
};
// cahaya lampu di lantai
const cahaya = (A, x, z, r) => { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 24), G.halo); h.rotation.x = -PI / 2; h.position.set(x, .06, z); A.o.add(h); };

// ---- ruangan kosong: lantai papan, tiga dinding, dan ambang rendah di selatan supaya kamera bisa melihat ke dalam
// l: lebar (x), d: dalamnya (z), h: tinggi dinding
function ruang(A, l, d, h, { dinding, lantai, kayu, bahan }) {
  A.hw = l / 2 + .8; A.hd = d / 2 + .8; const X = l / 2, Z = d / 2, n = Math.round(d / .8), q = [p(new THREE.CircleGeometry(60, 24), '#231B17', 0, -.12, 0, { r: [-PI / 2, 0, 0] })];
  for (let i = 0; i < n; i++) q.push(p(box(l, .1, d / n - .03), lantai[i % lantai.length], 0, -.05, -Z + (i + .5) * d / n, { m: 3 }));
  q.push(p(box(l, .02, d), '#4E3520', 0, -.07, 0));
  q.push(p(box(l + .6, h, .3), dinding, 0, h / 2, -Z - .15, dasar(bahan)), ...[-1, 1].map((i) => p(box(.3, h, d), dinding, i * (X + .15), h / 2, 0, dasar(bahan))));
  // papan kaki, balok atas, dan tiang sudut
  q.push(p(box(l, .24, .08), kayu, 0, .12, -Z + .04), p(box(l + .7, .2, .42), kayu, 0, h + .1, -Z - .15));
  for (const i of [-1, 1]) q.push(p(box(.08, .24, d), kayu, i * (X - .04), .12, 0), p(box(.42, .2, d + .3), kayu, i * (X + .15), h + .1, .15), p(box(.3, h, .3), kayu, i * X, h / 2, -Z), p(box(.34, h, .34), kayu, i * (X + .15), h / 2, Z + .15), p(box(X - 1.2, .3, .3), kayu, i * (X / 2 + .6), .15, Z + .15));
  // keset di pintu keluar
  q.push(p(box(2.4, .1, .3), '#C98443', 0, -.03, Z + .15), p(box(1.9, .05, 1), '#C9523A', 0, .03, Z - .55), p(box(1.6, .055, .7), '#F2C14E', 0, .03, Z - .55));
  const o = mk(q, G.TM, false); o.receiveShadow = true; A.o.add(o);
}
// pintu keluar: berjalan ke keset, atau tombol Keluar. ke: titik di ladang, tepat di depan pintunya
function pintuKeluar(A, ke) {
  const z = A.hd - 1.25, keluar = () => { const [x, zz] = ke(); G.pindah('ladang', x, zz, { ry: 0, pemilik: G.pemilik }); };
  A.pintu.push({ x: 0, z, r: .6, siap: true, f: keluar });
  A.sentuh({ k: 'keluar', nm: 'keluar', p: V(0, .3, z), r: 1, s: 1.2, a: () => 'Keluar', f: keluar });
}
// masuk: bangunan dibuat ulang tiap kali dimasuki, karena isinya mengikuti pemiliknya
G.masukRuang = function (id) {
  const o = G.isiLadang(); if (!o || G.sedangPindah()) return;
  const milik = G.pemilik, nama = milik && ((G.teman.get(milik) || {}).nama || 'temanku');
  const pesan = id == 'rumah' ? (milik ? `Ini rumah ${nama}!` : '') : !milik && !S.ternak.length ? 'Kandangku masih kosong. Beli ternak dulu, yuk!' : G.letakTernak(0)[0] == 'padang' ? 'Ternaknya sedang merumput di padang.' : '';
  G.lupakan(id); G.pindah(id, 0, (id == 'rumah' ? UKURAN[o.r[0]][1] : DK) / 2 - 2.1, { ry: PI, pemilik: milik, pesan });
};

// ===== RUMAH =====
// ukuran ruang [lebar, dalam] tiap tingkat rumah; makin tinggi tingkatnya, makin lengkap perabotnya
const UKURAN = [null, [8.4, 6.4], [11, 7.4], [13.4, 8.4]];
const kasur = (seprai) => [p(box(1.9, .35, 2.7), '#8A5A34', 0, .25, 0), p(box(1.75, .25, 2.5), '#FFF6E3', 0, .52, .02), p(box(1.8, .2, 1.65), seprai, 0, .6, .48), p(box(1.82, .06, .3), '#FFFFFF', 0, .7, -.28), p(box(1.2, .22, .5), '#FFFFFF', 0, .72, -.85), p(box(2, 1.25, .16), '#8A5A34', 0, .62, -1.38), p(box(2, .7, .14), '#8A5A34', 0, .35, 1.38), ...[-.93, .93].map((x) => p(sph(.12, 10, 8), '#C98443', x, 1.3, -1.38))];
const perapian = () => [p(box(2, 1.5, .8), '#9A8F84', 0, .75, 0, { m: 4 }), p(box(1.1, .9, .1), '#1E1714', 0, .5, .38), p(box(2.3, .16, 1), '#8A5A34', 0, 1.56, .04), p(box(1.2, 1.9, .6), '#9A8F84', 0, 2.55, -.08, { m: 4 }), ...[-.2, .2].map((x) => p(cyl(.09, .09, .8, 8), '#6B4A2A', x, .14, .5, { r: [0, .3 * Math.sign(x), PI / 2] })), p(cyl(.13, .1, .3, 10), '#5B8FD0', -.75, 1.8, .1), p(sph(.14, 8, 6), '#FF8FA8', -.75, 2.02, .1), p(box(.4, .34, .06), '#C98443', .7, 1.82, .1), p(box(.3, .24, .07), '#BFE3D0', .7, 1.82, .11)];
const meja = () => [p(cyl(.85, .85, .1, 20), '#C98443', 0, .82, 0), p(cyl(.1, .14, .8, 8), '#8A5220', 0, .4, 0), p(cyl(.45, .5, .06, 14), '#8A5220', 0, .04, 0), p(cyl(.28, .18, .16, 14), '#E9D3AE', .1, .95, -.1, { m: 0 }), ...[[0, -.05], [.2, -.08], [.1, -.24]].map(([x, z], i) => p(sph(.11, 10, 8), ['#D93A32', '#F2A23A', '#7CC95A'][i], x, 1.06, z)), p(cyl(.08, .07, .15, 10), '#FFFFFF', -.4, .94, .2)];
const kursi = () => [p(cyl(.33, .33, .1, 14), '#C98443', 0, .48, 0), ...[0, 1, 2].map((i) => p(cyl(.04, .05, .46, 6), '#8A5220', Math.cos(i * 2.09) * .2, .23, Math.sin(i * 2.09) * .2))];
const rakBuku = () => { const w = ['#E0483A', '#2F8FD0', '#F2A82C', '#3FA86A', '#B565C9', '#4F7C82'], q = [p(box(1.8, 2.4, .1), '#6B3F1A', 0, 1.2, -.2), ...[-.87, .87].map((x) => p(box(.1, 2.4, .5), '#8A5A34', x, 1.2, 0)), ...[.06, .8, 1.55, 2.36].map((y) => p(box(1.8, .08, .5), '#8A5A34', 0, y, 0))]; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { if ((i + r * 3) % 8 == 6) continue; const h = .42 + (i * 7 + r * 5) % 4 * .05; q.push(p(box(.16, h, .3), w[(i * 5 + r) % 6], -.66 + i * .2, [.1, .84, 1.59][r] + h / 2, .04, { m: 0 })); } return q; };
const pot = () => [p(cyl(.32, .24, .5, 14), '#C9523A', 0, .25, 0, { m: 0 }), p(cyl(.28, .28, .04, 14), '#7A5230', 0, .5, 0), ...[0, 1, 2, 3, 4, 5].map((i) => p(sph(.24, 8, 6), i % 2 ? '#4FA043' : '#6FC25A', Math.cos(i * 1.05) * .24, .85 + (i % 3) * .2, Math.sin(i * 1.05) * .24, { s: [.8, 1.4, .8], m: 5 }))];
const sofa = () => [p(box(2.6, .45, 1), '#4F7C82', 0, .35, 0, { m: 0 }), p(box(2.6, .8, .3), '#5B8F96', 0, .8, -.45, { m: 0 }), ...[-1.3, 1.3].map((x) => p(box(.3, .7, 1.1), '#5B8F96', x, .45, -.02, { m: 0 })), ...[-.6, .6].map((x) => p(box(1.1, .18, .8), '#7FA9AF', x, .64, .08, { m: 0 })), p(box(.5, .45, .18), '#F2C14E', -.9, .92, -.12, { r: [-.3, .2, 0], m: 0 })];
const jam = () => [p(box(.7, 2.3, .45), '#8A5220', 0, 1.15, 0), p(box(.8, .16, .55), '#6B3F1A', 0, 2.36, 0), p(cyl(.26, .26, .05, 20), '#FFF6E3', 0, 1.85, .24, { r: [PI / 2, 0, 0], m: 0 }), p(box(.03, .18, .02), '#2A1512', 0, 1.92, .28), p(box(.13, .03, .02), '#2A1512', .05, 1.85, .28), p(box(.4, .9, .04), '#3A2A22', 0, .95, .22), p(cyl(.1, .1, .04, 14), '#FFC94A', 0, .75, .26, { r: [PI / 2, 0, 0] })];
const karpet = (x, z, rx, rz, c1, c2, y = .015) => [p(cyl(1, 1, .03, 32), c1, x, y, z, { s: [rx, 1, rz], m: 0 }), p(cyl(1, 1, .035, 32), c2, x, y, z, { s: [rx * .82, 1, rz * .82], m: 0 }), p(cyl(1, 1, .04, 32), c1, x, y, z, { s: [rx * .62, 1, rz * .62], m: 0 })];
// perabot Kenney (perabot.js). Makin besar rumahnya, makin lengkap: nakas dan lampu meja, lalu dapur, kursi malas, dan gantungan, lalu TV, meja tamu, dan radio
function perabotKenney(A, t, X, Z, kx) {
  const q = [], R = G.perabot, taruh = (parts, x, z) => q.push(...geser(parts, x, 0, z)), TEAL = { merah: ['#5B8F96', 0] }, TIMUR = PI / 2, BARAT = -PI / 2;
  // lampu: badannya ikut mesh perabot, kapnya menyala
  const lampu = (n, k, x, z, y, r) => { taruh(R(n, k, { y, saring: (m) => m != 'kuning' }), x, z); const kap = mk(R(n, k, { y, saring: (m) => m == 'kuning' }), G.LAMP, false); kap.position.set(x, 0, z); A.o.add(kap); cahaya(A, x + .2, z + (y ? .7 : 0), r); };
  // nakas di samping kasur
  if (t < 3) { const x = kx + 1.33, z = -Z + .4; taruh(R('nakas', 2.2), x, z); lampu('lampuMeja', 2, x - .05, z, .57, 1); A.dinding(x, z, .6, .55); }
  if (t > 1) {
    // dapur di dinding belakang, bak cucinya tepat di bawah jendela
    const jx = t == 2 ? .7 : 1.6, z = -Z + .5;
    taruh(R('bakCuci'), jx, z); taruh(R('kompor'), jx + .91, z); taruh(R('kulkas', [2, 1.9, 2.6]), t == 2 ? jx - .9 : jx + 1.8, z - .05);
    if (t > 2) taruh(R('lemariDapur'), jx - .91, z);
    const kiri = jx - 1.35, kanan = jx + (t == 2 ? 1.36 : 2.25); A.dinding((kiri + kanan) / 2, z, kanan - kiri, 1);
    // gantungan baju di dinding kanan, lampu berdiri di dinding kiri
    const gz = t == 2 ? -1.2 : -1.9; taruh(R('gantungan', 2.3), X - .45, gz); A.blok(X - .45, gz, .3);
    const lz = t == 2 ? .6 : -.35; lampu('lampuLantai', 2.3, -X + .5, lz, 0, 1.5); A.blok(-X + .5, lz, .3);
  }
  if (t == 2) { taruh(R('kursiMalas', 2.1, { ry: TIMUR, rupa: TEAL }), -X + .7, 1.75); A.dinding(-X + .7, 1.75, 1, 1.1); }
  if (t > 2) {
    const x = -3.65, z = -Z + .4; taruh(R('mejaTV', [1.65, 2, 2]), x, z); taruh(R('tv', 2.6, { y: .62 }), x, z); A.dinding(x, z, 1.35, .7);
    const mx = -X + 2.35, mz = 1.7; taruh(R('mejaTamu', 1.9, { ry: TIMUR }), mx, mz); taruh(R('buku', 2.4, { y: .44, ry: .5 }), mx, mz + .3); taruh(R('tanaman', 2.6, { y: .44 }), mx, mz - .25); A.dinding(mx, mz, .8, 1.3);
    taruh(R('mejaSamping', 2, { ry: BARAT }), X - .35, -.7); taruh(R('radio', 2, { y: .76, ry: BARAT }), X - .35, -.7); A.dinding(X - .35, -.7, .5, 1.1);
  }
  A.o.add(mk(q));
}
AREA.rumah = {
  nama: 'Rumah', dalam: true, ruang: true, kunci: () => 'rumah:' + (G.pemilik || G.aku()),
  bangun(A) {
    const o = G.isiLadang() || G.ladangku(), t = o.r[0], [l, d] = UKURAN[t], X = l / 2, Z = d / 2;
    ruang(A, l, d, 3.3, { dinding: G.WDINDING[o.r[2]] || G.WDINDING[0], lantai: ['#C98443', '#B9763A', '#D19050'], kayu: '#8A5A34', bahan: 7 });
    // kasur di sudut kiri belakang
    const kx = -X + 1.35, kz = -Z + 1.65; A.pasang(kasur(['#5B8FD0', '#E0483A', '#3FA86A'][t - 1]), kx, kz); A.dinding(kx, kz, 2, 2.9);
    A.sentuh({ k: 'kasur', nm: 'kasur', p: V(kx + .5, .7, kz + .5), r: 2, s: 1.4, a: () => (G.pemilik ? '' : 'Tidur'), f() { G.tidur(); } });
    // perapian di kanan belakang
    const ax = X - 1.6; A.pasang(perapian(), ax, -Z + .42); A.dinding(ax, -Z + .4, 2.2, 1.1);
    const api = mk([p(cone(.24, .6, 8), '#FFB347', 0, .5, 0), p(cone(.15, .42, 8), '#FF8B2E', -.22, .4, .03), p(cone(.15, .38, 8), '#FFD84D', .2, .38, .04)], G.LAMP, false); api.position.set(ax, 0, -Z + .95); A.o.add(api); cahaya(A, ax, -Z + 1.8, 2.6);
    A.tik.push(() => { api.scale.set(1, 1 + Math.sin(G.t * 9) * .1 + Math.sin(G.t * 23) * .06, 1); });
    A.sentuh({ k: 'perapian', nm: 'perapian', p: V(ax, .7, -Z + 1.2), r: 1.7, s: 1.2, a: () => 'Lihat', f() { puff(V(ax, .9, -Z + 1.1), 6, '#FFB347', 1); G.sapa(G.badan, 'Aaah, hangatnya!'); } });
    // meja makan dan kursi
    const mx = X - 1.9, mz = Z - 2.3; A.pasang(meja(), mx, mz); A.blok(mx, mz, .85);
    for (const [x, z] of t > 1 ? [[-1.25, .2], [1.2, .3], [.1, -1.25]] : [[-1.25, .2], [.1, -1.25]]) { A.pasang(kursi(), mx + x, mz + z); A.blok(mx + x, mz + z, .3); }
    const hias = karpet(t == 3 ? -.6 : -.7, .5, 1.5 + t * .3, 1 + t * .18, ['#E39A56', '#4F9A8A', '#B5486A'][t - 1], '#FFF6E3');
    // lampu dinding dan lukisan
    for (const x of t > 1 ? [kx + 1.5, ax - 1.6] : [ax - 1.5]) { A.pasang([p(box(.1, .3, .12), '#5A4A40', x, 2.35, -Z + .08)]); A.o.add(mk([p(sph(.16, 10, 8), '#FFE9A8', x, 2.55, -Z + .24)], G.LAMP, false)); }
    if (t == 1) jendela(A, -.5, -Z);
    if (t > 1) {
      jendela(A, t == 2 ? .7 : 1.6, -Z); const rx = t == 2 ? -1.5 : -2; A.pasang(rakBuku(), rx, -Z + .3); A.dinding(rx, -Z + .3, 1.9, .6);
      A.pasang(pot(), X - .6, Z - .7); A.blok(X - .6, Z - .7, .35);
    }
    if (t > 2) {
      A.pasang(sofa(), -X + .85, 1.7, PI / 2); A.dinding(-X + .8, 1.7, 1.2, 3); A.pasang(jam(), -.3, -Z + .3); A.dinding(-.3, -Z + .3, .8, .5);
      A.pasang(pot(), -X + .6, Z - .55); A.blok(-X + .6, Z - .55, .35); hias.push(...karpet(mx, mz, 1.9, 1.6, '#4F7C82', '#BFE3D0'));
    }
    perabotKenney(A, t, X, Z, kx);
    const h = mk(hias, G.TM, false); h.receiveShadow = true; A.o.add(h);
    pintuKeluar(A, () => G.depanRumah());
  },
  masuk() { G.naikKuda(false); },
};

// ===== KANDANG =====
// delapan bilik: empat di utara, dua di tiap sisi. Bilik yang belum terbuka dipakai menyimpan jerami.
const LK = 14.4, DK = 10.4, BILIK = [[-1.8, -3.7], [1.8, -3.7], [-5.4, -3.7], [5.4, -3.7], [-5.6, -.4], [5.6, -.4], [-5.6, 2.8], [5.6, 2.8]];
const bal = (k = 1) => geser([p(box(1.3, .7, .8), '#E8C25A', 0, .35, 0, { m: 1 }), ...[-.35, .35].map((x) => p(box(.06, .73, .83), '#C98443', x, .35, 0))], 0, 0, 0, k);
let At = null, isi = [], kelompok = null;
// menyamakan isi bilik dengan ternak pemiliknya, dan tanda di atas kepalanya (lapar atau siap diambil)
function segarKandang() {
  const o = G.isiLadang(); if (!At || G.kini !== At || !o) return;
  if (isi.map((h) => h.j).join() != o.t.map((a) => a[0]).join()) {
    At.o.remove(kelompok); G.buang(kelompok); kelompok = new THREE.Group(); At.o.add(kelompok);
    isi = o.t.map(([j], i) => { const b = TERNAK[j].m(), [x, z] = BILIK[i]; b.position.set(x, 0, z); b.rotation.y = i < 4 ? rnd(-.5, .5) : -Math.sign(x) * PI / 2 + rnd(-.4, .4); b.visible = false; kelompok.add(b); return { j, o: b, x, z, rx: x, rz: z, w: rnd(1, 5), s: -1, tanda: null, lon: 0 }; });
  }
  o.t.forEach(([, s], i) => G.tandaTernak(isi[i], s, kelompok));
}
AREA.kandang = {
  nama: 'Kandang', dalam: true, ruang: true, kunci: () => 'kandang:' + (G.pemilik || G.aku()),
  bangun(A) {
    At = A; isi = []; kelompok = new THREE.Group(); A.o.add(kelompok);
    const X = LK / 2, Z = DK / 2, muat = G.pemilik ? BILIK.length : G.kapasitas();
    ruang(A, LK, DK, 3.8, { dinding: '#B5523A', lantai: ['#A8703C', '#946340', '#B07A45'], kayu: '#6B3F1A', bahan: 3 });
    const q = [], pagar = (x1, z1, x2, z2) => { q.push(...G.pagarB(x1, z1, x2, z2, '#FFF6E3')); A.dinding((x1 + x2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1) + .16, Math.abs(z2 - z1) + .16); };
    for (const x of [-3.6, 0, 3.6]) pagar(x, -Z + .1, x, -2.3);
    for (const i of [-1, 1]) for (const z of [-2.1, 1.2, 4.4]) pagar(i * (X - .1), z, i * 4.1, z);
    // jerami di lantai bilik, palungan, dan balok penyangga di dinding
    const r = G.acakan(77);
    BILIK.forEach(([x, z], i) => {
      q.push(p(G.cakram(1.45, 1.2, 300 + i, { amp: .25, n: 20 }), '#E8C25A', x, .012, z, { m: 1 })); for (let n = 0; n < 9; n++) q.push(p(box(.5, .02, .035), '#F2D67A', x + r(-1.1, 1.1), .035, z + r(-.8, .8), { r: [0, r(0, 3), 0], m: 0 }));
      const u = i < 4, tx = u ? x : Math.sign(x) * (X - .4), tz = u ? -Z + .4 : z; q.push(p(box(u ? 1.6 : .5, .4, u ? .5 : 1.6), '#8A5220', tx, .3, tz), p(box(u ? 1.4 : .34, .1, u ? .34 : 1.4), '#E8C25A', tx, .5, tz, { m: 1 }));
      if (i >= muat) { q.push(...geser(bal(), x, 0, z + .1), ...geser(bal(.9), x + .1, .7, z)); A.blok(x, z, .8); }
    });
    for (const x of [-3.6, 0, 3.6]) q.push(p(box(.3, 3.8, .2), '#6B3F1A', x, 1.9, -Z + .08));
    for (const x of [-5.4, -1.8, 1.8, 5.4]) q.push(p(box(2.2, .1, .12), '#FFF6E3', x, 3.1, -Z + .1));
    // tumpukan jerami, ember, dan garpu rumput
    q.push(...geser(bal(), 2.4, 0, .3), ...geser(bal(), 2.5, .7, .25, .95)); A.dinding(2.4, .3, 1.4, 1);
    q.push(p(cyl(.32, .24, .5, 14), '#9A9488', -2.5, .25, .2, { m: 9 }), p(cyl(.28, .28, .04, 14), '#5EC1DE', -2.5, .46, .2)); A.blok(-2.5, .2, .4);
    q.push(p(cyl(.04, .04, 2, 6), '#C98443', 3.35, 1, .2, { r: [0, 0, .2] }), p(box(.42, .05, .05), '#5A5560', 3.14, 2, .2, { r: [0, 0, .2] }), ...[-.18, 0, .18].map((a) => p(box(.04, .34, .04), '#5A5560', 3.11 + a, 2.18 + a * .2, .2, { r: [0, 0, .2] })));
    A.o.add(mk(q));
    jendela(A, -3.6 + 1.8, -Z, 2.2, 1.3); jendela(A, 1.8, -Z, 2.2, 1.3);
    for (const x of [-3.6, 3.6]) { A.pasang([p(box(.08, .08, .5), '#5A4A40', x, 2.95, -Z + .35)]); A.o.add(mk([p(cyl(.13, .16, .34, 8), '#FFE9A8', x, 2.65, -Z + .55)], G.LAMP, false)); cahaya(A, x, -2, 3); }
    BILIK.forEach((_, i) => A.sentuh({ k: 'bilik' + i, nm: 'ternak', get p() { return isi[i] && isi[i].o.visible ? isi[i].o.position : JAUH; }, r: 1.8, s: .8, a: () => (isi[i] ? G.aksiTernak(i, isi) : ''), f: () => G.kerjaTernak(i, isi) }));
    pintuKeluar(A, () => G.depanKandang());
    A.tik.push(tikKandang);
  },
  masuk() { G.naikKuda(false); segarKandang(); },
  segar: segarKandang,
};
const JAUH = V(999, 0, 999);
// jalan tiap ternak dari pintu ke biliknya, memutari pagar dan tumpukan jerami
const JALUR = BILIK.map(([x, z], i) => { const s = Math.sign(x); return [[0, DK / 2 - .3], ...(i < 2 ? [[0, -1.5], [x, -1.6]] : i < 4 ? [[0, -1.2], [s * 3.85, -1.4], [s * 3.85, -2.6]] : i < 6 ? [[0, -.9], [s * 3.6, -.9]] : [[0, z]]), [x, z]]; });
function tikKandang(d) {
  isi.forEach((h, i) => {
    const o = h.o, [di, k, arah] = G.letakTernak(i); h.lon = Math.max(0, h.lon - d * 2); o.visible = di == 'kandang' || di == 'dalam';
    if (di == 'dalam') { h.baru = h.di != di && arah > 0; if (h.di != di) h.bilik = h.di == 'kandang' ? [o.position.x, o.position.z] : BILIK[i]; G.diJalur(h, [...JALUR[i].slice(0, -1), h.bilik], k, arah, d); }
    else if (h.di == 'padang' || h.di == 'luar') { o.position.x = h.x = h.rx; o.position.z = h.z = h.rz; } // waktu melompat (tidur, layar mati): langsung di biliknya
    h.di = di; G.goyangTanda(h); if (di != 'kandang') return;
    h.w -= d; if (h.w < 0) { h.w = rnd(3, 8); h.x = h.rx + rnd(-.45, .45); h.z = h.rz + rnd(-.3, .35); }
    const x = h.x - o.position.x, z = h.z - o.position.z, n = Math.hypot(x, z), jalan = n > .05;
    if (jalan) { const k = Math.min(n, d * .5); o.position.x += x / n * k; o.position.z += z / n * k; }
    // menoleh ke pemain yang mendekat
    const ax = pl.position.x - o.position.x, az = pl.position.z - o.position.z; if (Math.hypot(ax, az) < 3) { let a = Math.atan2(ax, az) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, d * 2.5); }
    o.position.y = (jalan ? Math.abs(Math.sin(G.t * 9)) * .04 : 0) + Math.sin(h.lon * PI) * .5;
  });
}
G.tikRuang = function (mal, hujan) { LUAR.color.copy(LSIANG).lerp(LMENDUNG, hujan * .6).lerp(LMALAM, mal); };
}
