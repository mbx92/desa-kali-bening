'use strict';
// Peternakan: toko ternak, kandang kuda, lumbung, dan kincir angin. Juga kuda tunggangan pemain.
{
const { K, PI, rnd, V, p, mk, buang, puff, tone, S, BARANG, TERNAK, HARGA_KUDA, box, cyl, sph, cone, AREA } = G, pl = G.pl;
let A = null, baling = null, hewan = [];
const PADANG = { x1: -16, x2: 22, z1: 6, z2: 20 };

// ---- kuda tunggangan: tombol Kuda di layar menaikkan dan menurunkan pemain
let kudaO = null; G.naik = false;
G.naikKuda = function (y) {
  y = !!y && !!S.kuda && G.bermain && !(G.kini && G.kini.def.ruang); if (y === G.naik) return; G.naik = y;
  if (y) { kudaO = G.kuda(); kudaO.scale.setScalar(1.3); pl.add(kudaO); (G.bunyi('kuda', .4) || tone(300, .35, 'sawtooth', .07, 520)); } else if (kudaO) { pl.remove(kudaO); buang(kudaO); kudaO = null; }
  G.badan.userData.naik = y ? 1 : 0; puff(pl.position.clone().add(V(0, .6, 0)), 10, '#E3BE87'); G.catat(y ? 'naik kuda' : 'turun kuda'); G.kirim(true); G.segarHUD();
};
G.tikKuda = function (sp) { if (kudaO) { kudaO.position.y = Math.abs(Math.sin(G.t * 9)) * .07 * Math.min(1, sp / 3); kudaO.rotation.x = Math.sin(G.t * 9) * .03 * Math.min(1, sp / 3); } };

function toko(pesan = 'Selamat datang di peternakan! Ternak yang disayang memberi hasil lebih banyak.') {
  G.buka('Toko Ternak', pesan, [
    ['Beli ternak', TERNAK.map((a, i) => ({ i: 'ternak' + i, n: a.n, x: `${a.b} koin · ${BARANG[a.j].n.toLowerCase()}`, off: S.ternak.length >= G.kapasitas() ? `Padang rumputmu penuh (${G.kapasitas()} ekor). Pak Wira di hutan bisa memperluasnya.` : G.kurang(a.b), f() { S.koin -= a.b; S.ternak.push([i, 0, 20, 0, 0]); G.catat('beli ' + a.n.toLowerCase()); a.u(); G.ubah(); toko(`${a.n} sudah ada di padang rumputmu. Beri makan tiap hari, ya!`); } }))],
    ['Kuda tunggangan', [S.kuda ? { i: 'kuda', n: 'Kudamu', x: 'Tekan tombol Kuda' } : { i: 'kuda', n: 'Kuda', x: `${HARGA_KUDA} koin · jalan lebih cepat`, off: G.kurang(HARGA_KUDA), f() { S.koin -= HARGA_KUDA; S.kuda = 1; G.nyanyi(); G.catat('beli kuda'); G.ubah(); toko('Kudanya milikmu! Tekan tombol Kuda di layar untuk naik atau turun.'); } }]],
    [`Ternakku: ${S.ternak.length} dari ${G.kapasitas()}`, S.ternak.map((a) => ({ i: 'ternak' + a[0], n: TERNAK[a[0]].n, x: `Sayang ${Math.max(1, Math.ceil(a[2] / 20))} dari 5` }))]]);
}
AREA.ternak = {
  nama: 'Peternakan', hw: 30, hd: 24,
  bangun(a, musim) {
    A = a; hewan = []; const W = G.WARNA[musim];
    G.tanah(A, [[-9, 0, 42, 2.6], [-8, -4.6, 1.8, 8], [-21, -5.6, 1.8, 10]]);
    G.bunga(A, 60, (x, z) => Math.abs(z) > 2 && !(z > 5 && x > -17 && x < 23));
    G.tepi(A, [['b', 0]]);
    const alas = mk([p(new THREE.PlaneGeometry(PADANG.x2 - PADANG.x1, PADANG.z2 - PADANG.z1), W.bintik[1], (PADANG.x1 + PADANG.x2) / 2, .012, (PADANG.z1 + PADANG.z2) / 2, { r: [-PI / 2, 0, 0] })], G.TM, false); alas.receiveShadow = true; A.o.add(alas);
    // toko ternak dan lapaknya
    A.gedung(G.gedung(9, 5.6, { atap: '#D9843A', jendela: [-3, 3] }), -8, -15.4, 9, 5.6, [-3, 3]);
    A.pasang(G.lapakB('#F2A82C', '#FFF6E3'), -8, -9); A.dinding(-8, -9.4, 3.6, 2);
    [['telur', -1.1], ['susu', -.4], ['wol', .4], ['telurbebek', 1.1]].forEach(([k, x]) => { const b = BARANG[k].m(); b.position.set(-8 + x, 1, -8.9); A.o.add(b); });
    const rini = G.orang({ sk: '#E0A679', hair: '#3B1F14', kind: 'kuncir', baju: '#F2A82C', rok: true, k: 1.12, hat: 'petani' });
    G.warga(A, rini, -8, -10.3, 2.7); A.sentuh({ k: 'rini', nm: 'Bu Rini', p: V(-8, 1.2, -8.8), r: 2.3, s: 1.5, a: () => 'Bicara', f() { rini.userData.lambai = 1.6; toko(); } });
    // kandang kuda, dengan seekor kuda yang bisa dielus
    A.gedung(G.gedung(6, 4.4, { atap: '#8A5A34', dinding: '#C9A06A', h: 2.5 }), -21, -15, 6, 4.4);
    const kd = G.kuda(); kd.position.set(-17.2, 0, -9.4); kd.rotation.y = -.5; A.o.add(kd); A.blok(-17.2, -9.4, 1);
    A.sentuh({ k: 'kudaKandang', nm: 'kuda', p: V(-17.2, 1, -8.6), r: 2, s: 1.4, a: () => 'Elus', f() { (G.bunyi('kuda', .4) || tone(300, .35, 'sawtooth', .07, 520)); puff(V(-17.2, 2, -9), 5, '#FF6F91', 1); G.sapa(G.badan, S.kuda ? 'Halo, teman kudaku!' : 'Kuda yang gagah! Aku ingin punya satu.'); } });
    // lumbung dan kincir angin
    A.pasang([p(cyl(2.3, 2.3, 5, 16), '#D9D2C4', 0, 2.5, 0), p(cone(2.6, 1.8, 16), '#C9382A', 0, 5.9, 0), ...[1.4, 2.8, 4.2].map((y) => p(cyl(2.33, 2.33, .14, 16), '#B5AC9C', 0, y, 0))], 5, -14.5); A.blok(5, -14.5, 2.5);
    const menara = mk([p(cyl(1.3, 2, 5.5, 8), '#F6E9D0', 0, 2.75, 0), p(cone(1.6, 1.5, 8), '#8E2F22', 0, 6.2, 0), p(box(.9, 1.5, .1), '#8A5220', 0, .9, 1.92)]); A.pasang(menara, 17, -14.5); A.blok(17, -14.5, 2.2);
    baling = mk([...[0, 1, 2, 3].flatMap((i) => [p(box(.16, 3.6, .08), '#8A5220', Math.sin(i * PI / 2) * 1.8, Math.cos(i * PI / 2) * 1.8, 0, { r: [0, 0, -i * PI / 2] }), p(box(.9, 2.6, .05), '#FFF6E3', Math.sin(i * PI / 2) * 2.1 + Math.cos(i * PI / 2) * .5, Math.cos(i * PI / 2) * 2.1 - Math.sin(i * PI / 2) * .5, 0, { r: [0, 0, -i * PI / 2] })]), p(cyl(.25, .25, .3, 10), '#5A4A40', 0, 0, 0, { r: [PI / 2, 0, 0] })]);
    baling.position.set(17, 5, -12.9); A.o.add(baling);
    // padang rumput berpagar, dengan ternak peternakan yang bisa dielus
    const pg = [[PADANG.x1, PADANG.z1, -1.6, PADANG.z1], [1.6, PADANG.z1, PADANG.x2, PADANG.z1], [PADANG.x2, PADANG.z1, PADANG.x2, PADANG.z2], [PADANG.x2, PADANG.z2, PADANG.x1, PADANG.z2], [PADANG.x1, PADANG.z2, PADANG.x1, PADANG.z1]];
    A.o.add(mk(pg.flatMap((s) => G.pagarB(...s)))); for (const [x1, z1, x2, z2] of pg) A.dinding((x1 + x2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1) + .2, Math.abs(z2 - z1) + .2);
    for (const [x, z] of [[-12, 9], [-10.5, 10.2]]) A.pasang([p(sph(1.1, 10, 8), '#E8C25A', 0, .7, 0, { s: [1, .8, 1] })], x, z);
    A.pasang([p(box(3, .45, .8), '#8A5220', 0, .22, 0), p(box(2.7, .12, .5), '#5EC1DE', 0, .46, 0)], 17, 7.6);
    [2, 2, 1, 1, 0, 3].forEach((j, i) => { const o = TERNAK[j].m(), x = rnd(PADANG.x1 + 2, PADANG.x2 - 2), z = rnd(PADANG.z1 + 2, PADANG.z2 - 2); o.position.set(x, 0, z); A.o.add(o); const h = { j, o, x, z, w: rnd(0, 4), lon: 0 }; hewan.push(h); A.sentuh({ k: 'hewan' + i, nm: 'ternak peternakan', p: o.position, r: 1.6, s: .8, a: () => 'Elus', f() { h.lon = 1; TERNAK[j].u(); puff(o.position.clone().add(V(0, 1.1, 0)), 5, '#FF6F91', 1); G.sapa(G.badan, `${TERNAK[j].n} yang lucu!`); } }); });
    for (const [x, z] of [[-26, -20], [26, -20], [26, 2], [-26, 20.5], [25.5, 21]]) { const o = mk(G.pohonB(musim, 'daun', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 }); }
    A.gerbang({ sisi: 'b', x: -28.4, z: 0, ke: 'desa', tx: 25.5, tz: 0, ry: -PI / 2 });
    A.tik.push((d) => {
      baling.rotation.z -= d * (G.jam.cuaca ? 1.6 : .7);
      for (const h of hewan) {
        const o = h.o; h.w -= d; h.lon = Math.max(0, h.lon - d * 2); if (h.w < 0) { h.w = rnd(2, 7); h.x = rnd(PADANG.x1 + 1.5, PADANG.x2 - 1.5); h.z = rnd(PADANG.z1 + 1.5, PADANG.z2 - 1.5); }
        const x = h.x - o.position.x, z = h.z - o.position.z, n = Math.hypot(x, z);
        if (n > .1) { const k = Math.min(n, d * .8); o.position.x += x / n * k; o.position.z += z / n * k; let a2 = Math.atan2(x, z) - o.rotation.y; a2 = Math.atan2(Math.sin(a2), Math.cos(a2)); o.rotation.y += a2 * Math.min(1, d * 5); }
        o.position.y = (n > .1 ? Math.abs(Math.sin(G.t * 9)) * .05 : 0) + Math.sin(h.lon * PI) * .5;
      }
    });
  },
};
}
