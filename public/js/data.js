'use strict';
// Data permainan (tanaman, ternak, harga) dan simpanan pemain.
{
const { K, bul, num, larik, baca, tulisL, JB, tone } = G;

// ===== TANAMAN, TERNAK, HARGA: ubah di sini =====
// j: barang hasil, m: musim tanam (0 semi, 1 panas, 2 gugur, 3 dingin), d: hari sampai panen,
// u: hari sampai berbuah lagi (0 = sekali panen), b: harga benih. Harga jual ada di BARANG (model.js).
const TANAMAN = [
  { j: 'lobak', m: 0, d: 2, u: 0, b: 10 }, { j: 'kentang', m: 0, d: 3, u: 0, b: 20 }, { j: 'stroberi', m: 0, d: 4, u: 2, b: 45 },
  { j: 'tomat', m: 1, d: 3, u: 2, b: 40 }, { j: 'jagung', m: 1, d: 4, u: 2, b: 60 }, { j: 'semangka', m: 1, d: 5, u: 0, b: 50 },
  { j: 'wortel', m: 2, d: 2, u: 0, b: 15 }, { j: 'ubi', m: 2, d: 3, u: 0, b: 25 }, { j: 'labu', m: 2, d: 5, u: 0, b: 50 },
  { j: 'kubis', m: 3, d: 3, u: 0, b: 20 },
];
const petok = () => G.bunyi('ayam', .4) || [0, 90, 180].forEach((d, i) => setTimeout(() => tone(700 + i * 120, .07, 'square', .05, 900), d));
// n: nama, b: harga beli, j: hasil harian, m: model, u: bunyi
const TERNAK = [
  { n: 'Ayam', b: 120, j: 'telur', m: G.ayam, u: petok },
  { n: 'Domba', b: 300, j: 'wol', m: G.domba, u: () => (G.bunyi('domba', .4) || tone(360, .45, 'sawtooth', .06, 300)) },
  { n: 'Sapi', b: 450, j: 'susu', m: G.sapi, u: () => (G.bunyi('sapi', .4) || tone(170, .7, 'sawtooth', .08, 120)) },
  { n: 'Bebek', b: 200, j: 'telurbebek', m: G.bebek, u: () => { if (G.bunyi('bebek', .4)) return; tone(420, .1, 'sawtooth', .08, 300); setTimeout(() => tone(400, .12, 'sawtooth', .08, 280), 140); } },
];
const HARGA_KUDA = 600, HARGA_PANCING = 100;
// memperluas padang rumput di tukang kayu: tiap tingkat menambah 2 ekor
const KANDANG = [{ k: 0, b: 0 }, { k: 15, b: 200 }, { k: 25, b: 450 }];
// ikan di danau. w: peluang, musim: hanya di musim itu, basah: hanya saat hujan atau malam
const IKAN = [{ j: 'wader', w: 50 }, { j: 'mujair', w: 30 }, { j: 'ikanmas', w: 16, musim: [0, 2] }, { j: 'lele', w: 26, basah: 1 }, { j: 'gabus', w: 5 }];
const IKAN_TERJUN = [{ j: 'wader', w: 30 }, { j: 'mujair', w: 24 }, { j: 'pelangi', w: 30 }, { j: 'gabus', w: 8 }];
const IKAN_LAUT = [{ j: 'kembung', w: 50 }, { j: 'kakap', w: 26 }, { j: 'cumi', w: 24, basah: 1 }, { j: 'tuna', w: 6 }];
const WARUNG = [{ j: 'eskelapa', b: 30 }, { j: 'ikanbakar', b: 55 }];
const RENDAM = { tenaga: 40, kali: 2 };   // berendam di air panas: tenaga yang pulih dan berapa kali sehari
// isi batu di tambang tiap lantai: [barang, peluang]. Sisanya batu biasa.
const TAMBANG = [[['tembaga', .32]], [['tembaga', .25], ['perak', .3]], [['perak', .25], ['emas', .3], ['permata', .1]]];
// hasil hutan tiap musim untuk tiga kelompok tempat: [dekat jamur, semak beri, padang bunga]
const HASIL_HUTAN = [['bunga', 'beri', 'bunga'], ['jamur', 'beri', 'bunga'], ['jamur', 'kenari', 'kenari'], [null, 'kenari', null]];
// harga naik tingkat alat; indeks = tingkat tujuan. Tingkat 2 mengenai 3 petak sebaris, tingkat 3 mengenai 9 petak.
// bijih: [barang, jumlah] dari tambang yang dibutuhkan selain koin
const ALAT = [{ n: 'Cangkul', harga: [0, 0, 150, 400], bijih: [0, 0, ['tembaga', 5], ['perak', 5]] }, { n: 'Penyiram', harga: [0, 0, 150, 400], bijih: [0, 0, ['tembaga', 5], ['perak', 5]] }];
const MAKANAN = [{ j: 'nasi', b: 20 }, { j: 'sup', b: 45 }];
// tenaga yang dipakai tiap kali memakai alat
// kapak dan palu dihitung tiap pukulan (tiga pukulan sampai selesai). Menyiram gratis supaya tanaman selalu bisa dirawat.
const LELAH = { cangkul: 1, siram: 0, sabit: 1, kapak: 1, palu: 1, pancing: 1, gali: 1 };
const BUTUH_KUBIS = 3;
// gotong royong desa: bahan yang dibutuhkan (harus sama dengan PROYEK di server.js)
const PROYEK = { airmancur: { n: 'Air mancur alun-alun', butuh: { kayu: 20, batu: 10, koin: 200 }, hadiah: 100 }, jembatan: { n: 'Jembatan ke peternakan', butuh: { kayu: 30, batu: 15, koin: 300 }, hadiah: 150 } };
Object.assign(G, { TANAMAN, TERNAK, ALAT, MAKANAN, LELAH, BUTUH_KUBIS, PROYEK, HARGA_KUDA, HARGA_PANCING, KANDANG, IKAN, IKAN_TERJUN, IKAN_LAUT, WARUNG, RENDAM, TAMBANG, HASIL_HUTAN });

// ===== SIMPANAN PEMAIN =====
// S: semua milik pemain. Disimpan di server (atau di browser kalau server tidak menyimpan).
const S = G.S = {}, N = K.KOLOM * K.BARIS;
// petak: [tanah, tanaman, umur, disiram]. tanah: 0 rumput, 1 dicangkul, 2 gulma, 3 batu, 4 tunggul
const ladangBaru = () => Array.from({ length: N }, () => { const r = Math.random(); return [r < .22 ? 2 : r < .31 ? 3 : r < .38 ? 4 : 0, -1, 0, 0]; });
function muatS(x) {
  x = x && typeof x == 'object' ? x : {};
  S.v = 2; S.koin = bul(x.koin, 0, 999999, 30);
  S.tas = {}; for (const k of JB) S.tas[k] = bul(x.tas && x.tas[k], 0, 999);
  const r = larik(x.rumah, 7), bg = x.bangun && typeof x.bangun == 'object' ? x.bangun : null, TB = G.TAMBAHAN.length;
  S.rumah = [bul(r[0], 1, 3, 1), bul(r[1], 0, K.PALU, K.PALU), bul(r[2], 0, 4), bul(r[3], 0, 4), bul(r[4], 0, 2), bul(r[5], 0, 1), bul(r[6], 0, (1 << TB) - 1)]; // tingkat, sudah jadi, warna dinding, warna atap, bahan dinding, bahan atap, tambahan
  // rumah yang sedang dibangun: t tingkatnya, s tahapnya, isi bahan yang sudah masuk, palu, dan bahan dinding serta atap yang dipilih (lihat rumah.js)
  const pemula = !(r[0] >= 1); S.bangun = pemula ? { t: 1, s: 0, isi: {}, palu: 0, dinding: null, atap: null } : null;
  if (pemula) S.rumah = [1, 0, 0, 0, 1, 1, 0];   // pemain baru mulai dari lahan kosong dan tenda
  else if (bg && bg.t === (S.rumah[1] < K.PALU ? 1 : S.rumah[0] + 1) && G.BANGUN[bg.t]) {
    const T = G.BANGUN[bg.t].T, pil = (k, m) => (bg[k] == null ? null : bul(bg[k], 0, m)); S.bangun = { t: bg.t, s: bul(bg.s, 0, T.length - 1), isi: {}, palu: bul(bg.palu, 0, K.PALU - 1), dinding: pil('dinding', 2), atap: pil('atap', 1) };
    for (const j of JB) { const n = bul(bg.isi && bg.isi[j], 0, 99); if (n) S.bangun.isi[j] = n; }
  } else S.rumah[1] = K.PALU;   // simpanan lama yang sedang memalu: kayunya sudah dibayar, jadi langsung selesai
  S.tungku = {}; for (const j in G.RESEP) if (G.RESEP[j].bakar) S.tungku[j] = bul(x.tungku && x.tungku[j], 0, 999); // jadi besok pagi
  const fs = larik(x.festival, 3); S.festival = [bul(fs[0], 0, 1e6), bul(fs[1], 0, 255), bul(fs[2], 0, 1)]; // lihat festival.js
  S.gali = bul(x.gali, 0, 65535);        // tanah liat dan pasir yang sudah digali hari ini
  const pt = x.v ? larik(x.petak, N) : [];
  S.petak = pt.length == N ? pt.map((a) => { a = larik(a, 4); const c = bul(a[1], -1, TANAMAN.length - 1, -1); return [c >= 0 ? 1 : bul(a[0], 0, 4), c, c < 0 ? 0 : bul(a[2], 0, 99), c < 0 ? 0 : bul(a[3], 0, 1)]; }) : ladangBaru();
  // ternak: [jenis, sudah makan, rasa sayang 0-100, hasil siap diambil, sudah dielus]
  S.ternak = larik(x.ternak, K.MAKS_TERNAK).map((a) => larik(a, 5)).map((a) => (x.v ? [bul(a[0], 0, TERNAK.length - 1), bul(a[1], 0, 1), bul(a[2], 0, 100, 20), bul(a[3], 0, 1), bul(a[4], 0, 1)] : [bul(a[0], 0, 2), 0, 20, 0, 0]));
  S.hias = larik(x.hias, K.MAKS_HIAS).map((a) => larik(a, 3)).map((a) => [bul(a[0], 0, G.HIASAN.length - 1), num(a[1], -9, 9), num(a[2], -9, 9)]);
  const al = larik(x.alat, 2); S.alat = [bul(al[0], 1, 3, 1), bul(al[1], 1, 3, 1)]; // tingkat cangkul dan penyiram
  S.air = bul(x.air, 0, K.ISI_PENYIRAM[S.alat[1]], K.ISI_PENYIRAM[S.alat[1]]);
  S.benih = {}; for (const a of TANAMAN) S.benih[a.j] = bul(x.benih && x.benih[a.j], 0, 999);
  if (!x.v) {
    S.benih.lobak += 6; // bekal awal
    // simpanan versi Imlek: tanaman yang sedang tumbuh dikembalikan sebagai benih
    for (const a of larik(x.petak, 6)) { const j = ['lobak', 'wortel', 'stroberi', 'labu'][Array.isArray(a) ? a[0] : -1]; if (j) S.benih[j]++; }
  }
  S.pilih = TANAMAN.some((a) => a.j === x.pilih) ? x.pilih : 'lobak';
  S.tenaga = bul(x.tenaga, 0, K.TENAGA, K.TENAGA);
  S.kirim = {}; for (const k of JB) S.kirim[k] = bul(x.kirim && x.kirim[k], 0, 999); // isi kotak kirim
  S.hari = bul(x.hari, -1, 1e7, -1);     // hari desa terakhir yang dialami pemain ini
  S.goyang = bul(x.goyang, 0, 255);      // pohon yang sudah digoyang hari ini (bit per pohon)
  S.hadiah = larik(x.hadiah, 8).filter((a) => typeof a == 'string').map((a) => a.slice(0, 20));
  S.pancing = bul(x.pancing, 0, 1); S.kuda = bul(x.kuda, 0, 1);
  S.kandang = bul(x.kandang, 0, KANDANG.length - 1);                                   // tingkat perluasan padang rumput
  S.tebang = bul(x.tebang, 0, 65535); S.pungut = bul(x.pungut, 0, 65535);              // pohon dan hasil hutan yang sudah diambil hari ini
  S.rendam = bul(x.rendam, 0, 9); S.batuG = bul(x.batuG, 0, 65535); S.kerang = bul(x.kerang, 0, 65535);
  // exp menentukan level; misi: [id, langkah, hitungan] yang sedang dikerjakan, dan id yang sudah selesai (lihat cerita.js dan misi.js)
  S.exp = bul(x.exp, 0, 999999); const ms = x.misi && typeof x.misi == 'object' ? x.misi : {};
  S.misi = { aktif: larik(ms.aktif, 3).map((a) => larik(a, 3)).filter((a) => typeof a[0] == 'string').map((a) => [a[0].slice(0, 20), bul(a[1], 0, 99), bul(a[2], 0, 999)]), selesai: [...new Set(larik(ms.selesai, 200).filter((a) => typeof a == 'string').map((a) => a.slice(0, 20)))] };
  if (G.rapikanMisi) G.rapikanMisi();
  S.kosmetik = [...new Set(larik(x.kosmetik, 200).filter((a) => typeof a == 'string').map((a) => a.slice(0, 30)))]; // yang sudah dibeli (lihat lemari.js)
  const tb = larik(x.tambang, 3); S.tambang = [0, 1, 2].map((i) => bul(tb[i], 0, 65535));  // batu tambang yang sudah dipecah hari ini, per lantai
}
const bacaGaya = (g) => { g = g && typeof g == 'object' ? g : {}; return { rambut: bul(g.rambut, 0, 3), kulit: bul(g.kulit, 0, 3), baju: bul(g.baju, 0, 4), topi: bul(g.topi, 0, 3), ...Object.fromEntries(Object.keys(G.TEMPAT).map((t) => [t, G.kosmetik(t, g[t]) ? g[t] : ''])) }; };
const ac4 = () => Math.floor(Math.random() * 4), gaya = G.gaya = { rambut: ac4(), kulit: ac4(), baju: ac4(), topi: 0, ...Object.fromEntries(Object.keys(G.TEMPAT).map((t) => [t, ''])) };
try { Object.assign(gaya, bacaGaya({ ...gaya, ...baca('desa-gaya') })); } catch (e) {}
muatS(baca('desa-lahan'));
Object.assign(G, { muatS, bacaGaya });

// ---- tahap tanaman dan ternak
// tanaman: 0 kosong, 1 tunas, 2 tumbuh, 3 siap panen
const tahapP = (a) => (a[1] < 0 ? 0 : a[2] >= TANAMAN[a[1]].d ? 3 : a[2] == 0 ? 1 : 2);
// ternak: 0 lapar, 1 kenyang, 2 hasil siap diambil
const tahapT = (a) => (a[3] ? 2 : a[1] ? 1 : 0);
// ringkasan ladang untuk disiarkan ke teman: tiap petak jadi 2 huruf
const kodePetak = (a) => (a[0] + 5 * (a[1] + 1) + 55 * tahapP(a) + 220 * a[3]).toString(36).padStart(2, '0');
const kodeRumah = () => (S.bangun ? [...S.rumah, S.bangun.t, S.bangun.s, S.bangun.dinding || 0, S.bangun.atap || 0] : S.rumah);
const ringkasLadang = () => ({ r: kodeRumah(), p: S.petak.map(kodePetak).join(''), t: S.ternak.map((a) => [a[0], tahapT(a)]), h: S.hias });
// data dari perangkat lain selalu dibatasi dulu. Hasilnya petak: [tanah, tanaman, tahap, disiram]
function bacaLadang(o) {
  if (!o || typeof o != 'object' || typeof o.p != 'string' || o.p.length != N * 2) return null;
  const r = larik(o.r, 11), p = [];
  for (let i = 0; i < N; i++) { let n = parseInt(o.p.substr(i * 2, 2), 36); if (!(n >= 0 && n < 440)) n = 0; const a = Math.floor(n / 220); n %= 220; const st = Math.floor(n / 55); n %= 55; const c = Math.min(TANAMAN.length, Math.floor(n / 5)) - 1; p.push([n % 5, c, c < 0 ? 0 : st, a]); }
  return { r: [[1, 3, 1], [0, K.PALU, K.PALU], [0, 4], [0, 4], [0, 2], [0, 1], [0, 15], [0, 3], [0, 4], [0, 2], [0, 1]].map((a, i) => bul(r[i], ...a)), p, t: larik(o.t, K.MAKS_TERNAK).map((a) => larik(a, 2)).map((a) => [bul(a[0], 0, TERNAK.length - 1), bul(a[1], 0, 2)]), h: larik(o.h, K.MAKS_HIAS).map((a) => larik(a, 3)).map((a) => [bul(a[0], 0, G.HIASAN.length - 1), num(a[1], -9, 9), num(a[2], -9, 9)]) };
}
// isi ladang sendiri dalam bentuk yang sama dengan ladang teman
const ladangku = () => ({ r: kodeRumah(), p: S.petak.map((a) => [a[0], a[1], tahapP(a), a[3]]), t: S.ternak.map((a) => [a[0], tahapT(a)]), h: S.hias });
Object.assign(G, { tahapP, tahapT, ringkasLadang, bacaLadang, ladangku });

// ---- kirim simpanan ke server
// P: pemain yang dipilih. Tiap perubahan dicatat dulu di browser (salinan), lalu dikirim ke server.
// Kalau server sempat mati, salinan yang lebih baru dipakai saat profil dibuka lagi.
G.P = null; G.lokal = false;
const api = G.api = async (u, b) => {
  const c = new AbortController(), w = setTimeout(() => c.abort(), 7000);
  try { const r = await fetch(u, { cache: 'no-store', signal: c.signal, ...(b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {}) }), j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error(j.pesan || 'Server sedang bermasalah.'), { kode: r.status }); return j; }
  catch (e) { throw e.kode ? e : Object.assign(Error('Server tidak menjawab. Cek WiFi, lalu coba lagi.'), { kode: 0 }); }
  finally { clearTimeout(w); }
};
async function kirimSimpan(p) {
  if (p.sibuk || !p.kotor || !p.sesi) return;
  clearTimeout(p.tunda); p.sibuk = true; p.kotor = false; const sesi = p.sesi; let jeda = 800;
  try { await api(`/pemain/${p.id}/simpan`, { sesi, urut: p.urut, data: p.data }); p.gagal = 0; if (!p.kotor) tulisL('desa-salinan-' + p.id, null); }
  catch (e) { if (e.kode == 409 || e.kode == 404) { if (p.sesi === sesi) { p.sesi = null; p.kotor = false; if (G.P === p && G.bermain) G.terambil(e.message); } } else { p.kotor = true; p.gagal = (p.gagal || 0) + 1; jeda = 3000; } }
  p.sibuk = false; G.$('luring').hidden = !(G.P === p && G.bermain && p.gagal);
  if (p.kotor) p.tunda = setTimeout(() => kirimSimpan(p), jeda);
}
function simpanS() {
  if (G.lokal) return tulisL('desa-lahan', S);
  const p = G.P; if (!p || !p.sesi) return;
  p.urut++; p.data = JSON.parse(JSON.stringify({ ...S, gaya }));
  tulisL('desa-salinan-' + p.id, { sesi: p.sesi, urut: p.urut, data: p.data });
  if (!p.kotor) { p.kotor = true; if (!p.sibuk) p.tunda = setTimeout(() => kirimSimpan(p), 800); }
}
// halaman ditutup atau layar HP mati: kirim sisa perubahan saat itu juga
const buruBuru = () => { const p = G.P; if (p && p.sesi && (p.kotor || p.sibuk) && navigator.sendBeacon) navigator.sendBeacon(`/pemain/${p.id}/simpan`, new Blob([JSON.stringify({ sesi: p.sesi, urut: p.urut, data: p.data })], { type: 'application/json' })); };
addEventListener('pagehide', buruBuru); document.addEventListener('visibilitychange', () => { if (document.hidden) buruBuru(); });
Object.assign(G, { kirimSimpan, simpanS });

// ---- yang dipakai di mana-mana
G.dapat = (j, n = 1) => { S.tas[j] = Math.min(999, S.tas[j] + n); };
// setiap perubahan milik pemain lewat sini: simpan, segarkan layar, kabari teman
G.ubah = () => { simpanS(); G.segarHUD(); G.isiBawa(); G.segarLadang(); if (G.kini && G.kini.def.segar) G.kini.def.segar(G.kini); G.kirim(true); G.kirimLadang(); };
// jumlah ternak yang muat di padang rumput
G.kapasitas = () => Math.min(K.MAKS_TERNAK, 4 + 2 * S.kandang);
// memakai tenaga; kalau habis, tokoh menolak dengan halus
G.pakaiTenaga = (n) => { if (S.tenaga < n) { G.tolak(); G.sapa(G.badan, 'Aku lelah. Makan atau tidur dulu, yuk.'); return false; } S.tenaga -= n; return true; };
G.kurang = (b) => (S.koin < b ? `Koinnya kurang ${b - S.koin}. Kirim hasil panen lewat kotak kirim dulu, yuk!` : '');
// isi ransel yang terlihat menyembul di punggung: paling banyak 3 hasil panen
G.isiKeranjang = () => { const a = []; for (let i = 0; i < 3 && a.length < 3; i++) for (const k of JB) if (!G.BAHAN_RUMAH.includes(k) && S.tas[k] > i && a.length < 3) a.push(JB.indexOf(k)); return a; };
}
