'use strict';
// Air Terjun dan Pemandian: kolam air terjun (ikan pelangi), pemandian air panas, dan padang kunang-kunang.
{
const { K, PI, rnd, clamp, V, p, mk, puff, tone, part, S, IKAN_TERJUN, RENDAM, box, cyl, sph, cone, AREA } = G, pl = G.pl;
const KOLAM = { x: -10, z: -11, rx: 7.5, rz: 6.2 }, PANAS = { x: 14, z: -14 }, TERJUN = { x: -10, z: -18.6 }, KUNANG = { x: -18, z: 10 };

// tebing batu di sisi utara, dipakai juga di gunung. z: garis tengahnya. lekuk: lihat dindingBatu di prosedural.js
G.tebingB = (hw, z, musim, lekuk = []) => [p(G.dindingBatu({ x1: -hw - 6, x2: hw + 6, h: 7.6, s: 61, c: ['#8F897D', '#9A9488', '#A8A297'], puncak: musim == 3 ? '#EEF5F7' : G.WARNA[musim].tanah, lekuk }), '#FFFFFF', 0, 0, z + 2.05, { m: 4 })];
// tirai air terjun: lembaran melengkung dari bibir tebing. Garis-garis putihnya digeser turun tiap bingkai oleh alir(t).
// Tirainya bening: tebing di belakangnya terlihat, kecuali di garis-garis buih yang putih.
const BENING = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
BENING.onBeforeCompile = (sh) => { G.pasangBahan(sh); G.pasangUdara(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a = mix( .5, .96, smoothstep( .3, .8, vColor.r ) );'); };
BENING.customProgramCacheKey = () => 'bening';
function tiraiAir(w, h) {
  const nx = 10, ny = 16, g = new THREE.PlaneGeometry(w, h, nx, ny).toNonIndexed(), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + h / 2, k = y / h; P.setXYZ(i, x * (1 + (1 - k) * .22), y, (1 - k) * .55 - Math.max(0, k - .9) * 9 * (k - .9) * 4 + G.derau(x * 2.2, k * 1.5, 0, 62) * .3); }
  g.computeVertexNormals(); const m = mk([p(g, '#FFFFFF', 0, 0, 0, { m: 8 })], BENING), C = m.geometry.attributes.color, Q = m.geometry.attributes.position;
  m.userData.alir = (t) => { for (let i = 0; i < C.count; i++) { const k = G.derau(Q.getX(i) * 2.6, Q.getY(i) * .55 + t * 3.2, 0, 63), v = clamp((k - .45) * 3, 0, 1); C.setXYZ(i, .2 + v * .76, .66 + v * .32, .84 + v * .14); } C.needsUpdate = true; };
  m.userData.alir(0); return m;
}
function berendam() {
  if (S.rendam >= RENDAM.kali) return G.sapa(G.badan, 'Aku sudah cukup berendam hari ini. Besok lagi, ya.');
  if (S.tenaga >= K.TENAGA) return G.sapa(G.badan, 'Tenagaku masih penuh. Nanti saja berendamnya.');
  S.rendam++; S.tenaga = Math.min(K.TENAGA, S.tenaga + RENDAM.tenaga);
  for (let i = 0; i < 14; i++) setTimeout(() => part(pl.position.x + rnd(-.6, .6), 1 + rnd(0, .6), pl.position.z + rnd(-.6, .6), 0, 1.1, 0, 1.4, '#FFFFFF', 1.1, -.3), i * 60);
  if (!G.bunyi('rendam', .5)) { tone(392, .5, 'sine', .12, 523); setTimeout(() => tone(523, .6, 'sine', .1, 659), 300); } G.lompat(); G.catat('berendam'); G.ubah();
  G.sapa(G.badan, `Aaah, hangatnya! Tenagaku jadi ${S.tenaga}.`);
}
AREA.terjun = {
  nama: 'Air Terjun', hw: 30, hd: 24,
  bangun(A, musim) {
    const es = musim == 3, W = G.WARNA[musim], K2 = KOLAM, kolam = [K2.x, K2.z, K2.rx - .2, K2.rz - .2, 64, .5, 2.6];
    // hulu: dari kolam ke kaki air terjun. kali: keluar dari kolam ke timur
    const hulu = G.sungai(A, [[-10, -14.2, 5.6, .186], [-10, -17.5, 5, .186], [-10, -21.2, 4.8, .186]], { s: 63, warna: '#BDB3A4', kolam, dalam: .5 });
    const kali = G.sungai(A, [[-6.4, -9.2, 3.8, .186], [-2.9, -6.9, 3, .186], [-.9, -5.4, 2.6, .075], [2, -4.7, 2.4, .065], [5, -4.6, 2.4, .065], [30, -4.6, 2.4, .065], [48, -3, 3, .065], [90, -5, 3.4, .065]], { s: 67, warna: '#BDB3A4', kolam });
    G.tanah(A, [[0, 11, 2.4, 24], [4, -1, 10.4, 2.4], [8, -6.2, 2.4, 8], [11.4, -9.2, 9, 1.8], [24, -11, 12, 2.4]], [[KUNANG.x, KUNANG.z, 6.5, W.bintik[0]], [PANAS.x, PANAS.z, 5.6, '#B5AFA3']]);
    G.bunga(A, 60, (x, z) => Math.abs(x) > 2 && z > -2);
    G.tepi(A, [['s', 0], ['t', -11]]);
    A.o.add(mk(G.tebingB(A.hw, -22.4, musim, [[TERJUN.x, 2, -.6]]))); A.dinding(0, -22.4, 70, 4.4);
    // kolam air terjun dan sungai ke timur
    const d = mk([p(G.cakram(K2.rx + .2, K2.rz + .2, 64, { amp: .5, lereng: .6, n: 64, kelok: 2.6 }), '#BDB3A4', K2.x, .15, K2.z), ...G.batuTepi(K2.rx + .5, K2.rz + .5, 20, 66).map((a) => ({ ...a, x: a.x + K2.x, z: a.z + K2.z })).filter((a) => !G.diSungai(A, a.x, a.z)), hulu.tepi, kali.tepi], G.TM, false);
    A.o.add(G.airJernih([[G.cakram(K2.rx - .2, K2.rz - .2, 64, { amp: .5, n: 64, kelok: 2.6 }), K2.x, .18, K2.z, 'tepi'], hulu.air, kali.air], musim));
    d.receiveShadow = true; A.o.add(d);
    A.ELI.push({ x: K2.x, z: K2.z, rx: K2.rx + .2, rz: K2.rz + .2 });
    A.dinding(-10, -18.6, 5.4, 4); A.dinding(-2.6, -6.5, 2.8, 2.6); A.dinding(-.4, -5.9, 2.2, 1.7); A.dinding(1.7, -4.6, 9.6, 2.2); A.dinding(20, -4.6, 21, 2.2);
    A.pasang([p(box(3, .2, 3.6), '#C98443', 0, .3, 0), ...[-1.1, 0, 1.1].map((z) => p(box(3, .21, .1), '#8A5220', 0, .305, z)), ...[-1.4, 1.4].flatMap((x) => [p(box(.12, .1, 3.6), '#8A5220', x, .85, 0), p(box(.14, .65, .14), '#8A5220', x, .55, -1.7), p(box(.14, .65, .14), '#8A5220', x, .55, 1.7)])], 8, -4.6); A.titi(8, -4.6, 3, 3.6, .41);
    // air terjun
    const tirai = A.pasang(tiraiAir(3.6, 7.7), TERJUN.x, TERJUN.z - 2.1); let alirT = 0;
    A.pasang([0, 1, 2, 3, 4].map((i) => p(G.gumpal(i, 2), '#FFFFFF', (i - 2) * .75, .2, .9 + (i % 2) * .4, { s: [.75, .4, .6] })), TERJUN.x, TERJUN.z - 1.6);
    G.tempatPancing(A, [{ x: K2.x, z: K2.z + K2.rz + .5, ax: K2.x, az: K2.z + 2.6, tx: K2.x + 1.8, tz: K2.z + K2.rz + 1.3 }, { x: K2.x + K2.rx + .5, z: K2.z, ax: K2.x + 4.2, az: K2.z, tx: K2.x + K2.rx + 1.1, tz: K2.z + 1.8 }], IKAN_TERJUN);
    // pemandian air panas
    A.pasang([p(cyl(4.6, 4.8, .5, 22), '#9A9488', 0, .25, 0), ...[0, 1, 2, 3, 4, 5, 6].map((i) => p(G.bongkah(.78 + (i * 3 % 7) * .035, 70 + i), '#FFFFFF', Math.cos(i * .9 + 2.4) * 4.7, .4, Math.sin(i * .9 + 2.4) * 4.7 - .2, { m: 4 }))], PANAS.x, PANAS.z);
    A.o.add(G.airJernih([[G.cakram(3.8, 3.8, 68, { amp: .3 }), PANAS.x, .52, PANAS.z, 'tepi']], musim));
    A.blok(PANAS.x, PANAS.z, 4.7);
    A.sentuh({ k: 'panas', nm: 'berendam', p: V(PANAS.x, .6, PANAS.z + 4.1), r: 2.4, s: 2, a: () => 'Berendam', f: berendam });
    A.pasang(G.pagarB(PANAS.x - 6.5, PANAS.z - 5, PANAS.x + 6.5, PANAS.z - 5, '#C9B46A'));
    A.gedung(G.gedung(5, 3.6, { atap: '#6FA8A0', dinding: '#F3E2BF', h: 2.3, pintu: -1, jendela: [1.2] }), 23.5, -16.4, 5, 3.6, [1.2]);
    A.pasang(G.papanB(), 9.6, -9.6);
    // padang kunang-kunang dan batu piknik
    A.pasang([p(G.bongkah(1.5, 69, undefined, .4), '#FFFFFF', 0, .15, 0, { m: 4 })], KUNANG.x + 1, KUNANG.z + 1); A.blok(KUNANG.x + 1, KUNANG.z + 1, 1.5);
    A.sentuh({ k: 'kunang', nm: 'padang kunang-kunang', p: V(KUNANG.x + 1, .6, KUNANG.z + 2.6), r: 2, s: 1.4, a: () => 'Lihat', f() { G.sapa(G.badan, G.mal > .5 ? 'Lihat, kunang-kunangnya menari!' : 'Kata orang, kalau malam di sini banyak kunang-kunang.'); } });
    for (const [x, z] of [[-26, 2], [-25, 19], [-10, 19.5], [12, 18], [25, 16], [24, 2], [-22, -3], [12, 6], [-9, 4]]) { const o = mk(G.pohonB(musim, Math.abs(x) % 3 ? 'daun' : 'cemara', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 }); }
    A.gerbang({ sisi: 's', x: 0, z: 22.6, ke: 'hutan', tx: 0, tz: -19.5, ry: 0 });
    A.gerbang({ sisi: 't', x: 28.4, z: -11, ke: 'gunung', tx: -25.5, tz: -11, ry: PI / 2 });
    A.tik.push((d) => {
      if (G.calm.matches) return;
      alirT -= d; if (alirT <= 0) { alirT = .05; tirai.userData.alir(G.t); }
      // cipratan air terjun, uap air panas, dan kunang-kunang saat malam
      if (Math.random() < d * 16) part(TERJUN.x + rnd(-1.6, 1.6), .6, TERJUN.z - .4 + rnd(0, 1), rnd(-.8, .8), rnd(1.5, 3), rnd(0, 1.2), .7, '#FFFFFF', .8, 7);
      if (Math.random() < d * 5) part(PANAS.x + rnd(-3, 3), .8, PANAS.z + rnd(-3, 3), rnd(-.1, .1), .7, 0, 2.2, '#FFFFFF', 1.2, -.2);
      if (G.mal > .5 && Math.random() < d * 7) part(KUNANG.x + rnd(-6, 6), rnd(.6, 2.2), KUNANG.z + rnd(-5, 5), rnd(-.4, .4), rnd(-.1, .3), rnd(-.4, .4), 2.4, '#FFE66B', .7, 0);
    });
  },
  keluar(A) { A.batalPancing(); },
};
}
