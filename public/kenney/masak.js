'use strict';
// Resep dan memasak. Bahan dikumpulkan di pulau, resep ditemukan di bangunan, lalu dimasak di kompor dapur rumah.
// Bentuk bahan memakai buatan game lama (js/panen.js, js/ikan.js); masakannya dirakit di sini dari bentuk dasar.
// main.js memanggil MASAK.pasang(...) sekali, lalu tik() tiap bingkai.
{
const G = window.G, P = window.P, PI = Math.PI, { p, cyl, sph, box } = G;
const M = window.MASAK = { terbuka: false, pernahBuka: false, masak: null };

// ----- bahan: n nama, b bentuk, di: [daerah, kepingan yang boleh, jumlah] -----
const bulir = (w, n, r, y, u = .045) => Array.from({ length: n }, (_, i) => p(sph(u, 6, 5), w, Math.cos(i * 2.4 + 1) * r, y, Math.sin(i * 2.4 + 1) * r));
const BAHAN = M.BAHAN = {
  tomat: { n: 'Tomat', b: () => G.panen('tomat'), di: ['desa', 'rp', 6] },
  wortel: { n: 'Wortel', b: () => G.panen('wortel'), di: ['kota', 'r', 6] },
  kentang: { n: 'Kentang', b: () => G.panen('kentang'), di: ['kastel', 'r', 5] },
  kubis: { n: 'Kubis', b: () => G.panen('kubis'), di: ['med', 'rb', 5] },
  jamur: { n: 'Jamur', b: () => [p(cyl(.07, .09, .22, 8), '#FFF6E3', 0, .11, 0), p(sph(.2, 10, 6), '#E0483A', 0, .24, 0, { s: [1, .6, 1] }), ...bulir('#FFFFFF', 3, .11, .3, .04)], di: ['gunung', 'r', 7] },
  ikan: { n: 'Ikan', b: () => G.geser(G.ikan('mujair'), 0, .16, 0), di: ['danau', 'rs', 5] },
  telur: { n: 'Telur', b: () => [p(sph(.17), '#FFF1D6', 0, .2, 0, { s: [1, 1.25, 1] })], di: ['desa', 'rp', 5] },
};
// ----- masakan -----
const mangkuk = (isi, ...atas) => [p(cyl(.27, .16, .2, 16), '#E9D3AE', 0, .1, 0), p(cyl(.24, .24, .03, 16), isi, 0, .2, 0), ...atas.flat()];
const piring = (w = '#FFFFFF') => [p(cyl(.33, .26, .05, 18), w, 0, .025, 0)];
// resep: dari bahan apa, awal: sudah diketahui sejak mula, di: ruang tempat resepnya ditemukan
const RESEP = M.RESEP = [
  { id: 'sup', n: 'Sup sayur', dari: { wortel: 1, kentang: 1, kubis: 1 }, awal: true, b: () => mangkuk('#F2A82C', bulir('#6FBF4A', 3, .1, .22), bulir('#E8702F', 3, .14, .22)) },
  { id: 'salad', n: 'Salad tomat', dari: { tomat: 2, kubis: 1 }, awal: true, b: () => [...piring(), p(sph(.2, 10, 7), '#8CCB5E', 0, .1, 0, { s: [1.15, .5, 1.15] }), ...bulir('#E8452F', 4, .13, .17, .06), ...bulir('#B9DC78', 3, .06, .2, .05)] },
  { id: 'dadar', n: 'Telur dadar', dari: { telur: 2, tomat: 1 }, di: 'kafe', b: () => [...piring(), p(sph(.22, 12, 7), '#F7CF4A', 0, .07, 0, { s: [1.15, .3, .8] }), p(sph(.06, 6, 5), '#E8452F', .05, .13, .02), ...bulir('#5FAE4A', 3, .08, .13, .03)] },
  { id: 'ikanbakar', n: 'Ikan bakar', dari: { ikan: 1, tomat: 1 }, di: 'kedai', b: () => [...piring(), ...G.geser(G.ikan('bakar'), 0, .2, 0, .8), ...bulir('#E8452F', 2, .22, .08, .05)] },
  { id: 'supjamur', n: 'Sup jamur', dari: { jamur: 2, kentang: 1 }, di: 'pondok', b: () => mangkuk('#EADFC6', bulir('#B9824F', 4, .12, .22, .05), bulir('#E0483A', 2, .05, .23, .04)) },
  { id: 'raja', n: 'Hidangan raja', dari: { ikan: 1, jamur: 1, wortel: 1, telur: 1 }, di: 'aula', b: () => [...piring('#F3C64B'), p(cyl(.27, .27, .03, 18), '#FFFFFF', 0, .055, 0), ...G.geser(G.ikan('bakar'), 0, .22, -.04, .7), ...bulir('#F7CF4A', 2, .2, .1, .06), ...bulir('#E8702F', 3, .17, .09, .04), ...bulir('#E0483A', 2, .12, .1, .05)] },
];
const NAMA_RUANG = { kafe: 'Kafe', kedai: 'Kedai Pantai', pondok: 'Pondok Kayu', aula: 'Aula Kastel', rumah: 'Rumah Warga' };
// h: harga jual (koin), beli: harga beli, e: tenaga yang didapat saat dimakan
const HARGA = { tomat: [2, 6], wortel: [2, 6], kentang: [3, 7], kubis: [3, 7], jamur: [4, 9], ikan: [5, 10], telur: [4, 9] }; for (const j in HARGA) { BAHAN[j].h = HARGA[j][0]; BAHAN[j].beli = HARGA[j][1]; }
const NILAI = { sup: [15, 30], salad: [12, 25], dadar: [18, 35], ikanbakar: [22, 40], supjamur: [22, 40], raja: [60, 80] }; for (const r of RESEP) { r.h = NILAI[r.id][0]; r.e = NILAI[r.id][1]; }
const TAMBANG = M.TAMBANG = { tembaga: { n: 'Tembaga', h: 8 }, perak: { n: 'Perak', h: 14 }, emas: { n: 'Emas', h: 25 }, permata: { n: 'Permata', h: 40 } }; for (const j in TAMBANG) TAMBANG[j].b = () => G.kayuBatu(j);
const benda = {}; for (const j in BAHAN) benda[j] = BAHAN[j]; for (const j in TAMBANG) benda[j] = TAMBANG[j]; for (const r of RESEP) benda[r.id] = r;
const TENAGA = 100, LELAH = 4; // tenaga penuh, dan tenaga sekali memukul atau mencangkul

// ----- misi: satu per satu, berurutan. hit: hitungan yang dipantau sejak misi dimulai; antar: barang dibawa ke warga di ruang itu -----
const MISI = M.MISI = [
  { n: 'Isi tasmu', ket: 'Kumpulkan 3 bahan masakan di pulau.', hit: ['ambil', 3], hadiah: 5 },
  { n: 'Masakan pertama', ket: 'Masak 1 masakan di kompor Rumah Warga.', hit: ['masak', 1], hadiah: 10 },
  { n: 'Sup untuk pondok', ket: 'Bawakan 1 sup sayur ke warga di Pondok Kayu.', antar: ['pondok', 'sup', 1], hadiah: 15 },
  { n: 'Penambang cilik', ket: 'Pecahkan 3 batu atau gundukan di Tambang.', hit: ['pecah', 3], mutlak: 1, hadiah: 10 },
  { n: 'Belajar berdagang', ket: 'Jual 2 barang di Kafe atau Kedai Pantai.', hit: ['jual', 2], hadiah: 10 },
  { n: 'Isi tenaga', ket: 'Makan 1 masakan dari Tas.', hit: ['makan', 1], hadiah: 10 },
  { n: 'Pencari resep', ket: 'Temukan 2 resep di bangunan.', hit: ['resep', 2], mutlak: 1, hadiah: 15 },
  { n: 'Ikan untuk kastel', ket: 'Bawakan 1 ikan bakar ke warga di Aula Kastel.', antar: ['aula', 'ikanbakar', 1], hadiah: 30 },
  { n: 'Koki rajin', ket: 'Masak 5 masakan lagi.', hit: ['masak', 5], hadiah: 30 },
  { n: 'Jamuan raja', ket: 'Bawakan 1 hidangan raja ke warga di Aula Kastel.', antar: ['aula', 'raja', 1], hadiah: 80 },
];
// ----- pencapaian: tk tingkat 0..4, cek(S) -> [nilai, sasaran] -----
const TINGKAT = M.TINGKAT = [['Biasa', '#8D93A0'], ['Istimewa', '#3FA45B'], ['Langka', '#3B8FD0'], ['Epik', '#9B59D0'], ['Legendaris', '#E6A100']];
const h = (k, n) => (S) => [S.hit[k] || 0, n];
const CAPAI = M.CAPAI = [
  { id: 'ambil1', tk: 0, n: 'Langkah pertama', ket: 'Ambil bahan pertamamu', cek: h('ambil', 1) }, { id: 'masak1', tk: 0, n: 'Koki cilik', ket: 'Masak 1 masakan', cek: h('masak', 1) },
  { id: 'pecah1', tk: 0, n: 'Batu pertama', ket: 'Pecahkan 1 batu di Tambang', cek: h('pecah', 1) }, { id: 'koin10', tk: 0, n: 'Celengan', ket: 'Kumpulkan 10 koin', cek: h('koin', 10) },
  { id: 'jelajah3', tk: 0, n: 'Suka bertamu', ket: 'Masuki 3 bangunan berbeda', cek: (S) => [Object.keys(S.bangunan).length, 3] }, { id: 'makan1', tk: 0, n: 'Kenyang', ket: 'Makan 1 masakan', cek: h('makan', 1) },
  { id: 'ambil20', tk: 1, n: 'Tas penuh', ket: 'Ambil 20 bahan', cek: h('ambil', 20) }, { id: 'resep2', tk: 1, n: 'Pembaca resep', ket: 'Temukan 2 resep', cek: h('resep', 2) },
  { id: 'jual5', tk: 1, n: 'Pedagang', ket: 'Jual 5 barang', cek: h('jual', 5) }, { id: 'misi3', tk: 1, n: 'Penolong', ket: 'Selesaikan 3 misi', cek: (S) => [S.misi, 3] },
  { id: 'jelajah7', tk: 1, n: 'Penjelajah', ket: 'Masuki semua 7 bangunan', cek: (S) => [Object.keys(S.bangunan).length, 7] },
  { id: 'masak10', tk: 2, n: 'Koki rajin', ket: 'Masak 10 masakan', cek: h('masak', 10) }, { id: 'pecah20', tk: 2, n: 'Penambang ulung', ket: 'Pecahkan 20 batu', cek: h('pecah', 20) },
  { id: 'resep4', tk: 2, n: 'Buku resep lengkap', ket: 'Temukan semua 4 resep', cek: h('resep', 4) }, { id: 'koin100', tk: 2, n: 'Saudagar', ket: 'Kumpulkan 100 koin', cek: h('koin', 100) },
  { id: 'semuamasak', tk: 3, n: 'Koki hebat', ket: 'Masak keenam masakan', cek: (S) => [RESEP.filter((r) => S.masakan[r.id]).length, RESEP.length] }, { id: 'permata3', tk: 3, n: 'Pemburu permata', ket: 'Dapatkan 3 permata', cek: h('permata', 3) },
  { id: 'misisemua', tk: 3, n: 'Pahlawan pulau', ket: 'Selesaikan semua misi', cek: (S) => [S.misi, MISI.length] },
  { id: 'raja5', tk: 4, n: 'Koki legendaris', ket: 'Masak 5 hidangan raja', cek: (S) => [S.masakan.raja || 0, 5] }, { id: 'koin500', tk: 4, n: 'Raja dagang', ket: 'Kumpulkan 500 koin', cek: h('koin', 500) },
  { id: 'semua', tk: 4, n: 'Legenda pulau', ket: 'Raih semua pencapaian lain', cek: (S) => [CAPAI.filter((c) => c.id !== 'semua' && S.capai[c.id]).length, CAPAI.length - 1] },
];

// ----- simpanan: isi tas, masakan yang sudah dibuat, resep yang sudah diketahui -----
const KUNCI = 'kenney-dapur', S = M.S = { tas: {}, masakan: {}, resep: {}, hit: {}, capai: {}, bangunan: {}, awal: {}, koin: 0, tenaga: TENAGA, misi: 0 };
try {
  const x = JSON.parse(localStorage.getItem(KUNCI) || '{}'), angka = (v, m) => Math.max(0, Math.min(m, v | 0));
  for (const k of ['tas', 'masakan', 'resep']) if (x[k] && typeof x[k] === 'object') for (const j in x[k]) if (benda[j]) S[k][j] = angka(x[k][j], 999);
  for (const k of ['hit', 'awal', 'capai', 'bangunan']) if (x[k] && typeof x[k] === 'object') for (const j in x[k]) if (/^[a-z0-9]{1,16}$/.test(j)) S[k][j] = angka(x[k][j], 99999);
  S.koin = angka(x.koin, 99999); S.misi = angka(x.misi, MISI.length); if (x.tenaga != null) S.tenaga = angka(x.tenaga, TENAGA);
} catch (e) { /* mulai kosong */ }
for (const r of RESEP) if (r.awal) S.resep[r.id] = 1;
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (e) { /* biarkan */ } };
const punya = (j) => S.tas[j] || 0, cukup = (r) => Object.entries(r.dari).every(([j, n]) => punya(j) >= n);

// ----- bentuk 3D: satu geometri per jenis, dipakai bersama -----
const induk = {}, SK = 2 / G.SKALA;
M.model = (j) => { const m = (induk[j] || (induk[j] = G.mk(benda[j].b()))).clone(); m.scale.setScalar(SK); m.castShadow = false; return m; };

// ----- letak bahan di pulau: kepingan kosong di daerahnya; kalau daerah itu penuh, di padang mana saja -----
M.sebar = () => {
  let benih = Math.imul(P.BENIH + 77, 2246822519) >>> 0; const acak = () => { benih = (benih + 0x6D2B79F5) >>> 0; let t = benih; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const o = [], terpakai = new Set(), kosong = (x, z, boleh) => { const i = z * P.L + x; return boleh.includes(P.tanah[i]) && !P.padat[i] && !P.jembatan[i] && !P.tinggi[i] && !terpakai.has(i) && !P.PINTU.some((d) => Math.abs(d.dx - x) < 2 && Math.abs(d.dz - z) < 2) && !P.KOIN.some((k) => k[0] === x && k[1] === z); };
  for (const j in BAHAN) {
    const [id, boleh, n] = BAHAN[j].di, d = P.DAERAH.find((a) => a.id === id), c = [];
    if (d) for (let z = Math.max(1, d.k[1] - 2); z <= Math.min(P.T - 2, d.k[3] + 2); z++) for (let x = Math.max(1, d.k[0] - 2); x <= Math.min(P.L - 2, d.k[2] + 2); x++) if (kosong(x, z, boleh)) c.push([x, z]);
    for (let i = c.length - 1; i > 0; i--) { const k = acak() * (i + 1) | 0; [c[i], c[k]] = [c[k], c[i]]; }
    for (let t = 0; c.length < n && t < 4000; t++) { const x = 2 + (acak() * (P.L - 4) | 0), z = 2 + (acak() * (P.T - 4) | 0); if (kosong(x, z, 'r') && !c.some((q) => q[0] === x && q[1] === z)) c.push([x, z]); }
    for (const [x, z] of c.slice(0, n)) { terpakai.add(z * P.L + x); o.push({ j, x, z }); }
  }
  return o;
};

// ===== dipasang oleh main.js =====
// c: { Sc, scene, R, aku, nada, tas, buku, kabar, hud, ikonLatar, ruang(), pusatCahaya() }
M.pasang = (c) => {
  const { Sc, aku, nada } = c, el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi != null) e.textContent = isi; return e; };
  // Panel dibuka saat jari menyentuh tombol kuning; sentuhan yang sama tidak boleh ikut menekan tombol panel yang muncul di bawah jari.
  let bukaT = 0; const tombol = (k, isi, f) => { const b = el('button', k, isi); b.type = 'button'; b.addEventListener('click', () => { if (performance.now() - bukaT > 450) f(); }); return b; };
  // --- kabar singkat di atas layar; kalau beberapa datang bersamaan, ditampilkan bergantian
  const antre = []; let kabarT = 0;
  const tampil = () => { if (!antre.length) { c.kabar.style.opacity = 0; kabarT = 0; return; } c.kabar.textContent = antre.shift(); c.kabar.style.opacity = 1; kabarT = setTimeout(tampil, antre.length ? 1900 : 3200); };
  const kabar = (x, segera) => { if (segera) { antre.length = 0; clearTimeout(kabarT); kabarT = 0; } antre.push(x); if (!kabarT) tampil(); };
  const riang = () => { nada(523, .1, 'triangle', .12); setTimeout(() => nada(659, .1, 'triangle', .12), 110); setTimeout(() => nada(784, .16, 'triangle', .12), 220); };

  // --- gambar kecil tiap benda, difoto sekali dari bentuk 3D-nya
  const ikon = {};
  const fotoIkon = () => {
    const { R, scene } = c, px = 96, kam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 50), cv = document.createElement('canvas'), k2 = cv.getContext('2d'); cv.width = cv.height = px;
    const lama = scene.children.map((o) => o.visible), latar = scene.background, kabut = scene.fog, pr = R.getPixelRatio(), uk = new THREE.Vector2(); R.getSize(uk);
    scene.children.forEach((o) => { if (!o.isLight) o.visible = false; }); scene.background = new THREE.Color(c.ikonLatar); scene.fog = null;
    const pusat = c.pusatCahaya(), kotak = new THREE.Box3(), v = new THREE.Vector3();
    for (const j in benda) {
      const m = M.model(j); m.scale.setScalar(1); m.position.copy(pusat); scene.add(m); m.updateMatrixWorld(true); kotak.setFromObject(m); kotak.getCenter(v); const r = kotak.getSize(new THREE.Vector3()).length() * .4;
      kam.left = kam.bottom = -r; kam.right = kam.top = r; kam.updateProjectionMatrix(); kam.position.set(v.x + 2, v.y + 4.2, v.z + 6); kam.lookAt(v);
      R.setViewport(0, 0, px / pr, px / pr); R.setScissor(0, 0, px / pr, px / pr); R.setScissorTest(true); R.render(scene, kam);
      k2.clearRect(0, 0, px, px); k2.drawImage(R.domElement, 0, R.domElement.height - px, px, px, 0, 0, px, px); ikon[j] = cv.toDataURL('image/png'); scene.remove(m);
    }
    R.setScissorTest(false); R.setViewport(0, 0, uk.x, uk.y); scene.children.forEach((o, i) => { o.visible = lama[i]; }); scene.background = latar; scene.fog = kabut;
  };
  const gambar = (j, k = 'ik') => { const i = el('img', k); i.src = ikon[j]; i.alt = benda[j].n; return i; };

  // --- papan atas: tenaga, koin, dan misi yang sedang berjalan
  const elTenaga = c.hud.querySelector('.tenaga i'), elKoin = c.hud.querySelector('.koin b'), elMisi = c.hud.querySelector('.misi');
  const misiKini = () => MISI[S.misi], nilaiMisi = (m) => (m.antar ? [Math.min(punya(m.antar[1]), m.antar[2]), m.antar[2]] : [Math.min(m.hit[1], (S.hit[m.hit[0]] || 0) - (m.mutlak ? 0 : S.awal[m.hit[0]] || 0)), m.hit[1]]);
  const hud = () => { elTenaga.style.width = S.tenaga / TENAGA * 100 + '%'; elTenaga.style.background = S.tenaga < 20 ? '#E0483A' : '#4FB86A'; elKoin.textContent = S.koin; const m = misiKini(); elMisi.textContent = m ? 'Misi: ' + m.ket + '  (' + nilaiMisi(m).join('/') + ')' : 'Semua misi selesai. Hebat!'; };

  // --- hitungan, misi, dan pencapaian
  const selesaiMisi = () => { const m = misiKini(); S.misi++; S.awal = { ...S.hit }; S.koin += m.hadiah; S.hit.koin = (S.hit.koin || 0) + m.hadiah; riang(); kabar('Misi selesai: ' + m.n + '!  +' + m.hadiah + ' koin'); };
  const periksa = () => {
    for (let i = 0; i < 4; i++) { const m = misiKini(); if (!m || m.antar) break; const [a, b] = nilaiMisi(m); if (a < b) break; selesaiMisi(); }
    for (let ulang = 0; ulang < 2; ulang++) for (const p2 of CAPAI) if (!S.capai[p2.id]) { const [a, b] = p2.cek(S); if (a >= b) { S.capai[p2.id] = 1; riang(); kabar('Pencapaian ' + TINGKAT[p2.tk][0] + ': ' + p2.n + '!'); } }
    simpan(); hud(); if (M.terbuka) isi();
  };
  const catat = M.catat = (k, n = 1) => { S.hit[k] = (S.hit[k] || 0) + n; periksa(); };
  M.koin = (n) => { S.koin += n; catat('koin', n); };
  M.bangunan = (jenis) => { if (!S.bangunan[jenis]) { S.bangunan[jenis] = 1; periksa(); } };
  const dapat = (j, n = 1) => { S.tas[j] = punya(j) + n; };
  // hasil tambang yang dipungut masuk tas; batu yang pecah dihitung untuk misi
  M.tambang = (j) => { dapat(j); if (j === 'permata') S.hit.permata = (S.hit.permata || 0) + 1; periksa(); };
  // tenaga: memukul dan mencangkul melelahkan; makan masakan memulihkannya
  M.pakaiTenaga = () => { if (S.tenaga < LELAH) { kabar('Kamu lelah. Makan masakan dari Tas supaya bertenaga lagi.', true); nada(180, .18, 'square', .1, 120); return false; } S.tenaga -= LELAH; hud(); simpan(); return true; };
  const makan = (id) => { const r = benda[id]; if (!punya(id)) return; if (S.tenaga >= TENAGA) return kabar('Tenagamu masih penuh. Simpan dulu masakannya.', true); S.tas[id]--; S.tenaga = Math.min(TENAGA, S.tenaga + r.e); nada(440, .1, 'sine', .12, 660); kabar('Nyam! Tenaga bertambah ' + r.e + '.', true); catat('makan'); };
  const jual = (j) => { if (!punya(j)) return; S.tas[j]--; nada(880, .07, 'triangle', .1, 1320); S.hit.jual = (S.hit.jual || 0) + 1; M.koin(benda[j].h); };
  const beli = (j) => { const hb = BAHAN[j].beli; if (S.koin < hb) return kabar('Koinmu belum cukup.', true); S.koin -= hb; dapat(j); nada(660, .07, 'triangle', .1, 520); periksa(); };

  // --- panel: Tas dan Resep, Misi, Pencapaian, dan Pasar (hanya saat berbicara dengan penjual)
  const panel = c.buku, elTab = panel.querySelector('.tab'), ket = panel.querySelector('.ket'), badan = panel.querySelector('.badan');
  let mode = 'tas', tab = 'tas', tkPilih = 0, pasarBeli = false;
  const keping = (j, angka, k = '') => { const e = el('span', 'keping ' + k); e.append(gambar(j), el('b', null, angka)); e.title = benda[j].n; return e; };
  const isiTas = () => {
    ket.textContent = M.masak ? 'Masakanmu masih di atas kompor. Aduk dulu sampai matang.' : mode === 'kompor' ? 'Pilih masakan yang bahannya sudah lengkap.' : 'Kumpulkan bahannya, lalu masak di kompor dapur rumah.';
    const t = el('div', 'tas'); for (const j in BAHAN) t.append(keping(j, punya(j), punya(j) ? '' : 'nol')); for (const j in TAMBANG) if (punya(j)) t.append(keping(j, punya(j))); badan.append(t);
    const g = el('div', 'resep');
    for (const r of RESEP) {
      const k = el('div', 'kartu');
      if (!S.resep[r.id]) { k.classList.add('rahasia'); k.append(el('span', 'tanya', '?'), el('div', 'isi', 'Resep belum ditemukan. Cari di ' + NAMA_RUANG[r.di] + '.')); g.append(k); continue; }
      const t2 = el('div', 'isi'), b = el('div', 'bahan'); t2.append(el('b', null, r.n + (punya(r.id) ? '  ·  punya ' + punya(r.id) : '')));
      for (const [j, n] of Object.entries(r.dari)) { const s2 = el('span', punya(j) >= n ? 'ada' : 'kurang'); s2.append(gambar(j, 'ik kecil'), el('i', null, Math.min(punya(j), n) + '/' + n)); s2.title = BAHAN[j].n; b.append(s2); }
      t2.append(b); k.append(gambar(r.id), t2);
      if (mode === 'kompor' && !M.masak) { const bt = tombol('aksi', 'Masak', () => M.mulai(r.id)); bt.disabled = !cukup(r); bt.dataset.resep = r.id; k.append(bt); }
      else if (punya(r.id)) { const bt = tombol('aksi', 'Makan', () => makan(r.id)); bt.dataset.makan = r.id; k.append(bt); }
      g.append(k);
    }
    badan.append(g);
  };
  const isiMisi = () => {
    ket.textContent = 'Selesai ' + S.misi + ' dari ' + MISI.length + ' misi.';
    const m = misiKini(), k = el('div', 'misiBesar');
    if (!m) k.append(el('b', null, 'Semua misi selesai. Hebat!'), el('p', null, 'Kamu sudah menolong semua warga pulau.'));
    else { const [a, b] = nilaiMisi(m), bt = el('div', 'batang'), i = el('i'); i.style.width = a / b * 100 + '%'; bt.append(i); k.append(el('b', null, m.n), el('p', null, m.ket), bt, el('span', 'hadiah', a + ' dari ' + b + '   ·   Hadiah: ' + m.hadiah + ' koin')); }
    badan.append(k);
    const l = el('div', 'daftarMisi'); MISI.forEach((x, n) => { const e = el('span', n < S.misi ? 'beres' : n === S.misi ? 'kini' : '', (n < S.misi ? '✓ ' : '') + (n <= S.misi ? x.n : '???')); l.append(e); }); badan.append(l);
  };
  const isiCapai = () => {
    ket.textContent = 'Diraih ' + Object.keys(S.capai).length + ' dari ' + CAPAI.length + '.';
    const t = el('div', 'tingkat'); TINGKAT.forEach(([n, w], i) => { const semua = CAPAI.filter((x) => x.tk === i), bt = tombol(i === tkPilih ? 'pilih' : '', n + ' ' + semua.filter((x) => S.capai[x.id]).length + '/' + semua.length, () => { tkPilih = i; isi(); }); bt.style.borderColor = w; if (i === tkPilih) bt.style.background = w; bt.dataset.tk = i; t.append(bt); }); badan.append(t);
    const g = el('div', 'resep');
    for (const x of CAPAI.filter((y) => y.tk === tkPilih)) { const [a, b] = x.cek(S), dapatnya = S.capai[x.id], k = el('div', 'kartu capai' + (dapatnya ? ' raih' : '')), t2 = el('div', 'isi'), md = el('span', 'medali', dapatnya ? '★' : '☆'); md.style.background = dapatnya ? TINGKAT[x.tk][1] : '#e6d5b0'; k.style.borderColor = TINGKAT[x.tk][1]; t2.append(el('b', null, x.n), el('span', 'ketkecil', x.ket + (dapatnya ? '' : '  (' + Math.min(a, b) + '/' + b + ')'))); k.append(md, t2); g.append(k); }
    badan.append(g);
  };
  const isiPasar = () => {
    ket.textContent = pasarBeli ? 'Sentuh bahan untuk membelinya.' : 'Sentuh barang untuk menjual satu.';
    const t = el('div', 'tingkat'); const bj = tombol(pasarBeli ? '' : 'pilih', 'Jual', () => { pasarBeli = false; isi(); }), bb = tombol(pasarBeli ? 'pilih' : '', 'Beli', () => { pasarBeli = true; isi(); }); bj.dataset.sub = 'jual'; bb.dataset.sub = 'beli'; t.append(bj, bb, el('span', 'koinku', 'Koinmu: ' + S.koin)); badan.append(t);
    const g = el('div', 'lapak');
    if (pasarBeli) for (const j in BAHAN) { const bt = tombol('barang', null, () => beli(j)); bt.append(gambar(j), el('b', null, BAHAN[j].n), el('i', null, BAHAN[j].beli + ' koin')); bt.disabled = S.koin < BAHAN[j].beli; bt.dataset.beli = j; g.append(bt); }
    else { const ada = Object.keys(benda).filter(punya); if (!ada.length) g.append(el('p', 'kosong', 'Tasmu kosong. Kumpulkan bahan, hasil tambang, atau masakan untuk dijual.')); for (const j of ada) { const bt = tombol('barang', null, () => jual(j)); bt.append(gambar(j), el('b', null, benda[j].n + ' ×' + punya(j)), el('i', null, '+' + benda[j].h + ' koin')); bt.dataset.jual = j; g.append(bt); } }
    badan.append(g);
  };
  const TAB = { tas: ['Tas dan Resep', isiTas], misi: ['Misi', isiMisi], capai: ['Pencapaian', isiCapai], pasar: ['Pasar', isiPasar] };
  const isi = () => { elTab.textContent = ''; for (const k in TAB) if (k !== 'pasar' || mode === 'pasar') { const b = tombol(k === tab ? 'pilih' : '', TAB[k][0], () => { tab = k; isi(); }); b.dataset.tab = k; elTab.append(b); } badan.textContent = ''; TAB[tab][1](); };
  M.buka = (m) => { if (!ikon.sup) fotoIkon(); mode = m || 'tas'; tab = mode === 'pasar' ? 'pasar' : 'tas'; pasarBeli = false; if (mode === 'kompor') M.pernahBuka = true; M.terbuka = true; bukaT = performance.now(); isi(); panel.hidden = false; nada(520, .07, 'triangle', .1, 700); };
  M.tutup = () => { M.terbuka = false; panel.hidden = true; };
  panel.querySelector('.tutup').addEventListener('click', () => { if (performance.now() - bukaT > 450) M.tutup(); }); panel.addEventListener('pointerdown', (e) => { if (e.target === panel) M.tutup(); });
  c.tas.addEventListener('click', () => { M.buka('tas'); bukaT = 0; }); elMisi.addEventListener('click', () => { M.buka('tas'); bukaT = 0; tab = 'misi'; isi(); });

  // --- bahan di pulau: berputar pelan, diambil saat didekati, tumbuh lagi setelah beberapa lama
  const ladang = M.ladang = M.sebar().map((b) => { const g = M.model(b.j); g.scale.setScalar(SK * 1.1); g.position.set(b.x, .22, b.z); g.visible = false; Sc.add(g); return { ...b, g, mati: 0 }; });

  // --- kompor: panci muncul saat memasak, diaduk 3 kali, lalu masakannya melompat ke samping tokoh
  const ADUK = 3, uap = [], panci = G.mk([p(cyl(.2, .17, .2, 14), '#6E7681', 0, .1, 0, { m: G.BAHAN.logam }), p(cyl(.17, .17, .02, 14), '#F2A82C', 0, .19, 0), p(box(.5, .03, .05), '#3b3024', 0, .16, 0)]); panci.scale.setScalar(SK); panci.castShadow = false; panci.visible = false; Sc.add(panci);
  { const g = new THREE.SphereGeometry(.05, 6, 5), m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }); for (let i = 0; i < 8; i++) { const u = new THREE.Mesh(g, m); u.visible = false; u.t = 9; Sc.add(u); uap.push(u); } }
  const kepul = (x, y, z, n) => { for (const u of uap) if (n > 0 && u.t > 1) { u.position.set(x + (Math.random() - .5) * .16, y, z + (Math.random() - .5) * .1); u.t = Math.random() * .2; u.visible = true; n--; } };
  let jadi = null; // masakan yang sedang melompat atau menunggu dipungut
  const sasaran = new Map(), sasar = (kunci, buat) => { let s = sasaran.get(kunci); if (!s) sasaran.set(kunci, s = buat()); return s; };
  M.mulai = (id) => {
    const r = RESEP.find((a) => a.id === id), ruang = c.ruang(); if (!r || !cukup(r) || M.masak || !ruang || !ruang.kompor) return;
    for (const [j, n] of Object.entries(r.dari)) S.tas[j] = punya(j) - n; simpan();
    const k = ruang.kompor; M.masak = { r, n: 0, ruang }; panci.position.set(k[0], k[4], k[1]); panci.visible = true; M.tutup(); nada(330, .12, 'triangle', .12, 520); kepul(k[0], k[4] + .3, k[1], 2);
    kabar('Aduk ' + r.n.toLowerCase() + ' ' + ADUK + ' kali dengan tombol kuning.', true);
  };
  const aduk = (ruang) => {
    const m = M.masak; if (!m) return null; const k = ruang.kompor; m.n++; kepul(k[0], k[4] + .3, k[1], 3); panci.goyang = .3;
    if (m.n < ADUK) return 'kena';
    panci.visible = false; M.masak = null; const g = M.model(m.r.id); ruang.g.add(g);
    jadi = { g, r: m.r, ruang, lompat: 0, dari: [k[0], k[4], k[1]], ke: [.6, -.6, 0].map((u) => [k[0] + u, k[1] + k[3] + .55]).find((q) => ruang.bolehDi(q[0], q[1], .2)) || [k[0], k[1] + k[3] + .55], tunda: 0 }; return 'pecah'; // mendarat di samping tokoh supaya terlihat
  };
  // Sasaran kerja di ruang biasa (tambang punya sendiri): kompor, warga yang menunggu kiriman misi, dan penjual di Kafe dan Kedai Pantai
  const diKompor = (ruang) => sasar(ruang.jenis + ':kompor', () => { const [x, z] = ruang.kompor; return { masak: { x, z, label: 'Masak', buka: () => M.buka('kompor') }, aduk: { x, z, label: 'Aduk', alat: 'sendok', pukul: () => aduk(ruang) } }; });
  const kompor = (ruang) => { const s = diKompor(ruang); return M.masak ? (M.masak.ruang === ruang ? s.aduk : null) : s.masak; };
  const beri = (ruang) => { const m = misiKini(), [, id, n] = m.antar; if (punya(id) < n) return; S.tas[id] -= n; kabar('Terima kasih! ' + benda[id].n + '-nya enak sekali.', true); selesaiMisi(); periksa(); };
  const warga = (ruang, x, z) => {
    const m = misiKini(), antar = m && m.antar && m.antar[0] === ruang.jenis && punya(m.antar[1]) >= m.antar[2], toko = ruang.jenis === 'kafe' || ruang.jenis === 'kedai'; if (!antar && !toko) return null;
    let d = 1.05, w = -1; ruang.warga.forEach((o, i) => { const q = Math.hypot(o[1] - x, o[2] - z); if (q < d) { d = q; w = i; } }); if (w < 0) return null; const o = ruang.warga[w];
    return antar ? sasar(ruang.jenis + w + 'beri', () => ({ x: o[1], z: o[2], label: 'Beri', buka: () => beri(ruang) })) : sasar(ruang.jenis + w + 'toko', () => ({ x: o[1], z: o[2], label: 'Jual beli', buka: () => M.buka('pasar') }));
  };
  M.aksi = (ruang, x, z) => { const k = ruang.kompor; if (k && !jadi && Math.hypot(x - k[0], z - (k[1] + k[3] + .4)) < .9) return kompor(ruang); return warga(ruang, x, z); };
  M.sasaranDi = (ruang, x, z) => { const k = ruang.kompor; if (!k || jadi || Math.abs(x - k[0]) > .5 || z < k[1] - 1.3 || z > k[1] + k[3] + .2) return null; return kompor(ruang); };

  // --- gulungan resep di dalam bangunan
  const gulung = new Map();
  const gulungan = (ruang) => {
    const r = RESEP.find((a) => a.di === ruang.jenis && !S.resep[a.id]); if (!r) return null; let g = gulung.get(ruang); if (g) return g;
    const m = G.mk([p(cyl(.09, .09, .42, 10), '#FFF3D6', 0, .2, 0, { r: [0, 0, PI / 2] }), p(cyl(.1, .1, .08, 10), '#D9503F', 0, .2, 0, { r: [0, 0, PI / 2] }), p(sph(.05, 6, 5), '#F3C64B', 0, .31, 0)]); m.scale.setScalar(SK * 1.25); m.castShadow = false;
    let letak = null; const [tx, tz] = ruang.tengah; cari: for (const rr of [.9, 1.4, .5, 1.9, 0]) for (let a = 0; a < 8; a++) { const x = tx + Math.cos(a * .785 + .4) * rr, z = tz + Math.sin(a * .785 + .4) * rr * .7; if (ruang.bolehDi(x, z, .3) && Math.hypot(x - ruang.masuk[0], z - ruang.masuk[1]) > 1.2 && !ruang.warga.some((w) => Math.hypot(x - w[1], z - w[2]) < .8)) { letak = [x, z]; break cari; } }
    if (!letak) return null; m.position.set(letak[0], .3, letak[1]); ruang.g.add(m); g = { m, r, x: letak[0], z: letak[1] }; gulung.set(ruang, g); return g;
  };

  M.tik = (dt, t, dalam, ruang) => {
    const x = aku.position.x, z = aku.position.z;
    for (const u of uap) if (u.visible) { u.t += dt; u.position.y += dt * .55; u.scale.setScalar(1 + u.t * 1.6); if (u.t > 1) u.visible = false; }
    if (panci.goyang > 0) { panci.goyang -= dt; panci.rotation.z = Math.sin(panci.goyang * 40) * .12 * Math.max(0, panci.goyang / .3); }
    if (!dalam) {
      for (const b of ladang) {
        if (b.mati > 0) { b.mati -= dt; continue; }
        const dx = b.x - x, dz = b.z - z; b.g.visible = Math.abs(dx) < 24 && dz < 9 && dz > -30; if (!b.g.visible) continue;
        b.g.rotation.y = t * 1.2 + b.x; b.g.position.y = .22 + Math.sin(t * 2.4 + b.x) * .05;
        if (dx * dx + dz * dz < .4) { b.g.visible = false; b.mati = 75; dapat(b.j); nada(660, .08, 'triangle', .12, 990); kabar('+1 ' + BAHAN[b.j].n + '  (punya ' + punya(b.j) + ')', true); catat('ambil'); }
      }
      return;
    }
    if (M.masak && M.masak.ruang === ruang && Math.random() < dt * 2.5) { const k = ruang.kompor; kepul(k[0], k[4] + .3, k[1], 1); }
    const g = gulungan(ruang);
    if (g) { g.m.rotation.y = t * 1.5; g.m.position.y = .3 + Math.sin(t * 2.6) * .06; if (Math.hypot(g.x - x, g.z - z) < .6) { ruang.g.remove(g.m); gulung.delete(ruang); S.resep[g.r.id] = 1; riang(); kabar('Resep baru: ' + g.r.n + '! Lihat di Tas.', true); catat('resep'); } }
    if (jadi && jadi.ruang === ruang) {
      const j = jadi, m = j.g;
      if (j.lompat != null) { j.lompat += dt / .5; const u = Math.min(1, j.lompat); m.position.set(j.dari[0] + (j.ke[0] - j.dari[0]) * u, j.dari[1] + (.25 - j.dari[1]) * u + Math.sin(u * PI) * .5, j.dari[2] + (j.ke[1] - j.dari[2]) * u); if (u >= 1) { j.lompat = null; j.tunda = .7; } return; }
      m.rotation.y += dt * 1.6; m.position.y = .25 + Math.sin(t * 2.6) * .05; if (j.tunda > 0) { j.tunda -= dt; return; }
      if (Math.hypot(j.ke[0] - x, j.ke[1] - z) < 1.1) { ruang.g.remove(m); jadi = null; S.masakan[j.r.id] = (S.masakan[j.r.id] || 0) + 1; dapat(j.r.id); nada(784, .1, 'triangle', .12); setTimeout(() => nada(1047, .18, 'triangle', .12), 120); kabar(j.r.n + ' matang dan masuk tas!', true); catat('masak'); }
    }
  };
  M.jadi = () => jadi; M.kabar = kabar; M.makan = makan; M.jual = jual; M.beli = beli; hud(); periksa();
};
}
