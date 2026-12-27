'use strict';
// Gunung dan Tambang. Di gunung ada batu yang bisa dipecah, puncak, dan pos penambang.
// Tambang punya tiga lantai; makin dalam, makin berharga bijihnya. Batu kembali tiap pagi.
{
const { K, PI, V, p, mk, buang, geser, puff, tone, S, BARANG, TAMBANG, LELAH, box, cyl, sph, cone, AREA } = G, pl = G.pl;
const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; // sama di semua perangkat
const ayun = () => { G.badan.userData.ayun = 1; };

// ===== GUNUNG =====
const BATU = [[-20, -4], [-12, 2], [-4, -6], [-22, 10], [-8, 12], [2, 6], [22, -6], [24, 12]], PINTU = { x: 4, z: -19.8 };
let Ag = null, batuO = [], pukulG = {};
function segarGunung() { batuO.forEach((o, i) => { o.visible = !(S.batuG >> i & 1); }); }
AREA.gunung = {
  nama: 'Gunung', hw: 30, hd: 24,
  bangun(A, musim) {
    Ag = A; batuO = []; pukulG = {};
    const salju = musim == 3, tanah = salju ? '#E6EAEA' : '#CFC3AC';
    G.tanah(A, [[-12, -11, 34, 2.4], [4, -14.6, 2.4, 8], [4, -2, 2.4, 18], [9, 7, 12.4, 2.4], [14, 15, 2.4, 16]]);
    const r = G.acakan(8); // kerikil dan bercak tanah: sama di semua perangkat
    const alas = mk([p(G.cakram(34, 28, 80, { amp: 2, kelok: 6, n: 64 }), tanah, 0, .012, 0), ...Array.from({ length: 30 }, (_, i) => { const k = r(.5, 1.8); return p(G.cakram(k, k * r(.6, 1), 81 + i, { amp: k * .35, n: 12 }), i % 2 ? '#C2B69E' : '#D9CEB8', r(-29, 29), .0125 + i * .0001, r(-19, 23)); }),
      ...Array.from({ length: 70 }, (_, i) => { const k = r(.08, .28); return p(G.bongkah(k, 120 + i), '#FFFFFF', r(-29, 29), k * .3, r(-19, 23), { m: 4 }); })], G.TM, false); alas.receiveShadow = true; A.o.add(alas);
    G.tepi(A, [['s', 14], ['b', -11]]);
    A.o.add(mk(G.tebingB(A.hw, -22.4, musim, [[PINTU.x, 2.7, .75]]))); A.dinding(-17, -22.4, 38, 4.4); A.dinding(21, -22.4, 30, 4.4);
    // pintu tambang
    A.pasang([p(box(3.4, 4, .5), '#1E1714', 0, 2, 1.1), ...[-1.8, 1.8].map((x) => p(box(.5, 4.4, .6), '#8A5A34', x, 2.2, 1.5)), p(box(4.6, .5, .7), '#8A5A34', 0, 4.4, 1.5), p(box(1.6, .7, .2), '#E9D3AE', 0, 5.2, 1.7), ...[-.5, .5].map((x) => p(box(.12, .1, 5), '#7F796E', x, .06, 3.6))], PINTU.x, PINTU.z - 1); A.dinding(PINTU.x, PINTU.z - 1.4, 5.4, 3);
    A.sentuh({ k: 'tambang', nm: 'masuk tambang', p: V(PINTU.x, 1.5, PINTU.z + 1.4), r: 2.2, s: 2, a: () => 'Masuk', f() { G.lantai = 1; G.lupakan('tambang'); G.pindah('tambang', -9, -4.2, { ry: 0, pesan: 'Lantai 1. Batu berbintik berisi bijih!' }); } });
    // puncak
    A.pasang([...[[4.6, .5, 1.6, 90], [3.6, 1.3, 1.2, 91]].map(([k, y, h, s]) => p(G.bongkah(k, s, ['#9A9488', '#B5AC9C', salju ? '#FFFFFF' : '#C9C2B4'], h / k), '#FFFFFF', 0, y - .3, 0, { m: 4 })), p(cyl(.08, .08, 3, 6), '#8A5220', 1.6, 3, -1), p(box(1.4, .8, .06), '#E0483A', 2.3, 4, -1)], 21, -15.5); A.blok(21, -15.5, 4.9);
    A.sentuh({ k: 'puncak', nm: 'puncak', p: V(21, 1.4, -10.4), r: 2.2, s: 2, a: () => 'Lihat', f() { const j = G.pukul(); G.sapa(G.badan, j < 8 ? 'Matahari terbit dari sini indah sekali!' : j > 18 ? 'Lampu-lampu desa terlihat dari sini!' : 'Dari puncak, seluruh desa terlihat kecil!'); G.lompat(); } });
    // pos penambang
    A.gedung(G.gedung(5.6, 4, { atap: '#8A7A6A', dinding: '#D9CDB8', pintu: -1.2, jendela: [1.4], h: 2.4 }), 21, 2, 5.6, 4, [1.4]);
    const karta = G.orang({ sk: '#B97A50', hair: '#2A1512', kind: 'pak', baju: '#8A7A6A', k: 1.28, celana: '#3A3A4A', hat: 'koki' }); let nk = -1;
    const KATA = ['Di tambang, batu berbintik berisi bijih. Yang polos hanya batu biasa.', 'Lantai 1 ada tembaga, lantai 2 ada perak, lantai 3 ada emas dan permata.', 'Pak Darma si pandai besi butuh bijih untuk memperbagus alatmu.', 'Batu di tambang kembali lagi tiap pagi.', 'Memalu itu melelahkan. Bawa bekal makanan!'];
    G.warga(A, karta, 21, 6, 2.9); A.sentuh({ k: 'karta', nm: 'Pak Karta', p: V(21, 1.2, 7.5), r: 2.3, s: 1.5, a: () => 'Bicara', f() { karta.userData.lambai = 1.6; nk++; G.sapa(karta, KATA[nk % KATA.length]); } });
    // batu yang bisa dipecah sekali sehari
    BATU.forEach(([x, z], i) => {
      const o = mk(geser(G.batuBesar(G.benih(x, z)), 0, 0, 0, 1.5)); o.position.set(x, 0, z); A.o.add(o); batuO.push(o);
      const c = A.blok(x, z, .9);
      A.sentuh({ k: 'batu' + i, nm: 'memecah batu', p: V(x, .8, z), r: 2, s: 1.2, a: () => (S.batuG >> i & 1 ? '' : 'Palu'), f() {
        if (!G.pakaiTenaga(LELAH.palu)) return;
        pukulG[i] = (pukulG[i] || 0) + 1; ayun(); (G.bunyi('palu', .5, .93 + Math.random() * .14) || tone(240, .08, 'square', .12, 160)); puff(V(x, .9, z), 6, '#C9C2B4');
        if (pukulG[i] >= 3) { delete pukulG[i]; S.batuG |= 1 << i; G.jatuhkan(x, z, 'batu'); G.jatuhkan(x, z, 'batu'); if (acak(G.jam.hari * 7 + i) < .35) G.jatuhkan(x, z, 'tembaga'); G.nyanyi(); G.catat('memecah batu'); G.ubah(); } else { G.simpanS(); G.segarHUD(); G.sapa(G.badan, `Tok! ${3 - pukulG[i]} kali lagi.`); }
      } });
      A.tik.push(() => { c.r = S.batuG >> i & 1 ? -1 : .9; }); // batu yang sudah pecah tidak menghalangi
    });
    for (const [x, z] of [[-26, -17], [-14, -17], [12, -17], [-26, 18], [-14, 19], [0, 19], [25, 20], [-2, 14]]) { const o = mk(G.pohonB(musim, 'cemara', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.2 }); }
    A.gerbang({ sisi: 'b', x: -28.4, z: -11, ke: 'terjun', tx: 25.5, tz: -11, ry: -PI / 2 });
    A.gerbang({ sisi: 's', x: 14, z: 22.6, ke: 'danau', tx: 14, tz: -19.5, ry: 0 });
    segarGunung();
  },
  masuk() { segarGunung(); },
  segar: segarGunung,
};

// ===== TAMBANG =====
G.lantai = 1;
const LUBANG = [[-6, -3], [-2, -4.5], [2, -3], [6, -4.5], [-7, 1], [-3, 2.5], [1, 1], [5, 2.5], [9, 1], [-5, 6], [0, 6.5], [5, 6]]; // letak batu
// isi sebuah batu hari ini: sama untuk semua pemain, tetapi tiap pemain memecah miliknya sendiri
function isiBatu(lantai, i) { let r = acak(G.jam.hari * 31 + lantai * 101 + i * 7); for (const [j, w] of TAMBANG[lantai - 1]) { if (r < w) return j; r -= w; } return 'batu'; }
let At = null, tbO = [], pukulT = {};
function segarTambang() { const m = S.tambang[G.lantai - 1]; tbO.forEach((o, i) => { o.visible = !(m >> i & 1); }); }
const WBIJIH = { tembaga: '#C97A3A', perak: '#E6EAF0', emas: '#FFC94A', permata: '#7FD6E8' };
AREA.tambang = {
  nama: 'Tambang', hw: 13, hd: 10, dalam: true,
  kunci: () => 'tambang:' + G.lantai,
  bangun(A) {
    At = A; tbO = []; pukulT = {}; const L = G.lantai;
    // lantai gua dan dinding batu di utara, barat, dan timur (selatan terbuka ke arah kamera)
    const q = [p(new THREE.CircleGeometry(60, 24), '#231B17', 0, 0, 0, { r: [-PI / 2, 0, 0] }), p(G.pita(27, 21, 100 + L, { amp: .3, ujung: 0 }), ['#6B5A4C', '#5E5248', '#52474A'][L - 1], 0, .01, 0)], r = G.acakan(100 + L);
    const dinding = (l, s) => G.dindingBatu({ x1: -l, x2: l, h: 5.4, s: s + L * 7, c: ['#4A3F38', '#554840', '#63554B'], puncak: '#3A312C', ragam: 1.2, dalam: 3 });
    q.push(p(dinding(15.5, 101), '#FFFFFF', 0, 0, -9.85, { m: 4 }), p(dinding(11, 102), '#FFFFFF', -12.8, 0, 0, { m: 4, r: [0, PI / 2, 0] }), p(dinding(11, 103), '#FFFFFF', 12.8, 0, 0, { m: 4, r: [0, -PI / 2, 0] }));
    for (let i = 0; i < 14; i++) { const k = r(.4, 1.1); q.push(p(G.cakram(k, k * r(.6, 1), 110 + i, { amp: k * .3, n: 10 }), '#4E4239', r(-12, 12), .014 + i * .0002, r(-9, 9))); }
    // stalagmit dan pecahan batu di kaki dinding
    for (let i = 0; i < 26; i++) { const sisi = i % 3, u = r(-1, 1), k = r(.25, .6), x = sisi ? (sisi == 1 ? -1 : 1) * r(11.9, 12.5) : u * 12, z = sisi ? u * 8 : r(-9.6, -9.1); if (Math.abs(x + 10.5) < 1.6 && z < -6 || !sisi && Math.abs((x + 12) % 8 - 4) < .7) continue; q.push(i % 2 ? p(G.bongkah(k, 130 + i, ['#4A3F38', '#5E5248', '#6B5A4C']), '#FFFFFF', x, k * .3, z, { m: 4 }) : p(G.batang([[0, 0, 0], [k * .1, k, 0], [k * .2, k * 2.6, 0]], [k * .6, k * .35, .02], 6), '#5E5248', x, 0, z, { m: 4 })); }
    const o = mk(q, G.TM, false); o.receiveShadow = true; A.o.add(o);
    // obor
    for (const [x, z] of [[-8, -9.6], [0, -9.6], [8, -9.6]]) { A.pasang([p(cyl(.07, .09, 1.6, 6), '#8A5220', 0, 1.9, 0, { r: [.4, 0, 0] })], x, z); const api = mk([p(cone(.22, .5, 8), '#FFB347', 0, 3, .34)], G.LAMP); A.pasang(api, x, z); const h = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24), G.halo); h.rotation.x = -PI / 2; h.position.set(x, .05, z + 2.4); A.o.add(h); }
    // tangga naik dan tangga turun
    const tangga = (x, z, bawah) => A.pasang([...[-.5, .5].map((s) => p(box(.12, 3, .12), '#C98443', s, 1.5, 0, { r: [-.25, 0, 0] })), ...[.4, 1, 1.6, 2.2, 2.8].map((y) => p(box(1, .1, .1), '#C98443', 0, y, -.25 * (y - 1.5) * .3)), ...(bawah ? [p(cyl(1.3, 1.3, .06, 16), '#120D0B', 0, .04, .6)] : [])], x, z);
    tangga(-10.5, -8.4); A.blok(-10.5, -8.8, .9);
    A.sentuh({ k: 'naik', nm: 'tangga naik', p: V(-10.5, 1.2, -7.4), r: 2, s: 1.6, a: () => 'Naik', f() { if (L == 1) return G.pindah('gunung', PINTU.x, PINTU.z + 3.4, { ry: 0 }); G.lantai = L - 1; G.lupakan('tambang'); G.pindah('tambang', 9, 6, { ry: PI, pesan: `Lantai ${L - 1}.` }); } });
    if (L < 3) { tangga(10.5, 7.4, true); A.sentuh({ k: 'turun', nm: 'tangga turun', p: V(10.5, .6, 8), r: 2, s: 1.6, a: () => 'Turun', f() { G.lantai = L + 1; G.lupakan('tambang'); G.pindah('tambang', -9, -4.2, { ry: 0, pesan: `Lantai ${L + 1}. ${L + 1 == 3 ? 'Di sini ada emas dan permata!' : 'Di sini ada perak!'}` }); } }); }
    A.pasang(G.papanB(), -7.6, -8.6).scale.setScalar(.9);
    // batu tambang: dua kali palu. Bintik warna menunjukkan isinya.
    LUBANG.forEach(([x, z], i) => {
      const isi = isiBatu(L, i), bp = geser(G.batuBesar(G.benih(x, z) + L), 0, 0, 0, 1.3);
      if (isi != 'batu') for (let n = 0; n < 5; n++) bp.push(p(sph(.13, 6, 4), WBIJIH[isi], Math.cos(n * 1.4) * .45, .45 + (n % 2) * .28, Math.sin(n * 1.4) * .4 + .15));
      const m = mk(bp); m.position.set(x, 0, z); A.o.add(m); tbO.push(m); const c = A.blok(x, z, .85);
      A.sentuh({ k: 'tb' + i, nm: 'menambang', p: V(x, .8, z), r: 1.9, s: 1.2, a: () => (S.tambang[L - 1] >> i & 1 ? '' : 'Palu'), f() {
        if (!G.pakaiTenaga(LELAH.palu)) return;
        pukulT[i] = (pukulT[i] || 0) + 1; ayun(); (G.bunyi('palu', .5, .93 + Math.random() * .14) || tone(260, .08, 'square', .12, 170)); puff(V(x, .9, z), 6, isi == 'batu' ? '#C9C2B4' : WBIJIH[isi]);
        if (pukulT[i] >= 2) { delete pukulT[i]; S.tambang[L - 1] |= 1 << i; G.jatuhkan(x, z, isi); if (isi != 'batu') G.jatuhkan(x, z, 'batu'); if (isi == 'batu') tone(520, .15, 'triangle', .14); else { G.nyanyi(); G.sapa(G.badan, `Dapat ${BARANG[isi].n.toLowerCase()}!`); } G.catat('menambang ' + BARANG[isi].n.toLowerCase()); G.ubah(); } else { G.simpanS(); G.segarHUD(); }
      } });
      A.tik.push(() => { c.r = S.tambang[L - 1] >> i & 1 ? -1 : .85; });
    });
    segarTambang();
  },
  masuk() { segarTambang(); },
  segar: segarTambang,
};
}
