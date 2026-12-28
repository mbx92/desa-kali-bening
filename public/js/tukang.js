'use strict';
// Meja tukang: membuat bahan, mengisi bahan ke tahap rumah, memalu, dan memasang tambahan. Daftar bahan dan tahapnya ada di rumah.js.
{
const { $, K, V, S, BARANG, BANGUN, RESEP, CARI, TAMBAHAN, bahanTahap, puff, tone, p, mk, geser } = G;
const kecil = (x) => x.toLowerCase(), LELAH_GALI = 2, HASIL_GALI = 3;
const tahap = () => { const b = S.bangun; return b && BANGUN[b.t].T[b.s]; };
// bahan tahap sekarang: [barang, butuh, sudah diisi]; kosong kalau bahan dindingnya atau atapnya belum dipilih
const daftar = () => { const b = S.bangun, T = tahap(); return bahanTahap(T, b[T.k]).map(([j, n]) => [j, n, Math.min(n, b.isi[j] || 0)]); };
const belum = () => daftar().filter(([, n, i]) => i < n), lengkap = () => { const T = tahap(); return !!T && !(T.pilih && S.bangun[T.k] == null) && !belum().length; };
const jadi = () => S.rumah[1] >= K.PALU;
G.siapPalu = lengkap;
// keterangan singkat untuk kotak misi di layar: [judul, langkah]
G.ringkasBangun = function () {
  const b = S.bangun, T = tahap(); if (!T) return null; const B = belum()[0], judul = `${BANGUN[b.t].n}: ${kecil(T.n)}`;
  return [judul, T.pilih && b[T.k] == null ? 'Pilih bahannya' : B ? `${BARANG[B[0]].n} ${Math.min(B[1], B[2] + S.tas[B[0]])}/${B[1]}` : `Palu ${b.palu}/${K.PALU}`];
};

// ---- mengisi bahan. Bahan yang sudah dimasukkan tersimpan, jadi boleh dicicil
function isi(xs) {
  const b = S.bangun; let n = 0; for (const [j, butuh, sudah] of xs) { const k = Math.min(butuh - sudah, S.tas[j]); S.tas[j] -= k; b.isi[j] = sudah + k; n += k; }
  tone(330, .15, 'triangle', .2, 500); G.catat('mengisi bahan rumah'); G.ubah();
  if (lengkap()) { G.nyanyi(); G.tutup(); return G.sapa(G.badan, `Bahan ${kecil(tahap().n)} lengkap! Sekarang palu di depan rumah.`); }
  G.bukaTukang(n > 1 ? 'Bagus! Sedikit demi sedikit, lama-lama jadi rumah.' : 'Satu lagi masuk!');
}
function palu() {
  const b = S.bangun, T = tahap(), at = G.letakBangun(); b.palu++; G.badan.userData.ayun = 1; G.lompat(); puff(V(at.x + 2.6, 1.5, at.z - .6), 8, '#E3BE87');
  if (!G.bunyi('bangun', .5)) { tone(240, .07, 'square', .12, 160); setTimeout(() => tone(520, .06, 'square', .06), 60); }
  G.catat('memalu'); if (b.palu < K.PALU) { G.ubah(); return G.sapa(G.badan, `Tok tok! ${K.PALU - b.palu} kali lagi.`); }
  // satu tahap selesai
  if (T.v != null && b[T.k] == null) b[T.k] = T.v;
  b.s++; b.isi = {}; b.palu = 0; G.nyanyi(); puff(V(at.x + 3.4, 3, at.z - 3), 24, '#FFC94A'); G.catat('bangun tahap ' + kecil(T.n)); const baru = tahap();
  if (baru) { G.ubah(); return G.sapa(G.badan, `${T.n} selesai! Berikutnya: ${kecil(baru.n)}.`); }
  const B = BANGUN[b.t], r = S.rumah; r[0] = b.t; r[1] = K.PALU; r[4] = b.dinding; r[5] = b.atap; S.bangun = null; G.catat('bangun rumah'); G.ubah();
  G.bincang('aku', [{ x: `${B.n} buatanku sudah jadi!`, daftar: B.T.map((a) => a.n) }, 'Rumah tidak jadi dalam sekali kerja. Aku membangunnya tahap demi tahap.'], [{ n: 'Hore!', f: G.tutup }]);
}

// ---- membuat bahan di meja tukang dan tungku
function buat(j, kali) {
  const R = RESEP[j], [d, n] = R.dari; S.tas[d] -= n * kali; const h = R.jadi * kali, nama = kecil(BARANG[j].n);
  if (R.bakar) S.tungku[j] = Math.min(999, S.tungku[j] + h); else G.dapat(j, h);
  tone(R.bakar ? 200 : 300, .18, 'triangle', .18, R.bakar ? 120 : 460); G.catat('membuat ' + nama); G.ubah();
  G.bukaTukang(R.bakar ? `${h} ${nama} sedang dibakar. Ambil hasilnya besok pagi!` : `Jadi ${h} ${nama}!`);
}
// dipanggil tiap pagi: isi tungku masuk ke tas. Mengembalikan kalimat kabarnya
G.panenTungku = function () { const x = []; for (const j in S.tungku) if (S.tungku[j]) { G.dapat(j, S.tungku[j]); x.push(`${S.tungku[j]} ${kecil(BARANG[j].n)}`); S.tungku[j] = 0; } return x.length ? ` Tungku: ${x.join(', ')} sudah jadi.` : ''; };
const kartuResep = (j) => {
  const R = RESEP[j], [d, n] = R.dari, bisa = Math.floor(S.tas[d] / n), k = (kali) => ({ i: j, n: `${R.jadi * kali} ${kecil(BARANG[j].n)}`, x: `Dari ${n * kali} ${kecil(BARANG[d].n)}`, off: bisa < kali ? `${BARANG[d].n}nya kurang ${n * kali - S.tas[d]}. ${CARI[d]}` : '', f: () => buat(j, kali) });
  return bisa > 1 ? [k(1), k(Math.min(5, bisa))] : [k(1)];
};
const kartuBahan = ([j, n]) => `${n} ${kecil(BARANG[j].n)}`;

G.bukaTukang = function (pesan) {
  const b = S.bangun, r = S.rumah, T = tahap(), bagian = []; let teks = pesan;
  if (b) {
    const B = belum(), milih = T.pilih && b[T.k] == null;
    if (milih) { bagian.push([`Pilih bahan ${kecil(T.n)}`, T.pilih.map((a) => ({ i: a.b[0][0], n: a.n, x: a.b.map(kartuBahan).join(', '), f() { b[T.k] = a.v; tone(520, .1, 'triangle'); G.ubah(); G.bukaTukang(`${a.n}, pilihan yang bagus! Kumpulkan bahannya, ya.`); } }))]); teks = teks || `Mau pakai apa untuk ${kecil(T.n)}?`; }
    else {
      const ada = B.filter(([j]) => S.tas[j] > 0);
      bagian.push([`Bahan ${kecil(T.n)}`, [...(ada.length > 1 ? [{ i: 'hadiah', n: 'Masukkan semua', x: 'Yang ada di tas', f: () => isi(ada) }] : []), ...daftar().map(([j, n, i]) => ({ i: j, n: `${BARANG[j].n} ${i}/${n}`, x: i >= n ? 'Cukup' : S.tas[j] ? `Masukkan ${Math.min(S.tas[j], n - i)}` : 'Belum punya', ...(i < n ? { off: S.tas[j] ? '' : `${BARANG[j].n}: ${kecil(CARI[j][0])}${CARI[j].slice(1)}`, f: () => isi([[j, n, i]]) } : { pilih: true }) })), ...(T.pilih && !Object.values(b.isi).some((n) => n) ? [{ i: 'angkat', n: 'Ganti pilihan', x: kecil(T.n), f() { b[T.k] = null; G.ubah(); G.bukaTukang(); } }] : [])]]);
      teks = teks || (B.length ? `Untuk ${kecil(T.n)} masih butuh ${B.map(([j, n, i]) => `${n - i} ${kecil(BARANG[j].n)}`).join(', ')}.` : 'Bahannya lengkap! Tutup ini, lalu palu di depan rumah.');
    }
  } else if (BANGUN[r[0] + 1]) {
    const t = r[0] + 1, B = BANGUN[t]; bagian.push(['Rencana berikutnya', [{ i: 'rumah' + t, n: B.n, x: `Gambar rumah ${B.b} koin`, off: G.kurang(B.b), f() { S.koin -= B.b; S.bangun = { t, s: 0, isi: {}, palu: 0, dinding: null, atap: null }; G.bunyiKoin(); G.catat('mulai membangun'); G.ubah(); G.bukaTukang('Ini gambar rumahnya. Ayo mulai dari fondasi!'); } }]]);
    teks = teks || `${B.n} dibangun dalam ${B.T.length} tahap. Bahannya boleh dicicil.`;
  } else teks = teks || 'Rumahmu sudah sebesar-besarnya. Mau menambah hiasan?';
  bagian.push(['Meja tukang', ['papan', 'paku'].flatMap(kartuResep)], ['Tungku: jadi besok pagi', [...['bata', 'genting', 'kaca'].flatMap(kartuResep), ...Object.keys(S.tungku).filter((j) => S.tungku[j]).map((j) => ({ i: j, n: `${S.tungku[j]} ${kecil(BARANG[j].n)}`, x: 'Sedang dibakar', redup: 1 }))]]);
  if (jadi()) bagian.push(['Tambahan rumah', TAMBAHAN.map((a, i) => { const punya = r[6] >> i & 1, k = a.b.find(([j, n]) => S.tas[j] < n); return { i: 'tambah' + i, n: a.n, x: punya ? 'Terpasang' : a.b.map(kartuBahan).join(', '), pilih: !!punya, ...(punya ? {} : { off: k ? `${BARANG[k[0]].n}nya kurang ${k[1] - S.tas[k[0]]}. ${CARI[k[0]]}` : '', f() { a.b.forEach(([j, n]) => { S.tas[j] -= n; }); r[6] |= 1 << i; G.nyanyi(); G.catat('menambah rumah'); G.ubah(); G.bukaTukang(`${a.n} terpasang. Rumahku makin cantik!`); } }) }; })]);
  G.buka('Membangun rumah', teks, bagian);
  if (!b) return;
  // semua tahap, supaya terlihat apa yang sudah dan apa yang masih menunggu
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const k = el('section', 'mk utama'), kp = el('div', 'mh'), g = el('img'), t = el('div', 'mj'), o = el('ol', 'lk2'), B = BANGUN[b.t]; g.src = G.ikon('rumah' + b.t); g.alt = '';
  t.append(el('b', '', B.n), el('span', 'tj', `Tujuan: ${b.t > 1 ? 'rumah yang lebih lega' : 'punya rumah sendiri'}`), el('span', '', `Tahap ${b.s + 1} dari ${B.T.length}`)); kp.append(g, t);
  B.T.forEach((a, i) => { const li = el('li', i < b.s ? 'ok' : i == b.s ? 'kini' : '', a.n); if (i == b.s) li.append(el('small', '', a.x)); o.append(li); }); k.append(kp, o); $('kartu').prepend(k);
};
G.kartuBangun = () => { const x = G.ringkasBangun(); return { i: 'rumah' + (S.bangun ? S.bangun.t : S.rumah[0]), n: 'Membangun rumah', x: x ? `${x[0]}` : 'Bahan dan tambahan', f() { G.tutup(); G.bukaTukang(); } }; };

// ---- di ladang: meja tukang, tungku, dan tumpukan bahan di depan rumah
G.letakBangun = () => V(G.RUMAH.x - 3.4, 0, G.RUMAH.z + 3.6);
G.pasangTukang = function (A, x, z) {
  A.pasang(G.mejaTukangB(), x, z); A.dinding(x, z, 2, 1); A.pasang(geser(G.tungkuB(), 0, 0, 0, .85), x, z - 3); A.dinding(x, z - 3, 1.5, 1.2);
  A.sentuh({ k: 'tukang', nm: 'meja tukang', p: V(x, .9, z + .4), r: 2, s: 1.2, a: () => (G.pemilik ? '' : 'Rakit'), f: () => G.bukaTukang() });
  A.sentuh({ k: 'bangunan', nm: 'tumpukan bahan', get p() { const v = G.letakBangun(); v.y = 1; return v; }, r: 2, s: 1.3, a: () => (G.pemilik || !S.bangun ? '' : lengkap() ? 'Palu' : 'Bangun'), f: () => (lengkap() ? palu() : G.bukaTukang()) });
  // api tungku menyala selama ada yang dibakar
  const api = mk([p(G.cone(.24, .5, 7), '#FF8B2E', 0, .5, 0), p(G.cone(.13, .32, 6), '#FFD84D', 0, .46, .06)], G.LAMP, false); A.pasang(api, x, z - 2.45);
  A.tik.push(() => { api.visible = !G.pemilik && Object.values(S.tungku).some((n) => n); if (api.visible) api.scale.y = 1 + Math.sin(G.t * 11) * .12; });
};

// ---- menggali tanah liat dan pasir: tiap tempat sekali sehari. awal: bit pertama di S.gali
G.tempatGali = function (A, tempat, j, awal, warna) {
  tempat.forEach(([x, z], i) => {
    const bit = awal + i, o = mk([p(G.sph(.75, 12, 7), warna[0], 0, .06, 0, { s: [1.2, .42, 1], m: 0 }), p(G.sph(.4, 10, 6), warna[1], .45, .12, .4, { s: [1.1, .5, 1], m: 0 }), p(G.sph(.3, 9, 6), warna[1], -.55, .1, .25, { s: [1, .5, 1], m: 0 })]); A.pasang(o, x, z);
    A.sentuh({ k: 'gali' + i, nm: 'menggali', p: V(x, .4, z), r: 1.7, s: 1, a: () => (S.gali >> bit & 1 ? '' : 'Gali'), f() {
      if (!G.pakaiTenaga(LELAH_GALI)) return; S.gali |= 1 << bit; G.dapat(j, HASIL_GALI); G.badan.userData.ayun = 1; (G.bunyi('cangkul', .5, .9 + Math.random() * .15) || tone(180, .12, 'square', .1, 90)); puff(V(x, .4, z), 10, warna[0]); G.catat('menggali ' + kecil(BARANG[j].n)); G.ubah(); G.sapa(G.badan, `Dapat ${HASIL_GALI} ${kecil(BARANG[j].n)}!`);
    } }); A.tik.push(() => { o.visible = !(S.gali >> bit & 1); });
  });
};
}
