'use strict';
// Pantai: memungut kerang, memancing ikan laut dari dermaga, warung pantai, dan api unggun.
{
const { K, PI, rnd, V, p, mk, buang, geser, puff, tone, part, S, BARANG, IKAN_LAUT, WARUNG, box, cyl, sph, cone, AREA } = G, pl = G.pl;
const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const KERANG = [[-8, 4], [-2, 8.5], [5, 3], [17, 6], [23, -2], [-14, 7.5], [21, 9.5], [-22, 0]], PANTAI = 11.5, DERMAGA = { x: 10, z1: 9, z2: 20.6 }, API = { x: 0, z: -3 };
let A = null, kerangG = null, kerangJs = null;
// yang terdampar di sebuah tempat hari ini: kebanyakan kerang, kadang bintang laut, jarang mutiara
function isiDi(i) { if (S.kerang >> i & 1) return null; const r = acak(G.jam.hari * 17 + i * 3); return r < .3 ? null : r < .72 ? 'kerang' : r < .95 ? 'bintanglaut' : 'mutiara'; }
function segar() {
  if (!A) return; const kunci = KERANG.map((_, i) => isiDi(i) || '-').join(); if (kunci === kerangJs) return; kerangJs = kunci;
  if (kerangG) { A.o.remove(kerangG); buang(kerangG); }
  const q = []; KERANG.forEach(([x, z], i) => { const j = isiDi(i); if (j) q.push(...geser(BARANG[j].b(), x, 0, z, 1.6)); });
  kerangG = q.length ? mk(q) : new THREE.Group(); A.o.add(kerangG);
}
function warung(pesan = 'Halo! Mau yang segar-segar? Ikan laut paling enak dipancing dari dermaga.') {
  G.buka('Warung Pantai', pesan, [
    ['Makanan', WARUNG.map((a) => ({ i: a.j, n: BARANG[a.j].n, x: `${a.b} koin · tenaga +${BARANG[a.j].e}`, off: G.kurang(a.b), f() { S.koin -= a.b; G.dapat(a.j); G.bunyiKoin(); G.catat('beli makanan'); G.ubah(); warung(`${BARANG[a.j].n} masuk tas. Buka tas untuk memakannya.`); } }))],
    ['Ikan di laut ini', IKAN_LAUT.map((a) => ({ i: a.j, n: BARANG[a.j].n, x: `${G.kapanIkan(a)} · ${BARANG[a.j].h} koin` }))]]);
}
AREA.pantai = {
  nama: 'Pantai', hw: 30, hd: 24,
  bangun(a, musim) {
    A = a; kerangG = null; kerangJs = null; const dingin = musim == 3;
    G.tanah(A, [[0, -18.6, 2.4, 9]]);
    // pasir, laut, dan buih
    // garis pantai berkelok; laut makin gelap ke tengah, dan buihnya maju-mundur seperti ombak
    const laut = dingin ? ['#7FC0D6', '#6FB4CF'] : ['#6CC8E2', '#4FB3D9'], r = G.acakan(9);
    const alas = mk([p(G.pita(72, 29.4, 90, { amp: .8, rapat: 1.5, ujung: 0 }), dingin ? '#EDE6D2' : '#F3E0A8', 0, .0125, -.3), ...Array.from({ length: 26 }, (_, i) => { const k = r(.5, 1.6); return p(G.cakram(k * 1.3, k * .6, 91 + i, { amp: k * .25, n: 14 }), i % 2 ? '#EAD398' : '#F8EABB', r(-29, 29), .014 + i * .0002, r(-13, 9.5)); }),
      p(G.pita(96, 40, 92, { amp: .55, rapat: 1.2, ujung: 0 }), laut[0], 0, .024, PANTAI + 20.4, { m: 8 }), p(G.pita(96, 40, 93, { amp: .4, rapat: .8, ujung: 0 }), laut[1], 0, .03, PANTAI + 23, { m: 8 }),
      ...Array.from({ length: 16 }, (_, i) => { const k = r(.06, .2); return p(G.bongkah(k, 94 + i), '#FFFFFF', r(-29, 29), k * .3, r(-12, 9), { m: 4 }); })], G.TM, false);
    const buih = mk([p(G.pita(96, .26, 92, { amp: .1, rapat: 1.2, ujung: 0 }), '#FFFFFF', 0, .036, 0), p(G.pita(96, .1, 95, { amp: .06, rapat: 1.2, ujung: 0 }), '#E8F8FC', 0, .038, 1.1)], G.TM, false); buih.position.z = PANTAI + .3; A.o.add(buih);
    alas.receiveShadow = true; A.o.add(alas);
    G.tepi(A, [['u', 0]], 's');
    // dermaga dan perahu; laut tidak bisa dimasuki
    A.pasang([p(box(2.8, .24, DERMAGA.z2 - DERMAGA.z1), '#C98443', 0, .5, 0), ...Array.from({ length: 8 }, (_, i) => p(box(2.8, .25, .1), '#8A5220', 0, .505, -5 + i * 1.45)), ...[-1, 1].flatMap((x) => [-5, -1.5, 2, 5.5].map((z) => p(cyl(.14, .14, 1.4, 8), '#8A5220', x * 1.35, .3, z)))], DERMAGA.x, (DERMAGA.z1 + DERMAGA.z2) / 2); A.titi(DERMAGA.x, (DERMAGA.z1 + DERMAGA.z2) / 2, 2.8, DERMAGA.z2 - DERMAGA.z1, .63);
    A.dinding(-11.5, 19, 40.2, 14); A.dinding(31.5, 19, 40.2, 14); A.dinding(DERMAGA.x, DERMAGA.z2 + .3, 3, .4);
    A.pasang([p(sph(1, 10, 8), '#FFFFFF', 0, .3, 0, { s: [.8, .45, 1.8] }), p(box(1.1, .1, .3), '#4F7C9A', 0, .58, .2), p(box(1.1, .1, .3), '#4F7C9A', 0, .58, -.8)], 13.6, 16.5, .3);
    G.tempatPancing(A, [{ x: DERMAGA.x, z: DERMAGA.z2 - .6, ax: DERMAGA.x - 3.6, az: DERMAGA.z2 - .4, tx: DERMAGA.x + 1.1, tz: DERMAGA.z2 - 2.2 }, { x: DERMAGA.x - .9, z: 15, ax: DERMAGA.x - 4.4, az: 15 }], IKAN_LAUT);
    // warung pantai
    A.gedung(G.gedung(6, 4.2, { atap: '#E0483A', dinding: '#FFF6E3', jendela: [1.6], pintu: -1.2, h: 2.4 }), -17, -13.6, 6, 4.2, [1.6]);
    A.pasang(G.lapakB('#5EC1DE', '#FFF6E3'), -17, -8.2); A.dinding(-17, -8.6, 3.6, 2);
    [['eskelapa', -1], ['ikanbakar', 0], ['eskelapa', 1]].forEach(([k, x]) => { const b = BARANG[k].m(); b.position.set(-17 + x, 1, -8.1); A.o.add(b); });
    const sinta = G.orang({ sk: '#E0A679', hair: '#3B1F14', kind: 'cepol', baju: '#2F8FD0', rok: true, k: 1.12 });
    G.warga(A, sinta, -17, -9.5, 2.6); A.sentuh({ k: 'sinta', nm: 'Kak Sinta', p: V(-17, 1.2, -8), r: 2.3, s: 1.5, a: () => 'Bicara', f() { sinta.userData.lambai = 1.6; warung(); } });
    // api unggun dengan bangku kayu
    A.pasang([...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => p(G.bongkah(.38, 97 + i), '#FFFFFF', Math.cos(i * .785) * 1.5, .16, Math.sin(i * .785) * 1.5, { m: 4 })), ...[0, 1, 2].map((i) => p(cyl(.14, .14, 1.6, 8), '#8A5A34', 0, .3, 0, { r: [PI / 2 - .3, i * 2.1, 0] }))], API.x, API.z); A.blok(API.x, API.z, 1.7);
    const nyala = mk([p(cone(.6, 1.4, 8), '#FF8B2E', 0, .9, 0), p(cone(.35, .9, 8), '#FFD84D', 0, .8, 0)], G.LAMP); A.pasang(nyala, API.x, API.z);
    const h = new THREE.Mesh(new THREE.CircleGeometry(5, 28), G.halo); h.rotation.x = -PI / 2; h.position.set(API.x, .05, API.z); A.o.add(h);
    for (const [x, z, r] of [[0, 2.4, 0], [-4.4, -3, PI / 2], [4.4, -3, PI / 2]]) { A.pasang([p(cyl(.32, .32, 3, 10), '#A8703C', 0, .32, 0, { r: [0, 0, PI / 2] })], x, z, r); r ? A.dinding(x, z, .8, 3.2) : A.dinding(x, z, 3.2, .8); }
    A.sentuh({ k: 'api', nm: 'api unggun', p: V(API.x, .8, API.z + 1.9), r: 2, s: 1.6, a: () => 'Lihat', f() { G.sapa(G.badan, G.mal > .5 ? 'Hangatnya api unggun di malam hari!' : 'Di sini nanti ada festival musim panas.'); } });
    // mercusuar di atas karang
    A.pasang([p(G.bongkah(3.5, 96, undefined, .5), '#FFFFFF', 0, .3, 0, { m: 4 }), p(cyl(1.1, 1.5, 6, 14), '#FFFFFF', 0, 4, 0), p(cyl(1.32, 1.4, 1.2, 14), '#E0483A', 0, 3, 0), p(cyl(1.14, 1.2, 1.2, 14), '#E0483A', 0, 5.6, 0), p(cyl(1.3, 1.3, .2, 14), '#3A3A44', 0, 7.1, 0), p(cone(1.2, 1.1, 14), '#E0483A', 0, 8.8, 0)], -24, 7.5); A.blok(-24, 7.5, 3.4);
    const lampu = mk([p(cyl(.9, .9, 1.1, 12), '#FFE9A8', 0, 7.75, 0)], G.LAMP); A.pasang(lampu, -24, 7.5);
    // payung dan handuk
    A.pasang([p(cyl(.06, .06, 2.4, 6), '#FFFFFF', 0, 1.2, 0), p(cone(1.9, .8, 10), '#E0483A', 0, 2.6, 0), p(cone(.8, .36, 10), '#FFFFFF', 0, 2.85, 0), p(box(1.2, .06, 2.4), '#5EC1DE', 1.8, .05, .3)], 19, -8); A.blok(19, -8, .4);
    // tempat kerang terdampar
    KERANG.forEach(([x, z], i) => A.sentuh({ k: 'kerang' + i, nm: 'memungut kerang', p: V(x, .3, z), r: 1.5, s: .8, petak: 1, a: () => (isiDi(i) ? 'Pungut' : ''), f() { const j = isiDi(i); if (!j) return; S.kerang |= 1 << i; G.dapat(j); (G.bunyi('pungut', .45, .90 + Math.random() * .20) || tone(520, .12, 'triangle', .16, 780)); puff(V(x, .4, z), 6, '#FFC94A'); G.lompat(); G.catat('memungut ' + BARANG[j].n.toLowerCase()); G.sapa(G.badan, j == 'mutiara' ? 'Wah, ada mutiaranya!' : `Dapat ${BARANG[j].n.toLowerCase()}!`); G.ubah(); } }));
    for (const [x, z] of [[-26, -19], [-10, -19.5], [12, -19.5], [26, -19]]) { const o = mk(G.pohonB(musim, 'daun', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); }
    A.gerbang({ sisi: 'u', x: 0, z: -22.6, ke: 'desa', tx: 0, tz: 19.5, ry: PI });
    A.tik.push((d) => { if (!G.calm.matches) buih.position.z = PANTAI + .3 + Math.sin(G.t * .9) * .28; nyala.scale.setScalar(1 + Math.sin(G.t * 11) * .08); nyala.rotation.y = G.t * 2; if (!G.calm.matches && Math.random() < d * 6) part(API.x + rnd(-.3, .3), 1.6, API.z + rnd(-.3, .3), rnd(-.3, .3), rnd(1, 2), rnd(-.3, .3), .9, '#FFB347', .5, -1); });
    segar();
  },
  masuk() { segar(); },
  keluar(a) { a.batalPancing(); },
  segar,
};
}
