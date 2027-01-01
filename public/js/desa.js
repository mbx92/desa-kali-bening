'use strict';
// Desa Kali Bening: alun-alun, toko, pandai besi, kedai, dan balai desa.
{
const { K, PI, V, p, mk, buang, geser, puff, kucur, tone, S, BARANG, TANAMAN, TERNAK, ALAT, MAKANAN, BUTUH_KUBIS, PROYEK, box, cyl, sph, cone, AREA } = G;
const pl = G.pl;
let A = null, tengah = null, tengahJs = null;

// ---- gotong royong: keadaannya dipegang server, atau disimpan di perangkat ini kalau main sendiri
G.proyek = G.baca('desa-proyek') || {};
const proyek = (id) => { const x = G.proyek[id] || {}, o = { selesai: x.selesai ? 1 : 0 }; for (const k in PROYEK[id].butuh) o[k] = G.bul(x[k], 0, PROYEK[id].butuh[k]); return o; };
G.proyekSelesai = (id) => !!proyek(id).selesai;
// sebuah proyek baru saja selesai
function rampung(id) { if (G.bermain) { G.nyanyi(); G.sapa(G.badan, `${PROYEK[id].n} sudah jadi! Ambil hadiahnya di Balai Desa.`); } if (id == 'jembatan') G.bangunUlang('desa'); segarTengah(); }
let proyekTahu = false; // kabar pertama dari server hanya menyamakan keadaan, tanpa pengumuman
G.terimaProyek = function (x) {
  if (!x || typeof x != 'object') return; const dulu = {}, pertama = !proyekTahu; proyekTahu = true; for (const id in PROYEK) dulu[id] = proyek(id).selesai; G.proyek = x;
  for (const id in PROYEK) if (!dulu[id] && proyek(id).selesai) { if (pertama) { if (id == 'jembatan') G.bangunUlang('desa'); } else rampung(id); }
  segarTengah(); if (G.panelBalai) bukaBalai();
};
function sumbang(id, k, n) {
  const pr = proyek(id), butuh = PROYEK[id].butuh; n = Math.min(n, butuh[k] - pr[k], k == 'koin' ? S.koin : S.tas[k]); if (n <= 0) return;
  if (k == 'koin') S.koin -= n; else S.tas[k] -= n;
  // tampilkan dulu di sini; server lalu mengirim angka yang sebenarnya
  const baru = { ...pr, [k]: pr[k] + n }; if (Object.keys(butuh).every((x) => baru[x] >= butuh[x])) baru.selesai = 1;
  const terkirim = G.room && G.room.kirim({ sumbang: [id, k, n] });
  G.proyek = { ...G.proyek, [id]: baru }; if (!terkirim) G.tulisL('desa-proyek', G.proyek);
  G.bunyiKoin(); G.catat('gotong royong'); G.ubah(); if (baru.selesai) rampung(id);
  bukaBalai(baru.selesai ? `Hore! ${PROYEK[id].n} jadi. Terima kasih sudah membantu!` : 'Terima kasih! Sedikit demi sedikit, lama-lama jadi.');
}
// tengah alun-alun: sumur, lalu air mancur setelah gotong royong selesai
function segarTengah() {
  if (!A) return; const jadi = proyek('airmancur').selesai; if (tengahJs === jadi) return; tengahJs = jadi;
  if (tengah) { A.o.remove(tengah); buang(tengah); }
  tengah = mk(jadi ? [p(cyl(2, 2.1, .6, 20), '#BDB3A4', 0, .3, 0), p(cyl(1.75, 1.75, .62, 20), '#5EC1DE', 0, .3, 0), p(cyl(.3, .4, 1.5, 10), '#BDB3A4', 0, 1.1, 0), p(cyl(.9, .5, .25, 16), '#BDB3A4', 0, 1.9, 0), p(cyl(.78, .78, .26, 16), '#5EC1DE', 0, 1.92, 0), p(sph(.22, 10, 8), '#FFC94A', 0, 2.2, 0)] : G.sumurB());
  A.o.add(tengah);
}

// ---- toko, pandai besi, kedai, balai desa
function toko(pesan = 'Selamat datang! Mau beli apa hari ini?') {
  const m = G.musim(), beli = (a, n) => { S.koin -= a.b * n; S.benih[a.j] += n; if (!S.benih[S.pilih] || TANAMAN.find((t) => t.j == S.pilih).m != m) S.pilih = a.j; G.bunyiKoin(); G.catat('beli benih'); G.ubah(); toko(`Benih ${BARANG[a.j].n.toLowerCase()} masuk tas. Sekarang kamu punya ${S.benih[a.j]}.`); };
  G.buka('Toko Serba Ada', pesan, [
    [`Benih ${G.MUSIM[m]}`, TANAMAN.filter((a) => a.m == m).flatMap((a) => [{ i: a.j, n: `Benih ${BARANG[a.j].n.toLowerCase()}`, x: `${a.b} koin · ${a.d} hari`, off: G.kurang(a.b), f: () => beli(a, 1) }, { i: a.j, n: `5 benih ${BARANG[a.j].n.toLowerCase()}`, x: `${a.b * 5} koin`, off: G.kurang(a.b * 5), f: () => beli(a, 5) }])],
    ['Ternak', [...TERNAK.slice(0, 1).map((a, i) => ({ i: 'ternak' + i, n: a.n, x: `${a.b} koin`, off: S.ternak.length >= G.kapasitas() ? 'Padang rumputmu sudah penuh.' : G.kurang(a.b), f() { S.koin -= a.b; S.ternak.push([i, 0, 20, 0, 0]); G.catat('beli ' + a.n.toLowerCase()); a.u(); G.ubah(); toko(`${a.n} sudah ada di padang rumputmu. Beri makan tiap hari, ya!`); } })), { i: 'ternak2', n: 'Ternak lain', x: 'Ada di Peternakan' }]], ['Baju dan hiasan', [G.kartuLemari()]]]);
}
function pandai(pesan = 'Alat yang bagus membuat kerja lebih ringan.') {
  const ket = ['', '', '3 petak sekaligus', '9 petak sekaligus'];
  G.buka('Pandai Besi', pesan, [['Tingkatkan alat', ALAT.map((a, i) => { const l = S.alat[i], [bj, bn] = a.bijih[l + 1] || []; return l >= 3 ? { i: 'alat' + i, n: `${a.n} terbaik`, x: 'Sudah tingkat 3' } : { i: 'alat' + i, n: `${a.n} tingkat ${l + 1}`, x: `${a.harga[l + 1]} koin, ${bn} ${BARANG[bj].n.toLowerCase()} · ${ket[l + 1]}`, off: S.tas[bj] < bn ? `Butuh ${bn} ${BARANG[bj].n.toLowerCase()}, kamu punya ${S.tas[bj]}. Carilah di tambang gunung.` : G.kurang(a.harga[l + 1]), f() { S.koin -= a.harga[l + 1]; S.tas[bj] -= bn; S.alat[i]++; if (i == 1) S.air = K.ISI_PENYIRAM[S.alat[1]]; (G.bunyi('tempa', .45) || tone(240, .08, 'square', .12, 160)); setTimeout(G.nyanyi, 200); G.catat('tingkatkan alat'); G.ubah(); pandai(`${a.n}mu sekarang tingkat ${S.alat[i]}!`); } }; })],
    ['Bijihmu', ['tembaga', 'perak', 'emas', 'permata'].map((k) => ({ i: k, n: `${BARANG[k].n} (${S.tas[k]})`, x: 'Dari tambang' }))]]);
}
function kedai(pesan = 'Nǐ hǎo! Lapar? Makan dulu supaya kuat bekerja.') {
  G.buka('Kedai Nenek Lin', pesan, [
    ['Makanan', MAKANAN.map((a) => ({ i: a.j, n: BARANG[a.j].n, x: `${a.b} koin · tenaga +${BARANG[a.j].e}`, off: G.kurang(a.b), f() { S.koin -= a.b; G.dapat(a.j); G.bunyiKoin(); G.catat('beli makanan'); G.ubah(); kedai(`${BARANG[a.j].n} masuk tas. Buka tas untuk memakannya.`); } }))],
    ['Masak bersama Nenek', [{ i: 'jiaozi', n: 'Masak jiaozi', x: `${BUTUH_KUBIS} kubis`, off: S.tas.kubis < BUTUH_KUBIS ? `Butuh ${BUTUH_KUBIS} kubis, kamu punya ${S.tas.kubis}. Kubis tumbuh di Musim Dingin.` : '', f() { G.tutup(); mulaiMasak(); } }]]]);
}
function mulaiMasak() {
  G.masak = true; G.lepasAnalog(); G.kirim(true); G.catat('memasak'); G.$('sapa').hidden = true;
  window.Masak.mulai((ok) => { G.masak = false; if (ok) { S.tas.kubis = Math.max(0, S.tas.kubis - BUTUH_KUBIS); G.dapat('jiaozi', 3); G.ubah(); G.nyanyi(); G.lompat(); G.catat('jiaozi matang'); G.sapa(G.badan, 'Jiaozinya matang! Ada 3 di tasku.'); } G.kirim(true); });
}
function bukaBalai(pesan = 'Selamat datang di Balai Desa.') {
  const J = G.jam, cuaca = (c) => (c ? (G.musim() == 3 ? 'Salju' : 'Hujan') : 'Cerah');
  const bagian = Object.keys(PROYEK).map((id) => {
    const pr = proyek(id), P = PROYEK[id];
    const bahan = Object.keys(P.butuh).map((k) => { const sisa = P.butuh[k] - pr[k], punya = k == 'koin' ? S.koin : S.tas[k], n = Math.min(k == 'koin' ? 25 : 5, sisa, punya), nama = k == 'koin' ? 'Koin' : BARANG[k].n; return { i: k, n: `${nama} ${pr[k]}/${P.butuh[k]}`, x: sisa <= 0 ? 'Cukup' : `Sumbang ${Math.max(n, 1)}`, ...(sisa > 0 ? { off: punya <= 0 ? `Kamu belum punya ${nama.toLowerCase()}.` : '', f: () => sumbang(id, k, n) } : {}) }; });
    return [`Gotong royong: ${P.n}`, pr.selesai ? [S.hadiah.includes(id) ? { i: 'hadiah', n: 'Sudah jadi', x: 'Terima kasih!' } : { i: 'hadiah', n: 'Ambil hadiah', x: `+${P.hadiah} koin`, f() { S.hadiah.push(id); S.koin += P.hadiah; G.bunyiKoin(); G.ubah(); bukaBalai('Ini hadiah dari warga desa. Terima kasih!'); } }] : bahan];
  });
  G.panelBalai = true;
  G.buka('Balai Desa', pesan, [['Kalender', [{ i: 'kalender', n: `${G.MUSIM[G.musim()]}`, x: `Hari ke-${G.tanggal()}, tahun ${G.tahun()}` }, { i: J.cuaca ? 'hujan' : 'cerah', n: 'Hari ini', x: cuaca(J.cuaca) }, { i: J.besok ? 'hujan' : 'cerah', n: 'Besok', x: cuaca(J.besok) }, G.kartuFestival()]], ...bagian]);
}
// gerbang barat: ke ladang sendiri, atau pilih ladang teman yang sedang bermain
function keLadang() {
  const ts = [...G.teman.values()].filter((a) => a.ladang);
  const pergi = (pemilik, nama) => { G.tutup(); G.pindah('ladang', 25.5, 0, { ry: -PI / 2, pemilik, pesan: pemilik ? `Ini ladang ${nama}!` : '' }); };
  if (!ts.length) return pergi(null);
  G.buka('Mau ke ladang siapa?', 'Di ladang teman kamu bisa membantu menyiram dan mengelus ternak.', [['Ladang', [{ i: 'rumah' + S.rumah[0], n: 'Ladangku', x: 'Punyaku', f: () => pergi(null) }, ...ts.map((a) => ({ i: G.ikonWajah(a.gy), n: a.nama || 'Teman', x: 'Berkunjung', f: () => pergi(a.peer, a.nama || 'temanku') }))]]]);
}

AREA.desa = {
  nama: 'Desa', hw: 30, hd: 24,
  bangun(a, musim) {
    A = a; tengah = null; tengahJs = null;
    G.tanah(A, [[-3.4, 0, 53.2, 2.6], [0, 0, 2.6, 48], [-17, -6.4, 1.8, 10.4], [17, -6.4, 1.8, 10.4], [-17, 6.4, 1.8, 10.4], [16, 6.4, 1.8, 10.4]], [[0, 0, 6.9, '#D9B97E'], [0, 0, 6.3, '#F0DBAE'], [0, 0, 3, '#E2C48C']]);
    G.bunga(A, 70, (x, z) => Math.abs(x) > 2 && Math.abs(z) > 2 && Math.hypot(x, z) > 7.5 && x < 22);
    G.tepi(A, [['u', 0], ['s', 0], ['b', 0], ['t', 0]]);
    segarTengah(); A.blok(0, 0, 2.1);
    A.sentuh({ k: 'sumur', nm: 'isi air', p: V(0, .8, 0), r: 3, s: 1.6, a: () => (S.air < K.ISI_PENYIRAM[S.alat[1]] ? 'Isi air' : ''), f() { S.air = K.ISI_PENYIRAM[S.alat[1]]; kucur(V(pl.position.x, .3, pl.position.z)); (G.bunyi('air', .5) || tone(500, .3, 'sine', .12, 900)); G.catat('isi air'); G.simpanS(); G.segarHUD(); G.sapa(G.badan, 'Penyiramku penuh!'); } });
    // sungai di timur dan jembatan yang belum selesai diperbaiki
    const air = mk([p(G.pita(4.7, 70, 41, { amp: .3 }), '#D9CDA0', 25.2, .05, 0), p(G.pita(3.7, 70, 41, { amp: .3 }), '#5EC1DE', 25.2, .065, 0)], G.TM, false); A.o.add(air);
    const utuh = proyek('jembatan').selesai; // jembatan rusak sampai gotong royong selesai
    A.pasang(utuh ? [p(box(5.2, .2, 2.8), '#C98443', 0, .32, 0), ...[-2, -1, 0, 1, 2].map((i) => p(box(.12, .22, 2.8), '#8A5220', i, .33, 0)), ...[-1.3, 1.3].flatMap((z) => [p(box(5.2, .12, .12), '#8A5220', 0, .9, z), p(box(.14, .7, .14), '#8A5220', -2.5, .6, z), p(box(.14, .7, .14), '#8A5220', 2.5, .6, z)])]
      : [p(box(1.4, .2, 2.8), '#C98443', -1.9, .32, 0), p(box(1, .2, 2.8), '#A8703C', 2.1, .32, 0, { r: [0, 0, -.12] }), p(box(.9, .16, .5), '#A8703C', -.3, .2, .9, { r: [0, .5, .3] }), ...[-1.3, 1.3].flatMap((z) => [p(box(.14, .7, .14), '#8A5220', -2.5, .6, z), p(box(.14, .7, .14), '#8A5220', 2.5, .6, z)])], 25.2, 0);
    // kalau jembatan sudah jadi, tembok sungai dibuka di jalurnya dan tokoh berjalan di atas papan sampai gerbang di seberang
    if (utuh) { A.dinding(25.6, 15.9, 5.2, 28.2); A.dinding(25.6, -15.9, 5.2, 28.2); A.titi(25.2, 0, 5.2, 2.8, .43); } else A.dinding(25.6, 0, 5.2, 60);
    // gerbang
    A.gerbang({ sisi: 'b', x: -28.4, z: 0, f: keLadang });
    if (utuh) A.gerbang({ sisi: 't', x: 28.4, z: 0, ke: 'ternak', tx: -25.5, tz: 0, ry: PI / 2 });
    else A.gerbang({ sisi: 't', x: 21.6, z: 0, tutup: 'Jembatan ke peternakan rusak. Bantu perbaiki lewat gotong royong di Balai Desa!' });
    A.gerbang({ sisi: 'u', x: 0, z: -22.6, ke: 'danau', tx: 0, tz: 19.5, ry: PI });
    A.gerbang({ sisi: 's', x: 0, z: 22.6, ke: 'pantai', tx: 0, tz: -19.5, ry: 0 });
    // deretan utara
    A.gedung(G.gedung(9, 5.4, { atap: '#4F7C9A', jendela: [-3, 3] }), -17, -15.4, 9, 5.4, [-3, 3]);
    A.gedung(G.gedung(5.4, 4.2, { atap: '#B5654A', dinding: '#FBEBC8', pintu: -1.2, jendela: [1.3] }), -7, -16, 5.4, 4.2, [1.3]);
    A.gedung(G.gedung(5.4, 4.2, { atap: '#8A6FB0', dinding: '#F6E9D0', pintu: 1.2, jendela: [-1.3] }), 7, -16, 5.4, 4.2, [-1.3]);
    A.gedung(G.gedung(7.6, 5.4, { atap: '#5A5560', dinding: '#D9CDB8', pintu: 1.6, jendela: [-2], cerobong: -2.4 }), 17, -15.4, 7.6, 5.4, [-2]);
    // deretan selatan
    A.gedung(G.gedung(9, 5.4, { atap: '#E0A83A', jendela: [-3, 3] }), -17, 15.6, 9, 5.4, [-3, 3]);
    A.gedung(G.gedung(5.4, 4.2, { atap: '#5B8FA0', dinding: '#FBEBC8', pintu: -1.2, jendela: [1.3] }), -7, 16.4, 5.4, 4.2, [1.3]);
    A.gedung(G.gedung(5.4, 4.2, { atap: '#C98443', dinding: '#F6E9D0', pintu: 1.2, jendela: [-1.3] }), 7, 16.4, 5.4, 4.2, [-1.3]);
    A.gedung(G.gedung(9, 5.6, { atap: '#3F8F5A', dinding: '#FBEBC8', jendela: [-3, 3], h: 3 }), 16.5, 15.6, 9, 5.6, [-3, 3]);
    // warga dan lapaknya
    const warga = (id, x, z, tinggi, toko, dz) => G.pasangWarga(A, id, x, z, { tinggi, toko, dz });
    A.pasang(G.lapakB(), -17, -9.2); A.dinding(-17, -9.6, 3.6, 2);
    [['lobak', -1.2], ['tomat', -.5], ['wortel', .2], ['telur', .8], ['susu', 1.3]].forEach(([k, x]) => { const b = BARANG[k].m(); b.position.set(-17 + x, 1, -9.1); A.o.add(b); });
    warga('mei', -17, -10.5, 2.5, { n: 'Belanja', f: () => toko() });
    A.pasang(G.tungkuB(), 14.6, -10.6); A.dinding(14.6, -10.6, 1.8, 1.4); A.pasang(G.landasanB(), 19, -9.4); A.blok(19, -9.4, .8);
    warga('darma', 17, -10.2, 2.8, { n: 'Tingkatkan alat', f: () => pandai() });
    A.pasang(G.dapurB(), -19, 9.2); A.dinding(-19, 9.2, 3, 1.6);
    for (const [x, z] of [[-12.5, 7.6], [-10, 10]]) { A.pasang([p(cyl(.9, .9, .12, 18), '#B5432B', 0, .8, 0), p(cyl(.14, .3, .76, 10), '#8E2F22', 0, .38, 0)], x, z); A.blok(x, z, 1); }
    warga('lin', -16, 9, 2.6, { n: 'Makan dan masak', f: () => kedai() }, -1.2);
    A.pasang(G.papanB('#FFF6E3'), 20, 9.4).scale.setScalar(1.5); A.blok(20, 9.4, .5);
    A.sentuh({ k: 'papan', nm: 'papan pengumuman', p: V(20, 1.3, 9.6), r: 2, s: 1.2, a: () => 'Lihat', f: () => bukaBalai('Ini papan pengumuman desa.') });
    warga('lurah', 16, 9, 2.6, { n: 'Balai Desa', f: () => bukaBalai('Halo! Ada yang bisa Ibu bantu?') }, -1.2);
    warga('chen', 9, 4.2, 2.9);
    // lampu, bangku, pohon
    for (const [x, z] of [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]]) { A.pasang(G.lampuJalan(), x, z, x > 0 ? PI : 0); A.blok(x, z, .35); const h = new THREE.Mesh(new THREE.CircleGeometry(2.6, 24), G.halo); h.rotation.x = -PI / 2; h.position.set(x, .05, z); A.o.add(h); }
    for (const [x, z, r] of [[-4.2, -7.6, 0], [4.2, 7.6, PI]]) { A.pasang(G.bangkuB(), x, z, r); A.dinding(x, z, 1.8, .7); }
    for (const [x, z] of [[-24, -20], [-11.5, -9], [11, -8.5], [-24, 6], [-11, 20], [11.5, 20.5], [21, 20.5], [-25, 20], [21, -20.5]]) { const o = mk(G.pohonB(musim, 'daun', G.benih(x, z))); A.pasang(o, x, z); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 }); }
    // ornamen Kenney (perabot.js): dua lapak pasar, gerobak jerami, tong dan peti kayu di dekat toko, bendera di Balai Desa
    const O = G.ORNAMEN, isi = [], orn = (parts, x, z, ry = 0) => A.pasang(parts, x, z, ry);
    for (const [n, x, z, xs] of [['lapakMerah', -11.2, -4.2, ['tomat', 'labu']], ['lapakHijau', 11.2, -4.2, ['kubis', 'jagung']]]) { orn(O[n](), x, z); A.dinding(x, z, 2.4, 1.8); xs.forEach((j, i) => isi.push(...geser(BARANG[j].b(), x + (i ? .5 : -.5), .9, z + .35, 1.3))); }
    orn([...O.gerobak(), ...geser(O.jerami(), 0, .42, -.1, .8)], -13.6, -3.9, .5); A.blok(-13.6, -3.9, .85);
    for (const [n, x, z, r] of [['tong', -21.3, -10.6, .35], ['tong', -20.8, -11.2, .35], ['kotak', -20.5, -10.2, .4], ['tong', -21.6, 9.4, .35], ['kotak', -21.7, 10.2, .4], ['kotak', 20.9, -11.3, .4], ['tong', 20.8, -10.6, .35]]) { isi.push(...geser(O[n](), x, 0, z)); A.blok(x, z, r); }
    for (const x of [12.4, 18.6]) { isi.push(...geser(O.bendera(), x, 0, 12.2, 1.3)); A.blok(x, 12.2, .25); }
    A.o.add(mk(isi));
    G.pasangFestival(A, 'desa');
    // air mancur memercik setelah jadi
    A.tik.push((d) => { if (tengahJs && Math.random() < d * 14) G.part(G.rnd(-.2, .2), 2.3, G.rnd(-.2, .2), G.rnd(-1.2, 1.2), G.rnd(2.5, 4), G.rnd(-1.2, 1.2), .9, '#BFEAF7', .7, 9); });
  },
  masuk() { segarTengah(); },
};
}
