'use strict';
// Festival tiap akhir musim: mencari bunga (semi), layang-layang (panas), panen raya (gugur), dan lampion (dingin).
// Harinya mengikuti jam desa, jadi sama untuk semua pemain. Kemajuan dan hadiahnya milik tiap pemain.
{
const { K, PI, V, S, BARANG, TANAMAN, LAMP, p, mk, geser, buang, puff, tone, part, rnd, box, cyl, sph, cone } = G, pl = G.pl;
const HARI = 7;   // mulai tanggal 7 sampai akhir musim
const WARNA = [['#FF9DBB', '#FFFFFF', '#FFD84D', '#9CC7F0'], ['#E8415A', '#FFC94A', '#3FA8E0', '#4CC27A'], ['#E8743A', '#FFC94A', '#B9583F', '#8FA24A'], ['#E0302E', '#FFC94A', '#E0302E', '#FF8B2E']];
const kelopak = (x, y, z, k, c) => [...[0, 1, 2, 3, 4].map((i) => p(sph(.15, 9, 6), c, x + Math.cos(i * 1.257) * .19 * k, y, z + Math.sin(i * 1.257) * .19 * k, { s: [k, .45 * k, k], m: 0 })), p(sph(.11, 8, 6), '#FFD84D', x, y + .05 * k, z, { s: [k, .7 * k, k], m: 0 })];
const layang = (c1, c2) => [p(cyl(.62, .62, .04, 4), c1, 0, 0, 0, { r: [PI / 2, 0, 0], s: [1, 1, 1.3], m: 0 }), p(cyl(.3, .3, .05, 4), c2, 0, .1, 0, { r: [PI / 2, 0, 0], s: [1, 1, 1.3], m: 0 }), ...[0, 1, 2].map((i) => p(box(.26, .1, .03), i % 2 ? c1 : c2, Math.sin(i * 2) * .1, -1 - i * .3, 0, { r: [0, 0, i % 2 ? .4 : -.4], m: 0 }))];
const lampion = (x, y, z, k = 1) => [p(sph(.26, 12, 9), '#E0302E', x, y, z, { s: [k, .85 * k, k], m: 0 }), ...[-1, 1].map((i) => p(cyl(.13, .13, .06, 10), '#FFC94A', x, y + i * .22 * k, z, { s: [k, k, k], m: 0 })), p(cyl(.02, .05, .2, 6), '#FFC94A', x, y - .36 * k, z, { s: [k, k, k], m: 0 })];

// ===== DAFTAR FESTIVAL ===== (indeks = musim)
// di: area, w: warga penyelenggara, ajak: kalimatnya, siap: cara bersiap, x: langkah di layar, n: jumlah yang harus dicapai, hadiah: kosmetik [tempat, id]
const FESTIVAL = G.FESTIVAL = [
  { n: 'Festival Bunga', di: 'desa', w: 'mei', x: 'Cari bunga', target: 8, siap: 'Siapkan mata yang jeli!', hadiah: ['kepala', 'sakura'], ikon: () => kelopak(0, .3, 0, 1.6, '#FF9DBB'),
    ajak: ['Selamat datang di Festival Bunga!', 'Delapan bunga ajaib bersembunyi di seluruh desa.', 'Cari satu per satu, ya. Ajak temanmu mencari bersama!'], pelajaran: 'Yang indah sering tersembunyi. Kita menemukannya kalau mau mencari dengan sabar.' },
  { n: 'Festival Layang-layang', di: 'pantai', w: 'sinta', x: 'Terbangkan layang-layang', target: 5, siap: 'Datang ke Pantai, anginnya kencang!', hadiah: ['punggung', 'layangan'], ikon: () => geser(layang('#E8415A', '#FFC94A'), 0, 1.6, 0),
    ajak: ['Hari ini anginnya bagus untuk layang-layang!', 'Tunggu angin datang, lalu cepat tarik talinya.', 'Lima kali tarikan yang pas, layang-layangmu sampai ke awan!'], pelajaran: 'Kalau layang-layang turun, tidak apa-apa. Tunggu angin berikutnya, lalu coba lagi.' },
  { n: 'Festival Panen Raya', di: 'desa', w: 'lurah', x: 'Pajang hasil panen', target: 3, siap: 'Simpan 3 jenis hasil panen terbaikmu.', hadiah: ['kepala', 'labu'], ikon: () => geser(BARANG.labu.b(), 0, 0, 0, 2),
    ajak: ['Selamat datang di Festival Panen Raya!', 'Pajang 3 jenis hasil panenmu di meja. Nanti kita makan bersama.', 'Hasil panen yang lama dirawat biasanya paling istimewa.'], pelajaran: 'Panen yang bagus berasal dari perawatan setiap hari. Rasanya lebih nikmat kalau dibagi.' },
  { n: 'Festival Lampion', di: 'desa', w: 'lin', x: 'Nyalakan lampion', target: 8, siap: 'Datang ke Desa. Malam hari paling indah!', hadiah: ['punggung', 'lampion'], ikon: () => lampion(0, .6, 0, 1.6),
    ajak: ['Selamat datang di Festival Lampion!', 'Malam musim dingin gelap dan panjang. Ayo nyalakan 8 lampion di jalan desa.', 'Setelah semua menyala, kembali ke sini untuk menerbangkan lampion harapan.'], pelajaran: 'Satu cahaya kecil tidak cukup. Kalau dinyalakan satu per satu, seluruh desa jadi terang.' },
];
// ---- hari dan kemajuan. S.festival: [musim ke berapa sejak awal, kemajuan (bit atau hitungan), sudah selesai]
const ke = () => Math.floor(G.jam.hari / K.HARI_MUSIM), buka = () => G.jam.tahu && G.tanggal() >= HARI, F = () => FESTIVAL[G.musim()];
const catatan = () => { if (S.festival[0] !== ke()) S.festival = [ke(), 0, 0]; return S.festival; };
const beres = () => !!catatan()[2], bit = (n) => { let j = 0; for (; n; n >>= 1) j += n & 1; return j; };
const sudah = () => { const n = catatan()[1]; return G.musim() == 1 ? n : G.musim() == 2 ? 0 : bit(n); };
const berlangsung = (musim) => buka() && G.musim() == musim;
G.festivalKini = () => (buka() ? F() : null);
const tempat = (f) => G.AREA[f.di].nama;
// kalimat pagi hari
G.kabarFestival = function () {
  const f = F(), sisa = HARI - G.tanggal(); if (sisa > 2) return '';
  if (sisa > 0) return ` ${sisa == 1 ? 'Besok' : 'Dua hari lagi'} ${f.n} di ${tempat(f)}! ${f.siap}`;
  return beres() ? '' : ` ${G.tanggal() < K.HARI_MUSIM ? 'Hari ini' : 'Hari terakhir'} ${f.n}! Ayo ke ${tempat(f)}.`;
};
// untuk kotak misi: [judul, langkah]
G.ringkasFestival = function () {
  if (!buka() || beres()) return null; const f = F();
  return [f.n, G.kini && G.kini.id != f.di ? `Ayo ke ${tempat(f)}` : sudah() >= f.target ? 'Kembali ke meja festival' : `${f.x} ${sudah()}/${f.target}`];
};
G.kartuFestival = () => { const f = F(), s = HARI - G.tanggal(); return { i: 'fest' + G.musim(), n: f.n, x: s > 0 ? `${s} hari lagi di ${tempat(f)}` : beres() ? 'Sudah kamu ikuti' : `Sekarang di ${tempat(f)}!` }; };

// ===== MENYELESAIKAN FESTIVAL =====
function selesai(pembuka, koin = 150) {
  const f = F(), [t, id] = f.hadiah, kunci = t + '-' + id, baru = !S.kosmetik.includes(kunci), dapat = [['', '+60 exp']]; catatan()[2] = 1;
  if (baru) { S.kosmetik.push(kunci); dapat.push(['k-' + kunci, G.kosmetik(t, id).n]); } else koin += 100;
  S.koin = Math.min(999999, S.koin + koin); dapat.push(['koin', `+${koin}`]); G.catat('festival selesai'); G.ubah(); G.nyanyi(); G.lompat(); for (let i = 0; i < 4; i++) setTimeout(kembangApi, i * 350);
  G.bincang(f.w, [...pembuka, { x: f.pelajaran, hadiah: dapat }, ...(baru ? ['Hadiahnya ada di Lemari gaya. Pakai kapan saja, ya!'] : [])], [{ n: 'Hore!', f: G.tutup }]);
}
function kembangApi() {
  if (!G.kini) return; const c = WARNA[G.musim()][Math.floor(rnd(0, 4))], x = pl.position.x + rnd(-7, 7), y = rnd(5, 7.5), z = pl.position.z - rnd(5, 9), n = G.calm.matches ? 10 : 26;
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = rnd(-1, 1), r = rnd(2.4, 3.6); part(x, y, z, Math.cos(a) * r * Math.sqrt(1 - b * b), b * r, Math.sin(a) * r * .5, 1.3, c, 1.1, 1.6); }
}
const maju = (x) => { const f = F(), n = sudah(); G.catat('ikut festival'); G.ubah(); G.kedipMisi(); G.sapa(G.badan, n >= f.target ? 'Lengkap! Ayo kembali ke meja festival.' : `${x} Tinggal ${f.target - n} lagi.`); };

// ---- meja festival
function meja() {
  const f = F(), m = G.musim(); if (beres()) return G.bincang(f.w, ['Terima kasih sudah ikut! Nikmati festivalnya. Malam hari ada kembang api.']);
  if (m == 2) return G.bincang(f.w, f.ajak, [{ n: 'Pajang hasil panen', f: () => { G.tutup(); pajang(); } }, { n: 'Nanti dulu', f: G.tutup, sec: true }]);
  if (sudah() < f.target) return G.bincang(f.w, sudah() ? [`Sudah ${sudah()} dari ${f.target}. Pelan-pelan saja, kamu pasti bisa!`] : f.ajak, [{ n: 'Siap!', f: G.tutup }]);
  if (m == 3) return G.bincang(f.w, ['Lihat, desanya terang sekali!', 'Sekarang terbangkan lampion harapanmu. Apa yang kamu harapkan?'], ['Semua sehat', 'Panen melimpah', 'Banyak teman'].map((h) => ({ n: h, sec: true, f() { terbangkan(); selesai([`"${h}." Harapan yang indah. Semoga terwujud!`]); } })));
  selesai(m ? ['Wah, layang-layangmu tinggi sekali!'] : ['Semua bunganya kamu temukan! Desa jadi harum.']);
}

// ---- musim gugur: memajang tiga jenis hasil panen
let pilihan = [];
function pajang(pesan = 'Pilih 3 jenis hasil panen untuk dipajang.') {
  const ada = TANAMAN.map((a) => a.j).filter((j) => S.tas[j] > 0); pilihan = pilihan.filter((j) => ada.includes(j)); const nilai = pilihan.reduce((n, j) => n + BARANG[j].h, 0);
  G.buka('Panen Raya', ada.length ? pesan : 'Kamu belum punya hasil panen. Tanam benih, siram tiap hari, lalu kembali ke sini.', [
    [`Dipilih ${pilihan.length}/3`, pilihan.length == 3 ? [{ i: 'hadiah', n: 'Pajang di meja', x: 'Untuk dimakan bersama', f() { for (const j of pilihan) S.tas[j]--; panenG = [...pilihan]; pilihan = []; G.tutup(); const juara = nilai >= 250 ? 'Istimewa! Ini panen terbaik tahun ini.' : nilai >= 130 ? 'Bagus sekali! Kelihatan kamu rajin merawatnya.' : 'Segar dan enak! Terima kasih sudah berbagi.'; selesai([juara], 100 + nilai); } }] : []],
    ['Hasil panenmu', ada.map((j) => ({ i: j, n: `${BARANG[j].n} (${S.tas[j]})`, x: pilihan.includes(j) ? 'Dipilih' : `Nilai ${BARANG[j].h}`, pilih: pilihan.includes(j), f() { if (pilihan.includes(j)) pilihan = pilihan.filter((k) => k != j); else if (pilihan.length < 3) pilihan.push(j); tone(520, .1, 'triangle'); pajang(pilihan.length == 3 ? 'Sudah tiga jenis. Siap dipajang!' : undefined); } }))],
    ...(ada.length && ada.length < 3 ? [['Masih kurang', [{ i: 'fest2', n: `Baru ${ada.length} jenis`, x: 'Panen jenis lain dulu' }]]] : [])]);
}
let panenG = [];

// ---- musim dingin: lampion harapan naik ke langit
let harapan = null;
function terbangkan() { if (harapan) G.scene.remove(harapan), buang(harapan); harapan = mk(lampion(0, 0, 0, 1.3), LAMP, false); harapan.position.copy(pl.position).add(V(.6, 1.8, 0)); G.scene.add(harapan); }

// ===== DI DALAM AREA =====
const BUNGA = [[-23, -9], [-11.6, -12.6], [3.2, -19.6], [12.4, -12.8], [-24, 10], [-11.8, 15], [3.2, 19.4], [20.4, 3.4]], LAMPION = [[-21, -2.2], [-11, 2.2], [-2.2, -10.5], [2.2, -18], [2.2, 10.5], [-2.2, 18], [11.5, -2.2], [19, 2.2]];
const MEJA = { desa: [-3.6, 4.9], pantai: [9.5, -7] }, LAYANG = { x: 13.5, z: -4 };
const tiang = (x, z, c) => [p(cyl(.06, .08, 3.4, 7), '#8A5220', x, 1.7, z), p(sph(.12, 8, 6), c, x, 3.45, z, { m: 0 })];
// untaian bendera (atau lampion) dari satu tiang ke tiang lain, melengkung di tengah
const untai = ([x1, z1], [x2, z2], w, isi) => { const n = 8, q = []; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t, y = 3.3 - Math.sin(t * PI) * .6; q.push(...isi(x, y, z, w[i % w.length], Math.atan2(-(z2 - z1), x2 - x1))); } for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6, y = (t) => 3.42 - Math.sin(t * PI) * .6, L = Math.hypot(x2 - x1, z2 - z1) / 6; q.push(p(box(L * 1.02, .03, .03), '#8A5220', x1 + (x2 - x1) * (a + b) / 2, (y(a) + y(b)) / 2, z1 + (z2 - z1) * (a + b) / 2, { r: [0, Math.atan2(-(z2 - z1), x2 - x1), Math.atan2(y(b) - y(a), L)] })); } return q; };
const bendera = (x, y, z, c, r) => [p(cone(.22, .42, 3), c, x, y - .16, z, { r: [PI, r, 0], s: [1, 1, .2], m: 0 })];
function hiasan(musim, g, gerak) {
  const w = WARNA[musim], f = FESTIVAL[musim], [mx, mz] = MEJA[f.di], q = [], nyala = [], [ox, oz, s] = musim == 1 ? [13, -6, 5.4] : [0, 0, 6.6], sudut = [[ox - s, oz - s], [ox + s, oz - s], [ox + s, oz + s], [ox - s, oz + s]];
  sudut.forEach((a) => q.push(...tiang(...a, w[0]))); sudut.forEach((a, i) => { const b = sudut[(i + 1) % 4]; if (musim == 3) { nyala.push(...untai(a, b, w, (x, y, z) => lampion(x, y - .2, z, .8))); } else q.push(...untai(a, b, w, bendera)); });
  // meja festival bertaplak, dengan papan bergambar
  q.push(p(box(2.6, .1, 1.1), w[1], mx, .92, mz, { m: 0 }), p(box(2.5, .5, 1), w[0], mx, .66, mz, { m: 0 }), ...[-1, 1].map((i) => p(box(.12, .5, .8), '#8A5220', mx + i * 1.1, .25, mz)), ...geser(f.ikon(), mx - .7, 1, mz, .7));
  if (musim == 0) for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + .2; if (Math.abs(Math.cos(a)) < .3 || Math.abs(Math.sin(a)) < .3) continue; const x = Math.cos(a) * 5.4, z = Math.sin(a) * 5.4; q.push(p(cyl(.3, .22, .36, 10), '#B5654A', x, .18, z, { m: 0 }), p(sph(.3, 9, 6), '#4E9A3C', x, .46, z, { s: [1, .7, 1], m: 0 }), ...kelopak(x, .66, z, .8, w[i % 4])); }
  if (musim == 2) {
    for (const [x, z] of [[-5.2, -3.2], [5.2, -3.2], [5, 3.4]]) q.push(p(cyl(.55, .55, .9, 14), '#E8C25A', x, .5, z, { r: [0, 0, PI / 2], m: 0 }), ...geser(BARANG.labu.b(), x, .95, z, 1.6), ...geser(BARANG.jagung.b(), x + .8, 0, z + .5, 1.6));
    panenG.forEach((j, i) => q.push(...geser(BARANG[j].b(), mx - .1 + i * .55, .97, mz, 1.3)));
  }
  g.add(mk(q)); if (nyala.length) g.add(mk(nyala, LAMP, false));
  if (musim == 1) [['#E8415A', '#FFC94A', 6, 8, -13], ['#3FA8E0', '#FFFFFF', 17, 9.5, -14], ['#4CC27A', '#FFC94A', 21, 7, -11]].forEach(([a, b, x, y, z], i) => { const o = mk(layang(a, b)); o.scale.setScalar(1.3); g.add(o); gerak.push((t) => { o.position.set(x + Math.sin(t * .6 + i * 2) * 1.6, y + Math.sin(t * .9 + i) * .7, z); o.rotation.z = Math.sin(t * .8 + i) * .3; }); });
}
// area: 'desa' atau 'pantai'. Hiasannya dibangun saat festival dimulai dan dibongkar saat selesai.
G.pasangFestival = function (A, area) {
  let g = null, gerak = [], js = '', cek = 0, api = 0; const musimku = FESTIVAL.findIndex((f, i) => f.di == area && i == A.musim), f = FESTIVAL[musimku]; if (!f) return;
  const ada = () => berlangsung(musimku), [mx, mz] = MEJA[area], isi = [];
  const tb = A.blok(mx, mz, -1), kaki = (area == 'desa' ? [[-6.6, -6.6], [6.6, -6.6], [6.6, 6.6], [-6.6, 6.6]] : [[7.6, -11.4], [18.4, -11.4], [18.4, -.6], [7.6, -.6]]).map(([x, z]) => A.blok(x, z, -1));
  A.sentuh({ k: 'festival', nm: 'meja festival', p: V(mx, 1, mz + (area == 'desa' ? -.9 : .9)), r: 2.2, s: 1.5, a: () => (ada() ? 'Ikut' : ''), f: meja });
  // benda yang disentuh satu per satu: bunga tersembunyi, atau lampion di jalan
  const T = musimku == 0 ? BUNGA : musimku == 3 ? LAMPION : [];
  T.forEach(([x, z], i) => A.sentuh({ k: 'fest-' + i, nm: 'festival', p: V(x, musimku ? 1 : .4, z), r: 1.8, s: 1, a: () => (ada() && !beres() && !(catatan()[1] >> i & 1) ? (musimku ? 'Nyalakan' : 'Pungut') : ''), f() {
    catatan()[1] |= 1 << i; puff(V(x, 1.2, z), 14, WARNA[musimku][0]); G.lompat(); (G.bunyi('pungut', .45) || tone(musimku ? 660 : 520, .2, 'triangle', .16, 880)); maju(musimku ? 'Lampionnya menyala!' : 'Ketemu satu!');
  } }));
  // layang-layang: tunggu angin, lalu tarik
  let main = null; const L = musimku == 1 ? mk(layang('#E0302E', '#FFFFFF')) : null, tali = L && new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: '#FFFFFF' }));
  if (L) {
    L.visible = tali.visible = false; tali.frustumCulled = false; A.o.add(L, tali);
    A.sentuh({ k: 'layang', nm: 'bermain layang-layang', p: V(LAYANG.x, .5, LAYANG.z), r: 2.2, s: 1.4, a: () => (!ada() || beres() || sudah() >= f.target ? '' : main ? (main.angin ? 'Tarik' : 'Tunggu') : 'Terbangkan'), f() {
      if (!main) { main = { t: rnd(1.4, 3), angin: false, y: 2 }; G.badan.userData.ayun = 1; tone(500, .3, 'sine', .1, 800); return G.sapa(G.badan, 'Naik! Tunggu anginnya datang.'); }
      if (!main.angin) return G.sapaDi(pl, 'Sabar… tunggu anginnya.');
      main.angin = false; main.t = rnd(1.4, 3.4); catatan()[1] = Math.min(f.target, catatan()[1] + 1); G.badan.userData.ayun = 1; G.lompat(); tone(600, .25, 'triangle', .14, 1000); maju('Makin tinggi!');
    } });
  }
  const angin = mk([p(cone(.3, .5, 3), '#FFFFFF', 0, 0, 0, { m: 0 })]); angin.visible = false; A.o.add(angin);
  A.tik.push((d) => {
    cek -= d; if (cek < 0) {
      cek = .4; const k = ada() ? `${musimku}|${panenG}` : ''; if (k !== js) { js = k; if (g) { A.o.remove(g); buang(g); g = null; } gerak = []; isi.length = 0; if (k) { g = new THREE.Group(); hiasan(musimku, g, gerak); T.forEach(([x, z], i) => { const padam = mk(musimku ? [p(cyl(.05, .07, 1.7, 7), '#8A5220', x, .85, z), p(box(.5, .06, .06), '#8A5220', x + .2, 1.7, z), p(sph(.24, 10, 8), '#8E6A66', x + .4, 1.4, z, { s: [1, .85, 1], m: 0 })] : kelopak(0, 0, 0, 1.5, WARNA[0][i % 4])), terang = musimku ? mk([p(cyl(.05, .07, 1.7, 7), '#8A5220', x, .85, z), p(box(.5, .06, .06), '#8A5220', x + .2, 1.7, z)]) : null; if (!musimku) padam.position.set(x, .35, z); g.add(padam); if (terang) { terang.add(mk(lampion(x + .4, 1.4, z, 1.1), LAMP, false)); const h = new THREE.Mesh(new THREE.CircleGeometry(2.2, 20), G.halo); h.rotation.x = -PI / 2; h.position.set(x, .05, z); terang.add(h); g.add(terang); } isi.push([padam, terang]); }); A.o.add(g); } tb.r = k ? 1.2 : -1; kaki.forEach((c) => { c.r = k ? .25 : -1; }); }
    }
    if (!g) { if (main) main = null; if (L) L.visible = tali.visible = false; angin.visible = false; return; }
    gerak.forEach((h) => h(G.t)); const cat = catatan()[1], habis = beres();
    isi.forEach(([a, b], i) => { const y = habis || !!(cat >> i & 1); a.visible = !y; if (b) b.visible = y; else { a.rotation.y = G.t + i; a.position.y = .35 + (G.calm.matches ? 0 : Math.sin(G.t * 2 + i) * .08); } });
    if (musimku == 0 && !G.calm.matches && Math.random() < d * 5) part(pl.position.x + rnd(-10, 10), 7, pl.position.z + rnd(-10, 4), rnd(-.6, .6), -1.1, rnd(-.3, .3), 5, Math.random() < .5 ? '#FFC6D4' : '#FFFFFF', .9, 0);
    // kembang api setiap malam festival
    if (G.pukul() >= 19 && G.bermain) { api -= d; if (api < 0) { api = rnd(1.6, 3.2); kembangApi(); } }
    if (L) {
      if (main && (!G.bermain || beres() || Math.hypot(pl.position.x - LAYANG.x, pl.position.z - LAYANG.z) > 4)) main = null;
      L.visible = tali.visible = !!main; angin.visible = !!main && main.angin;
      if (main) {
        main.t -= d; const n = Math.min(f.target, cat); main.y += (2.6 + n * .85 - main.y) * Math.min(1, d * 2); L.position.set(pl.position.x + 2.2 + Math.sin(G.t) * .5, main.y + Math.sin(G.t * 1.7) * .15, pl.position.z - 2 - n * .4); L.rotation.z = Math.sin(G.t * 1.3) * .25;
        const P = tali.geometry.attributes.position; P.setXYZ(0, pl.position.x + .35, 1.1, pl.position.z); P.setXYZ(1, L.position.x, L.position.y, L.position.z); P.needsUpdate = true; angin.position.set(pl.position.x, 2.9 + Math.sin(G.t * 12) * .12, pl.position.z);
        if (n >= f.target) main.angin = false;
        else if (main.t <= 0) { if (main.angin) { main.angin = false; main.t = rnd(1.4, 3); G.sapaDi(pl, 'Anginnya lewat. Tunggu lagi, ya!'); } else { main.angin = true; main.t = 2.4; tone(300, .5, 'sine', .12, 700); G.sapaDi(pl, 'Ada angin! Tarik!'); for (let i = 0; i < 10; i++) part(pl.position.x - 5, rnd(1, 5), pl.position.z + rnd(-3, 1), 7, rnd(-.2, .4), 0, 1.2, '#FFFFFF', .8, 0); } }
      }
    }
  });
};
G.tikHarapan = (d) => { if (!harapan) return; harapan.position.y += d * 1.1; harapan.position.x += Math.sin(G.t) * d * .3; if (harapan.position.y > 16) { G.scene.remove(harapan); buang(harapan); harapan = null; } };
}
