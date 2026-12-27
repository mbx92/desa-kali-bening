'use strict';
// Danau: memancing dari dermaga atau tepi danau, dan pondok pemancing.
// Cara memancing di sini dipakai juga di kolam air terjun dan dermaga pantai.
{
const { K, PI, rnd, V, p, mk, puff, tone, S, BARANG, IKAN, HARGA_PANCING, LELAH, box, cyl, sph, cone, AREA } = G, pl = G.pl;
const DANAU = { x: -4, z: -2, rx: 15, rz: 11 };

// ===== MEMANCING =====
// TITIK: tempat memancing {x, z: titik yang disentuh, ax, az: tempat pelampung jatuh, tx, tz: letak papan tanda}
// daftar: ikan yang ada di perairan itu (lihat IKAN di data.js)
G.tempatPancing = function (A, TITIK, daftar) {
  let pancing = null;
  const pelampung = mk([p(sph(.16, 10, 8), '#E0483A', 0, .06, 0), p(sph(.16, 10, 8), '#FFFFFF', 0, -.04, 0, { s: [1, .7, 1] }), p(cyl(.02, .02, .3, 5), '#3A1715', 0, .26, 0)]); pelampung.visible = false; A.o.add(pelampung);
  const batal = () => { pancing = null; pelampung.visible = false; };
  // ikan yang mungkin didapat sekarang: tergantung musim, cuaca, dan jam
  const pilih = () => { const basah = G.jam.cuaca == 1 || G.pukul() >= 18.5, m = G.musim(), bisa = daftar.filter((a) => (!a.musim || a.musim.includes(m)) && (!a.basah || basah)); let n = Math.random() * bisa.reduce((s, a) => s + a.w, 0); for (const a of bisa) { n -= a.w; if (n <= 0) return a.j; } return bisa[0].j; };
  function memancing(i) {
    const T = TITIK[i];
    if (!S.pancing) return G.sapa(G.badan, 'Aku belum punya pancing. Beli di Pondok Pemancing dekat danau, yuk!');
    if (!pancing) {
      if (!G.pakaiTenaga(LELAH.pancing)) return;
      pancing = { i, fase: 'tunggu', t: rnd(1.6, 4.6) }; pelampung.position.set(T.ax, .3, T.az); pelampung.visible = true;
      G.badan.userData.ayun = 1; (G.bunyi('lempar', .45) || tone(700, .25, 'sine', .1, 300)); puff(V(T.ax, .3, T.az), 6, '#BFEAF7'); G.catat('memancing'); G.simpanS(); G.segarHUD(); return;
    }
    if (pancing.fase != 'gigit') return G.sapaDi(pl, 'Sabar… tunggu pelampungnya bergerak.');
    const j = pilih(); batal(); G.dapat(j); G.badan.userData.ayun = 1; G.lompat(); G.nyanyi(); puff(V(T.ax, .5, T.az), 14, '#BFEAF7');
    G.catat('dapat ' + BARANG[j].n.toLowerCase()); G.sapa(G.badan, `Dapat ${BARANG[j].n.toLowerCase()}!`); G.ubah();
  }
  TITIK.forEach((T, i) => {
    if (T.tx != null) A.pasang([p(cyl(.07, .09, 1, 8), '#8A5220', 0, .5, 0), p(sph(.2, 10, 8), '#5EC1DE', 0, 1.1, 0, { s: [1.7, .9, .4] })], T.tx, T.tz);
    A.sentuh({ k: 'pancing' + i, nm: 'memancing', p: V(T.x, .5, T.z), r: 2, s: 1.3, a: () => (pancing ? (pancing.i != i ? '' : pancing.fase == 'gigit' ? 'Tarik' : 'Tunggu') : 'Pancing'), f: () => memancing(i) });
  });
  A.tik.push((d) => {
    if (!pancing) return; const T = TITIK[pancing.i];
    // menjauh dari air: pancing ditarik lagi
    if (Math.hypot(pl.position.x - T.x, pl.position.z - T.z) > 3.4 || !G.bermain) return batal();
    pancing.t -= d;
    if (pancing.fase == 'tunggu') { pelampung.position.y = .3 + Math.sin(G.t * 3) * .04; if (pancing.t <= 0) { pancing.fase = 'gigit'; pancing.t = 1.8; if (!G.bunyi('gigit', .55)) { tone(880, .12, 'square', .12); setTimeout(() => tone(1175, .12, 'square', .12), 110); } puff(V(T.ax, .3, T.az), 8, '#FFFFFF'); G.sapaDi(pl, 'Kena! Tarik!'); } }
    else { pelampung.position.y = .12 + Math.sin(G.t * 30) * .08; if (pancing.t <= 0) { batal(); G.sapa(G.badan, 'Yah, ikannya lepas. Coba lagi!'); } }
  });
  A.batalPancing = batal;
};
// keterangan kapan seekor ikan muncul, untuk kartu di pondok dan warung
G.kapanIkan = (a) => (a.basah ? 'Saat hujan atau malam' : a.musim ? a.musim.map((m) => G.MUSIM[m].replace('Musim ', '')).join(' dan ') : a.w < 10 ? 'Langka' : 'Selalu ada');

function pondok(pesan = 'Mau memancing? Lempar pancing, tunggu pelampungnya bergerak, lalu tarik!') {
  G.buka('Pondok Pemancing', pesan, [
    ['Alat', [S.pancing ? { i: 'pancing', n: 'Pancingmu', x: 'Sudah punya' } : { i: 'pancing', n: 'Pancing', x: `${HARGA_PANCING} koin`, off: G.kurang(HARGA_PANCING), f() { S.koin -= HARGA_PANCING; S.pancing = 1; G.bunyiKoin(); G.catat('beli pancing'); G.ubah(); pondok('Ini pancingmu. Coba di dermaga!'); } }]],
    ['Ikan di danau ini', IKAN.map((a) => ({ i: a.j, n: BARANG[a.j].n, x: `${G.kapanIkan(a)} · ${BARANG[a.j].h} koin` }))],
    ['Di tempat lain', [{ i: 'pelangi', n: 'Kolam air terjun', x: 'Ikan pelangi' }, { i: 'kakap', n: 'Dermaga pantai', x: 'Ikan laut' }]]]);
}
AREA.danau = {
  nama: 'Danau', hw: 30, hd: 24,
  bangun(A, musim) {
    const es = musim == 3, air = es ? '#BFE3F2' : '#5EC1DE', dalam = es ? '#A9D6EA' : '#4FB3D9';
    G.tanah(A, [[-24.5, 0, 9, 2.4], [-21, 7, 2.4, 16.4], [-4.9, 14, 34.6, 2.4], [0, 19, 2.4, 10], [15, 17.2, 8, 1.8], [20, 5.6, 1.8, 15.4], [20, -8, 1.8, 12], [17, -14.6, 7.8, 1.8], [14, -18.5, 1.8, 9.4]]);
    G.bunga(A, 60, (x, z) => ((x - DANAU.x) / 17) ** 2 + ((z - DANAU.z) / 13) ** 2 > 1 && Math.abs(z - 14) > 1.6);
    G.tepi(A, [['u', 14], ['s', 0], ['b', 0]]);
    // danau, pulau kecil, dan sungai keluar ke timur
    const D = DANAU, d = mk([p(G.cakram(D.rx + .2, D.rz + .2, 31, { amp: .7, lereng: .7, n: 80, kelok: 3 }), '#D9CDA0', D.x, .15, D.z), p(G.cakram(D.rx - .3, D.rz - .3, 31, { amp: .7, n: 80, kelok: 3 }), air, D.x, .18, D.z), p(G.cakram(D.rx * .62, D.rz * .58, 32, { amp: 1.4 }), dalam, D.x + 1, .2, D.z + .5), ...G.batuTepi(D.rx + .55, D.rz + .55, 22, 33).map((a) => ({ ...a, x: a.x + D.x, z: a.z + D.z })),
      p(G.pita(20, 3.4, 34, { amp: .25 }), '#D9CDA0', 20.5, .05, 1.2), p(G.pita(20, 2.5, 34, { amp: .25 }), air, 20.5, .065, 1.2),
      p(G.gumpal(2, 3), G.WARNA[musim].tanah, D.x, -.5, D.z - 1.5, { s: [2.7, 1.2, 2.3] }), ...[.5, 2.2, 3.4, 5].map((t) => p(cyl(.5, .5, .04, 12), '#4FAE5A', D.x + Math.cos(t) * D.rx * .78, .22, D.z + Math.sin(t) * D.rz * .78)), p(sph(.2, 8, 6), '#FF9DBB', D.x + Math.cos(2.2) * D.rx * .78, .32, D.z + Math.sin(2.2) * D.rz * .78, { s: [1, .8, 1] })], G.TM, false);
    d.receiveShadow = true; A.o.add(d); A.pasang(G.geser(G.pohonB(musim, 'daun', 35), 0, .6, 0, .8), D.x, D.z - 1.5);
    A.ELI.push({ x: D.x, z: D.z, rx: D.rx + .2, rz: D.rz + .2, kecuali: (x, z) => Math.abs(x + 4) < 1.5 && z > 3.6 && z < 10.8 });
    // dermaga: papan, tiang, dan pembatas supaya tidak jatuh ke air
    A.pasang([p(box(2.6, .2, 6.6), '#C98443', 0, .32, 0), ...[-2.6, -1.3, 0, 1.3, 2.6].map((z) => p(box(2.6, .21, .1), '#8A5220', 0, .325, z)), ...[-1, 1].flatMap((x) => [-3, 0, 3].map((z) => p(cyl(.12, .12, 1, 8), '#8A5220', x * 1.25, .3, z)))], -4, 7.4); A.titi(-4, 7.4, 2.6, 6.6, .43);
    A.dinding(-4, 3.8, 2.8, .4); A.dinding(-5.45, 6.4, .3, 5.6); A.dinding(-2.55, 6.4, .3, 5.6);
    A.pasang([p(sph(.9, 10, 8), '#E0483A', 0, .25, 0, { s: [.8, .45, 1.6] }), p(box(1, .08, .3), '#FFF6E3', 0, .5, 0)], -.6, 6.4, .4);
    A.dinding(14.4, 1.2, 8, 2.4); A.dinding(26, 1.2, 9, 2.4);
    A.pasang([p(box(3, .2, 3.8), '#C98443', 0, .3, 0), ...[-1.2, 0, 1.2].map((z) => p(box(3, .21, .1), '#8A5220', 0, .305, z)), ...[-1.4, 1.4].flatMap((x) => [p(box(.12, .1, 3.8), '#8A5220', x, .85, 0), p(box(.14, .65, .14), '#8A5220', x, .55, -1.8), p(box(.14, .65, .14), '#8A5220', x, .55, 1.8)])], 20, 1.2); A.titi(20, 1.2, 3, 3.8, .41);
    for (const t of [.9, 1.3, 2.6, 2.9, 4.1, 4.4, 5.6]) A.pasang(G.geser(G.gulma(), 0, 0, 0, 1.4), D.x + Math.cos(t) * (D.rx + 1.2), D.z + Math.sin(t) * (D.rz + 1.2));
    G.tempatPancing(A, [{ x: -4, z: 4.8, ax: -4, az: 1.8, tx: -2.95, tz: 5.2 }, { x: -19.5, z: -2, ax: -16.5, az: -2, tx: -19.5, tz: -.4 }, { x: 10.7, z: -5.5, ax: 7.8, az: -4.6, tx: 10.7, tz: -3.9 }], IKAN);
    // pondok pemancing
    A.gedung(G.gedung(6, 4.4, { atap: '#4F8FB0', dinding: '#F3E2BF', jendela: [1.6], pintu: -1.2 }), 18, 12.4, 6, 4.4, [1.6]);
    const bayu = G.orang({ sk: '#E0A679', hair: '#2A1512', kind: 'pendek', baju: '#2F8FD0', k: 1.25, celana: '#3A3A4A', hat: 'petani' });
    G.warga(A, bayu, 18, 16.2, 2.9); A.sentuh({ k: 'bayu', nm: 'Pak Bayu', p: V(18, 1.2, 17.7), r: 2.3, s: 1.5, a: () => 'Bicara', f() { bayu.userData.lambai = 1.6; pondok(); } });
    for (const [x, z] of [[-26, -18], [-12, -20], [5, -19], [25, -18], [25, 20], [-26, 19], [-12, 20.5], [8, 19.5]]) { const o = mk(G.pohonB(musim, Math.abs(x) % 3 ? 'daun' : 'cemara', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 }); }
    // gerbang
    A.gerbang({ sisi: 'b', x: -28.4, z: 0, ke: 'hutan', tx: 25.5, tz: 0, ry: -PI / 2 });
    A.gerbang({ sisi: 's', x: 0, z: 22.6, ke: 'desa', tx: 0, tz: -19.5, ry: 0 });
    A.gerbang({ sisi: 'u', x: 14, z: -22.6, ke: 'gunung', tx: 14, tz: 19.5, ry: PI });
  },
  keluar(A) { A.batalPancing(); },
};
}
