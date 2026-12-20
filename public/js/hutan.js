'use strict';
// Hutan: menebang pohon untuk kayu, memungut hasil hutan yang berganti tiap musim, dan pondok tukang kayu.
// Pohon dan hasil hutan milik masing-masing pemain: yang sudah diambil temanmu tetap ada untukmu.
{
const { K, PI, rnd, V, p, mk, buang, geser, puff, tone, S, BARANG, KANDANG, HASIL_HUTAN, LELAH, box, cyl, sph, cone, AREA } = G;
let A = null, pohon = [], pungutG = null, pungutJs = null, pukul = {};
const TEBANG = [[-9, -6], [-20, -2], [-12, 5], [14, 6], [22, -8], [-6, 14], [8, 16], [20, 10]];  // pohon yang bisa ditebang
// tempat memungut: [x, z, kelompok]. Kelompok menentukan hasilnya tiap musim (lihat HASIL_HUTAN di data.js)
const PUNGUT = [[-18, 9, 0], [-15, 11.5, 0], [-20.5, 12.5, 0], [17, 15, 1], [20.5, 17, 1], [23.5, 14, 1], [-13, 19, 2], [-9, 20.5, 2]];
const RUMPUN = [[-25, -20], [-9, -19.5], [20, -19], [26, -9], [-26, 6], [-25, 19.5], [25, 20.5], [14, -4.5], [-6, -12.5], [5, 7.5], [-6.5, 8.5], [25.5, 4.5]]; // rumpun pohon hiasan
const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // sama di semua perangkat
// hasil hutan yang ada di sebuah tempat hari ini, atau null
const hasilDi = (i) => { const j = HASIL_HUTAN[G.musim()][PUNGUT[i][2]]; return j && acak(G.jam.hari * 13 + i) < .65 && !(S.pungut >> i & 1) ? j : null; };
function segar() {
  if (!A) return;
  pohon.forEach((a, i) => { const habis = !!(S.tebang >> i & 1); a.o.visible = !habis; a.tunggul.visible = habis; });
  const kunci = PUNGUT.map((_, i) => hasilDi(i) || '-').join(); if (kunci === pungutJs) return; pungutJs = kunci;
  if (pungutG) { A.o.remove(pungutG); buang(pungutG); }
  const q = []; PUNGUT.forEach(([x, z], i) => { const j = hasilDi(i); if (j) q.push(...geser(BARANG[j].b(), x, 0, z, 1.5)); });
  pungutG = q.length ? mk(q) : new THREE.Group(); A.o.add(pungutG);
}
function tukang(pesan = 'Halo! Aku bisa memperluas padang rumput di ladangmu.') {
  const B = KANDANG[S.kandang + 1], muat = 4 + 2 * (S.kandang + 1);
  G.buka('Pondok Tukang Kayu', pesan, [['Padang rumput', [B ? { i: 'kandang', n: `Padang untuk ${muat} ternak`, x: `${B.k} kayu, ${B.b} koin`, off: S.tas.kayu < B.k ? `Kayunya kurang ${B.k - S.tas.kayu}. Tebang pohon di hutan ini.` : G.kurang(B.b), f() { S.tas.kayu -= B.k; S.koin -= B.b; S.kandang++; (G.bunyi('bangun', .5) || tone(240, .08, 'square', .12, 160)); setTimeout(G.nyanyi, 200); G.catat('perluas padang'); G.ubah(); tukang(`Beres! Sekarang padangmu muat ${G.kapasitas()} ternak.`); } } : { i: 'kandang', n: 'Padang paling luas', x: `Muat ${G.kapasitas()} ternak` }]],
    ['Kayumu', [{ i: 'kayu', n: `Kayu (${S.tas.kayu})`, x: 'Tebang pohon tiap hari' }]]]);
}
AREA.hutan = {
  nama: 'Hutan', hw: 30, hd: 24,
  bangun(a, musim) {
    A = a; pohon = []; pungutG = null; pungutJs = null; pukul = {};
    const W = G.WARNA[musim];
    G.tanah(A, [[0, 0, 2.6, 48], [15, 0, 30, 2.6], [10, -5.4, 1.8, 9]], [[10, -11.5, 6.5, W.bintik[1]], [-17.8, 11, 5, W.bintik[0]], [20.3, 15.4, 5, W.bintik[0]], [-11, 19.8, 4, W.bintik[1]], [-18, -14, 6, W.bintik[0]]]);
    G.bunga(A, 50, (x, z) => Math.abs(x) > 2 && !(x > 0 && Math.abs(z) < 2));
    G.tepi(A, [['u', 0], ['s', 0], ['t', 0]]);
    // rumpun pohon hiasan: tiap rumpun satu mesh, memendek kalau menutupi tokoh
    for (const [cx, cz] of RUMPUN) {
      const q = []; [[0, 0], [2.3, 1], [-1.5, 1.9]].forEach(([x, z], i) => { q.push(...geser(G.pohonB(musim, (Math.round(cx) + i) % 3 ? 'daun' : 'cemara'), x, 0, z, rnd(1, 1.3))); A.blok(cx + x, cz + z, .6); });
      const o = mk(q); A.pasang(o, cx, cz); A.redup.push({ o, x: cx + .3, z: cz + 1, hw: 4 });
    }
    // pohon raksasa
    A.pasang([p(cyl(1.1, 1.5, 4, 10), '#6B4A2A', 0, 2, 0), p(sph(4, 14, 10), W.daun[0], 0, 6, 0), p(sph(3, 12, 9), W.daun[1], 2.6, 5, .6), p(sph(3, 12, 9), W.daun[2] == '#FFC6D4' ? W.daun[1] : W.daun[2], -2.4, 5.2, .4), p(sph(2.4, 12, 9), W.daun[1], .3, 8, -.3)], -18, -14); A.blok(-18, -14, 1.7);
    A.sentuh({ k: 'raksasa', nm: 'pohon raksasa', p: V(-18, 1.5, -12.2), r: 2.4, s: 2, a: () => 'Lihat', f() { G.sapa(G.badan, 'Pohon ini sudah ratusan tahun umurnya. Teduh sekali di bawahnya!'); } });
    // pohon yang bisa ditebang sekali sehari: tiga kali kapak, tiga kayu
    TEBANG.forEach(([x, z], i) => {
      const o = mk(G.pohonB(musim)), tunggul = mk(G.tunggul()); o.position.set(x, 0, z); tunggul.position.set(x, 0, z); A.o.add(o, tunggul); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 });
      pohon.push(A.sentuh({ k: 'tebang' + i, nm: 'tebang pohon', p: V(x, 1.5, z), r: 1.8, s: 1.2, o, tunggul, sw: 0, a: () => (S.tebang >> i & 1 ? '' : 'Tebang'), f() {
        if (!G.pakaiTenaga(LELAH.kapak)) return;
        pukul[i] = (pukul[i] || 0) + 1; this.sw = 1; G.badan.userData.ayun = 1; (G.bunyi('kapak', .5, .93 + Math.random() * .14) || tone(200, .08, 'square', .12, 120)); puff(V(x, 1.2, z), 6, '#E3BE87'); G.aksi(5, 'tebang' + i);
        if (pukul[i] >= 3) { delete pukul[i]; S.tebang |= 1 << i; for (let n = 0; n < 3; n++) G.jatuhkan(x, z, 'kayu'); puff(V(x, 2.6, z), 18, W.daun[0], 1); G.nyanyi(); G.catat('menebang pohon'); G.ubah(); } else { G.simpanS(); G.segarHUD(); G.sapa(G.badan, `Dak! ${3 - pukul[i]} kali lagi.`); }
      }, ef() { this.sw = 1; } }));
    });
    // tempat memungut
    PUNGUT.forEach(([x, z], i) => A.sentuh({ k: 'pungut' + i, nm: 'memungut', p: V(x, .3, z), r: 1.5, s: .8, petak: 1, a: () => (hasilDi(i) ? 'Pungut' : ''), f() { const j = hasilDi(i); if (!j) return; S.pungut |= 1 << i; G.dapat(j); (G.bunyi('pungut', .45, .90 + Math.random() * .20) || tone(520, .12, 'triangle', .16, 780)); puff(V(x, .4, z), 6, '#FFC94A'); G.lompat(); G.catat('memungut ' + BARANG[j].n.toLowerCase()); G.sapa(G.badan, `Dapat ${BARANG[j].n.toLowerCase()}!`); G.ubah(); } }));
    // pondok tukang kayu
    A.gedung(G.gedung(7, 5, { atap: '#7A5A34', dinding: '#C9A06A', jendela: [-2.2], pintu: 1.4, cerobong: -2 }), 10, -14.6, 7, 5, [-2.2]);
    A.pasang([[0, .25, 0], [.55, .25, 0], [.27, .7, 0]].flatMap((b) => [p(cyl(.26, .26, 2.2, 10), '#A8703C', ...b, { r: [PI / 2, 0, 0] }), p(cyl(.2, .2, 2.22, 10), '#E8C898', ...b, { r: [PI / 2, 0, 0] })]), 15.5, -10.5, .4); A.blok(15.7, -10.5, 1.3);
    const wira = G.orang({ sk: '#B97A50', hair: '#4A2A18', kind: 'jenggot', baju: '#3F8F5A', k: 1.28, celana: '#5A4A40', hat: 'petani' });
    G.warga(A, wira, 10, -9.6, 2.9); A.sentuh({ k: 'wira', nm: 'Pak Wira', p: V(10, 1.2, -8.1), r: 2.3, s: 1.5, a: () => 'Bicara', f() { wira.userData.lambai = 1.6; tukang(); } });
    A.pasang(G.papanB(), 2.6, 3).rotation.y = -.3;
    // gerbang
    A.gerbang({ sisi: 's', x: 0, z: 22.6, ke: 'ladang', tx: 0, tz: -19.5, ry: 0 });
    A.gerbang({ sisi: 't', x: 28.4, z: 0, ke: 'danau', tx: -25.5, tz: 0, ry: PI / 2 });
    A.gerbang({ sisi: 'u', x: 0, z: -22.6, ke: 'terjun', tx: 0, tz: 19.5, ry: PI });
    A.tik.push((d) => { for (const a of pohon) { a.sw = Math.max(0, a.sw - d); a.o.rotation.z = Math.sin(G.t * 26) * a.sw * .06; } });
    segar();
  },
  masuk() { segar(); },
  segar,
};
}
