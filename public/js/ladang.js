'use strict';
// Ladangku: rumah, petak tanam, alat, ternak, kotak kirim, dan hiasan halaman.
// Ladang teman digambar dengan kode yang sama, dari ringkasan yang ia siarkan.
{
const { K, $, PI, rnd, clamp, V, scene, p, mk, buang, geser, puff, kucur, tone, S, JB, BARANG, TANAMAN, TERNAK, BIAYA, LELAH, HIASAN, box, cyl, sph, cone, AREA } = G;
const N = K.KOLOM * K.BARIS, pl = G.pl;
// letak benda di ladang (utara = z negatif)
const RUMAH = { x: -20, z: -16 }, KIRIM = { x: -14, z: -12.6 }, KOLAM = { x: -22, z: 6 }, KANDANG = { x: 16, z: -4.6 }, PADANG = { x1: 12, x2: 27, z1: 5.5, z2: 18.5 }, HALAMAN = { x: -17.4, z: -12.4 }, PAPAN = { x: -16.1, z: -13.1 };
const PX = (i) => -11 + (i % K.KOLOM) * K.JARAK, PZ = (i) => -2 + Math.floor(i / K.KOLOM) * K.JARAK;
const POHON = [[-25, 15, 1], [-20, 18.5, 1], [-15, 16, 1], [-27, -5, 0], [8, -19, 0], [26, -19, 0]]; // x, z, 1 = pohon buah
const JAUH = V(999, 0, 999);

let A = null, D = null, js = {}, bagianG = {}, hewan = [], pukul = {}, pohon = [], kucing = null, rumahBox = null, rumahRedup = null, pintuRumah = null, daun = [], bukaPintu = 0;
const isiLadang = G.isiLadang = () => (G.pemilik ? (G.teman.get(G.pemilik) || {}).ladang || null : G.ladangku());

// ---- bagian yang berubah: digambar ulang hanya kalau isinya berbeda
function bagian(k, isi, buat) {
  const s = isi == null ? '' : JSON.stringify(isi); if ((js[k] || '') === s) return false; js[k] = s;
  if (bagianG[k]) { D.remove(bagianG[k]); buang(bagianG[k]); bagianG[k] = null; }
  if (isi != null) { const g = bagianG[k] = new THREE.Group(); buat(g); D.add(g); }
  return true;
}
function gambarPetak(g, pt) {
  const q = [];
  pt.forEach(([t, c, st, air], i) => {
    const x = PX(i), z = PZ(i);
    if (t == 1 || c >= 0) q.push(p(box(1.8, .12, 1.8), air ? '#7A5230' : '#B07A4A', x, .06, z));
    if (t == 2) q.push(...geser(G.gulma(), x, 0, z)); else if (t == 3) q.push(...geser(G.batuBesar(G.benih(x, z)), x, 0, z)); else if (t == 4) q.push(...geser(G.tunggul(), x, 0, z));
    if (c >= 0) q.push(...geser(st == 1 ? G.tunas() : st == 2 ? G.tanamanMuda() : BARANG[TANAMAN[c].j].b(), x, .12, z, st == 3 ? 1.6 : 1.1));
  });
  if (q.length) g.add(mk(q));
}
G.segarLadang = function () {
  if (!A || G.kini !== A) return;
  const o = isiLadang(); if (!o) return;
  if (bagian('rumah', o.r, (g) => {
    const a = G.rumahku(o.r), s = (o.r[1] + 1) / (K.PALU + 1); a.scale.y *= s; a.position.set(RUMAH.x, 0, RUMAH.z); g.add(a);
    if (o.r[1] < K.PALU) g.add(mk([...[-3.6, 3.6].flatMap((x) => [p(cyl(.07, .07, 3.4, 6), '#C98443', RUMAH.x + x, 1.7, RUMAH.z + 2.6), p(cyl(.07, .07, 3.4, 6), '#C98443', RUMAH.x + x, 1.7, RUMAH.z - 2)]), p(box(7.4, .1, .4), '#E3BE87', RUMAH.x, 1.5, RUMAH.z + 2.6), p(box(7.4, .1, .4), '#E3BE87', RUMAH.x, 2.9, RUMAH.z + 2.6)]));
    rumahRedup.o = g;
  })) { const l = o.r[0]; rumahBox.w = l < 2 ? 2.3 : 3.5; rumahBox.d = l < 2 ? 1.8 : 2.4; const [x, z] = G.depanRumah(); pintuRumah.x = x; pintuRumah.z = z - 1.5; }
  bagian('petak', o.p, (g) => gambarPetak(g, o.p));
  bagian('hias', o.h, (g) => { A.CIR = A.CIR.filter((c) => !c.hias); for (const [j, x, z] of o.h) { const a = HIASAN[j].m(); a.position.set(HALAMAN.x + x, 0, HALAMAN.z + z); g.add(a); if (HIASAN[j].r) A.CIR.push({ x: HALAMAN.x + x, z: HALAMAN.z + z, r: HIASAN[j].r, hias: 1 }); } });
  if (bagian('ternak', o.t.map((a) => a[0]), (g) => {
    hewan = o.t.map(([j]) => { const b = TERNAK[j].m(), x = rnd(PADANG.x1 + 1.5, PADANG.x2 - 1.5), z = rnd(PADANG.z1 + 1.5, PADANG.z2 - 1.5); b.position.set(x, 0, z); b.rotation.y = rnd(0, 6); b.visible = false; g.add(b); return { j, o: b, x, z, w: rnd(0, 3), s: -1, tanda: null, lon: 0 }; });
  }) && !o.t.length) hewan = [];
  o.t.forEach(([, s], i) => G.tandaTernak(hewan[i], s, bagianG.ternak));
};

// ---- petak: nama aksi dan pekerjaannya
// petak yang terkena alat: tingkat 1 satu petak, tingkat 2 tiga sebaris, tingkat 3 sembilan
function jangkau(i, tingkat) {
  const c = i % K.KOLOM, r = Math.floor(i / K.KOLOM), o = [i];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc || tingkat < 2 || tingkat < 3 && dr) continue; const cc = c + dc, rr = r + dr; if (cc >= 0 && cc < K.KOLOM && rr >= 0 && rr < K.BARIS) o.push(rr * K.KOLOM + cc); }
  return o;
}
function aksiPetak(i) {
  if (G.pemilik) { const o = isiLadang(), a = o && o.p[i]; return a && a[1] >= 0 && a[2] < 3 && !a[3] ? 'Siram' : ''; }
  const a = S.petak[i];
  if (a[1] >= 0) return G.tahapP(a) == 3 ? 'Petik' : a[3] ? '' : 'Siram';
  return ['Cangkul', 'Tanam', 'Sabit', 'Palu', 'Kapak'][a[0]];
}
const ayun = () => { G.badan.userData.ayun = 1; };
function kerjaPetak(i) {
  const pos = V(PX(i), .3, PZ(i)), nama = aksiPetak(i);
  if (!nama) return;
  if (G.pemilik) { // membantu menyiram ladang teman
    if (S.air <= 0) return G.sapa(G.badan, 'Penyiramku kosong. Isi dulu di kolam.');
    if (!G.pakaiTenaga(LELAH.siram)) return;
    S.air--; ayun(); kucur(pos); G.aksi(6, G.pemilik + ':' + i); G.catat('bantu siram'); G.simpanS(); G.segarHUD(); return;
  }
  const a = S.petak[i];
  if (nama == 'Petik') {
    const T = TANAMAN[a[1]]; G.dapat(T.j); if (T.u) { a[2] = T.d - T.u; a[3] = G.jam.cuaca ? 1 : 0; } else { a[1] = -1; a[2] = a[3] = 0; }
    G.bunyi('petik', .55, .94 + Math.random() * .12) || tone(220, .18, 'triangle', .25, 520); puff(pos, 10, '#8A5A34'); G.lompat(); G.catat('panen ' + BARANG[T.j].n.toLowerCase()); G.sapa(G.badan, `Dapat ${BARANG[T.j].n.toLowerCase()}!`);
  } else if (nama == 'Siram') {
    if (S.air <= 0) return G.sapa(G.badan, 'Penyiramku kosong. Isi dulu di kolam.');
    if (!G.pakaiTenaga(LELAH.siram)) return;
    for (const k of jangkau(i, S.alat[1])) { const b = S.petak[k]; if (S.air > 0 && b[1] >= 0 && !b[3] && G.tahapP(b) < 3) { b[3] = 1; S.air--; kucur(V(PX(k), .3, PZ(k))); } }
    ayun(); G.catat('siram'); if (!G.bunyi('siram', .45)) for (let n = 0; n < 5; n++) setTimeout(() => tone(700 + Math.random() * 500, .08, 'sine', .08), n * 70);
  } else if (nama == 'Tanam') {
    const idx = TANAMAN.findIndex((t) => t.j == S.pilih), T = TANAMAN[idx];
    if (S.benih[S.pilih] <= 0) return pilihBenih('Benih itu habis. Pilih benih lain, atau beli di Toko Serba Ada.');
    if (T.m != G.musim()) return pilihBenih(`Benih ${BARANG[T.j].n.toLowerCase()} hanya tumbuh di ${G.MUSIM[T.m]}.`);
    S.benih[S.pilih]--; a[1] = idx; a[2] = 0; a[3] = G.jam.cuaca ? 1 : 0;
    if (!G.bunyi('tanam', .5, .94 + Math.random() * .12)) tone(330, .15, 'triangle', .2); puff(pos, 6, '#8A5A34'); G.catat('tanam ' + BARANG[T.j].n.toLowerCase());
    if (!S.benih[S.pilih]) G.sapa(G.badan, 'Benihnya habis. Jangan lupa disiram, ya!');
  } else if (nama == 'Cangkul') {
    if (!G.pakaiTenaga(LELAH.cangkul)) return;
    for (const k of jangkau(i, S.alat[0])) { const b = S.petak[k]; if (b[0] == 0 && b[1] < 0) { b[0] = 1; puff(V(PX(k), .3, PZ(k)), 5, '#8A5A34'); } }
    ayun(); G.bunyi('cangkul', .55, .92 + Math.random() * .16) || tone(180, .12, 'square', .1, 90); G.catat('mencangkul');
  } else if (nama == 'Sabit') {
    if (!G.pakaiTenaga(LELAH.sabit)) return;
    a[0] = 0; ayun(); (G.bunyi('sabit', .4, .94 + Math.random() * .12) || tone(900, .1, 'sawtooth', .05, 400)); puff(pos, 8, '#5FAE4E'); G.catat('menyabit');
  } else { // Palu (batu) dan Kapak (tunggul): tiga kali pukul
    const batu = nama == 'Palu'; if (!G.pakaiTenaga(batu ? LELAH.palu : LELAH.kapak)) return;
    pukul[i] = (pukul[i] || 0) + 1; ayun(); (G.bunyi(batu ? 'palu' : 'kapak', .5, .93 + Math.random() * .14) || tone(batu ? 240 : 200, .08, 'square', .12, batu ? 160 : 120)); puff(pos, 6, batu ? '#C9C2B4' : '#E3BE87');
    if (pukul[i] >= 3) { delete pukul[i]; a[0] = 0; G.jatuhkan(pos.x, pos.z, batu ? 'batu' : 'kayu'); if (!batu) G.jatuhkan(pos.x, pos.z, 'kayu'); G.nyanyi(); G.catat(batu ? 'memecah batu' : 'membelah tunggul'); }
    else G.sapa(G.badan, `${batu ? 'Tok' : 'Dak'}! ${3 - pukul[i]} kali lagi.`);
  }
  G.ubah();
}
function pilihBenih(pesan = 'Benih yang dipilih akan ditanam di petak yang sudah dicangkul.') {
  const m = G.musim();
  G.buka('Pilih benih', pesan, [['Benihku', TANAMAN.filter((a) => S.benih[a.j] > 0 || a.m == m).map((a) => ({ i: a.j, n: `${BARANG[a.j].n} (${S.benih[a.j]})`, x: a.j == S.pilih ? 'Dipilih' : a.m == m ? `${a.d} hari` : G.MUSIM[a.m], pilih: a.j == S.pilih, off: !S.benih[a.j] ? 'Benih ini habis. Beli di Toko Serba Ada.' : a.m != m ? `Benih ini hanya tumbuh di ${G.MUSIM[a.m]}.` : '', f() { S.pilih = a.j; tone(520, .1, 'triangle'); G.ubah(); G.tutup(); } }))]]);
}
G.pilihBenih = pilihBenih;

// ---- rumah: tidur, memperbesar, mengecat, menghias
function bukaRumah(pesan = 'Rumah dan halaman ini milikmu.') {
  const r = S.rumah, l = r[0], B = BIAYA[l], isi = [];
  isi.push(['Istirahat', [{ i: 'tidur', n: 'Tidur', x: 'Sampai pagi', f() { G.tidur(); } }]]);
  if (r[1] < K.PALU) isi.push(['Rumah', [{ i: 'rumah' + l, n: 'Sedang dibangun', x: 'Sentuh rumahnya', off: 'Tutup ini, lalu sentuh rumahnya untuk memalu.', f() {} }]]);
  else isi.push(['Rumah', [...(B ? [{ i: 'rumah' + (l + 1), n: B.n, x: `${B.k} kayu, ${B.b} koin`, off: S.tas.kayu < B.k ? `Kayunya kurang ${B.k - S.tas.kayu}. Goyang pohon atau belah tunggul untuk dapat kayu.` : G.kurang(B.b), f() { S.tas.kayu -= B.k; S.koin -= B.b; r[0]++; r[1] = 0; G.catat('bangun rumah'); G.tutup(); G.nyanyi(); G.ubah(); pl.position.set(RUMAH.x, 0, RUMAH.z + 4.2); G.sapa(G.badan, 'Ayo palu rumahnya! Sentuh rumahnya.'); } }] : []),
    { i: 'dinding', n: 'Cat dinding', x: 'Gratis', f() { r[2] = (r[2] + 1) % 5; tone(520, .1, 'triangle'); G.ubah(); G.tutup(); G.sapa(G.badan, 'Warna baru!'); } }, { i: 'atap', n: 'Cat atap', x: 'Gratis', f() { r[3] = (r[3] + 1) % 5; tone(520, .1, 'triangle'); G.ubah(); G.tutup(); G.sapa(G.badan, 'Warna baru!'); } }]]);
  isi.push(['Hiasan halaman', [...HIASAN.map((a, j) => ({ i: 'hias' + j, n: a.n, x: `${a.b} koin`, off: S.hias.length >= K.MAKS_HIAS ? 'Halamanmu sudah penuh hiasan.' : G.kurang(a.b), f() { G.tutup(); mulaiTaruh(j); } })), ...(S.hias.length ? [{ i: 'angkat', n: 'Angkat hiasan', x: 'Koin kembali', f() { G.tutup(); mulaiTaruh(-1); } }] : [])]]);
  G.buka('Rumahku', pesan, isi);
}
// titik di depan pintu rumah (letak pintunya bergeser saat rumah diperbesar) dan di depan pintu kandang
G.depanRumah = () => { const o = isiLadang(), l = o ? o.r[0] : 1; return [RUMAH.x - (l < 2 ? .8 : 0), RUMAH.z + (l < 2 ? 3.9 : 4.5)]; };
G.depanKandang = () => [KANDANG.x, KANDANG.z + 4.8];
const rumahJadi = () => { const o = isiLadang(); return !!o && o.r[1] >= K.PALU; };
function sentuhRumah() {
  if (rumahJadi()) return G.masukRuang('rumah');
  if (G.pemilik) return G.sapa(G.badan, `Ini rumah ${(G.teman.get(G.pemilik) || {}).nama || 'temanku'}!`);
  const r = S.rumah;
  r[1]++; ayun(); if (!G.bunyi('bangun', .5)) { tone(240, .07, 'square', .12, 160); setTimeout(() => tone(520, .06, 'square', .06), 60); } puff(V(RUMAH.x, 1.5, RUMAH.z + 2.4), 8, '#E3BE87'); G.lompat(); G.catat('memalu'); G.ubah();
  if (r[1] == K.PALU) { G.nyanyi(); puff(V(RUMAH.x, 3, RUMAH.z), 24, '#FFC94A'); G.sapa(G.badan, 'Wah, rumahku makin besar!'); } else G.sapa(G.badan, `Tok tok! ${K.PALU - r[1]} kali lagi.`);
}

// ---- kotak kirim: isinya dibayar tiap pagi
function bukaKirim(pesan = 'Masukkan hasil panen. Koinnya datang besok pagi.') {
  const ada = JB.filter((k) => S.tas[k] > 0 && BARANG[k].h > 0), isi = JB.filter((k) => S.kirim[k] > 0), nilai = isi.reduce((n, k) => n + S.kirim[k] * BARANG[k].h, 0);
  const masuk = (k, n) => { S.tas[k] -= n; S.kirim[k] += n; tone(330, .12, 'triangle', .16, 500); G.catat('kirim hasil'); G.ubah(); bukaKirim(`${BARANG[k].n} masuk kotak kirim.`); };
  const semua = ada.filter((k) => !['kayu', 'batu'].includes(k));
  G.buka('Kotak kirim', ada.length || isi.length ? pesan : 'Tasmu masih kosong. Panen dulu, yuk!', [
    ['Masukkan dari tas', [...(semua.length > 1 ? [{ i: 'koin', n: 'Semua hasil', x: `+${semua.reduce((n, k) => n + S.tas[k] * BARANG[k].h, 0)} koin`, f() { for (const k of semua) { S.kirim[k] += S.tas[k]; S.tas[k] = 0; } G.bunyiKoin(); G.catat('kirim hasil'); G.ubah(); bukaKirim('Semua hasil masuk kotak kirim.'); } }] : []), ...ada.map((k) => ({ i: k, n: `${BARANG[k].n} (${S.tas[k]})`, x: `+${BARANG[k].h} koin`, f: () => masuk(k, 1) }))]],
    [`Di dalam kotak: ${nilai} koin`, isi.map((k) => ({ i: k, n: `${BARANG[k].n} (${S.kirim[k]})`, x: 'Ambil lagi', f() { S.kirim[k]--; S.tas[k]++; tone(300, .1, 'triangle', .12); G.ubah(); bukaKirim(`${BARANG[k].n} kembali ke tas.`); } }))]]);
}

// ---- menaruh hiasan: lingkaran putih mengikuti langkah pemain
const sorot = new THREE.Mesh(new THREE.RingGeometry(.5, .66, 24), new THREE.MeshBasicMaterial({ color: '#FFFFFF', depthWrite: false })); sorot.rotation.x = -PI / 2; sorot.visible = false; scene.add(sorot);
G.taruh = null;
function mulaiTaruh(j) {
  selesaiTaruh(); G.taruh = { j, o: j < 0 ? null : HIASAN[j].m() }; if (G.taruh.o) scene.add(G.taruh.o);
  sorot.visible = true; $('taruh').hidden = false; $('alat').hidden = true; G.bukaEmote(false); $('emo').hidden = true;
  if (Math.abs(pl.position.x - HALAMAN.x) > 9 || Math.abs(pl.position.z - HALAMAN.z) > 9) pl.position.set(HALAMAN.x + 1, 0, HALAMAN.z + 4);
  G.sapa(G.badan, j < 0 ? 'Dekati hiasan yang mau diangkat.' : 'Jalan ke tempat yang kamu suka.');
}
function selesaiTaruh() { const t = G.taruh; if (!t) return; if (t.o) { scene.remove(t.o); buang(t.o); } G.taruh = null; sorot.visible = false; $('taruh').hidden = true; $('alat').hidden = $('emo').hidden = !G.bermain; }
G.selesaiTaruh = selesaiTaruh;
function tempatTaruh() {
  const x = pl.position.x + Math.sin(pl.rotation.y) * 1.1 - HALAMAN.x, z = pl.position.z + Math.cos(pl.rotation.y) * 1.1 - HALAMAN.z;
  if (G.taruh.j < 0) { let b = -1, d = 1.6; S.hias.forEach((a, i) => { const k = Math.hypot(a[1] - x, a[2] - z); if (k < d) { d = k; b = i; } }); return b < 0 ? { x, z, ok: false } : { x: S.hias[b][1], z: S.hias[b][2], ok: true, i: b }; }
  const X = Math.round(x * 2) / 2, Z = Math.round(z * 2) / 2, di = (a, b, c, d) => X > a && X < b && Z > c && Z < d;
  // tidak boleh menimpa rumah, kotak kirim, gudang, atau jalan
  return { x: X, z: Z, ok: Math.abs(X) <= 8.5 && Z >= -9 && Z <= 8 && !di(-6.6, 1.4, -6.6, -.4) && !di(2, 4.8, -1.4, 1.2) && !(X > 6.4 && Z < -2) && !(Math.abs(Z - 2.4) < 1.5) && !S.hias.some((a) => Math.hypot(a[1] - X, a[2] - Z) < .95) };
}
G.taruhSini = function () {
  const t = G.taruh; if (!t) return; const a = tempatTaruh();
  if (!a.ok) { G.tolak(); return G.sapa(G.badan, t.j < 0 ? 'Belum ada hiasan di dekatku.' : 'Di sini tidak bisa. Coba tempat lain.'); }
  if (t.j < 0) { S.koin += HIASAN[S.hias[a.i][0]].b; S.hias.splice(a.i, 1); G.bunyiKoin(); G.ubah(); if (!S.hias.length) selesaiTaruh(); return; }
  const H = HIASAN[t.j]; S.koin -= H.b; S.hias.push([t.j, a.x, a.z]); G.catat('menghias rumah'); tone(330, .15, 'triangle', .2, 500); puff(V(HALAMAN.x + a.x, .4, HALAMAN.z + a.z), 8, '#FFC94A'); G.ubah();
  if (S.koin < H.b || S.hias.length >= K.MAKS_HIAS) { selesaiTaruh(); G.sapa(G.badan, 'Cantik sekali halamanku!'); }
};

// ---- ternak
// hw: ternak yang tampil, di padang rumput atau di dalam kandang (dalam.js)
G.tandaTernak = function (h, s, grup) { if (!h || h.s == s) return; h.s = s; if (h.tanda) { grup.remove(h.tanda); buang(h.tanda); } h.tanda = s == 1 ? null : s ? BARANG[TERNAK[h.j].j].m() : G.jerami(); if (h.tanda) grup.add(h.tanda); };
G.goyangTanda = function (h) { if (h.tanda) { h.tanda.visible = h.o.visible; h.tanda.position.set(h.o.position.x, [1.15, 1.35, 1.75, 1.2][h.j] + Math.sin(G.t * 3 + h.x) * .08, h.o.position.z); h.tanda.rotation.y = G.t * 1.5; } };
G.aksiTernak = aksiTernak; G.kerjaTernak = kerjaTernak;
function aksiTernak(i, hw = hewan) { const h = hw[i]; if (!h || !h.o.visible) return ''; if (G.pemilik) return 'Elus'; const a = S.ternak[i]; return !a ? '' : a[3] ? 'Petik' : !a[1] ? 'Pakan' : !a[4] ? 'Elus' : ''; }
function kerjaTernak(i, hw = hewan) {
  const h = hw[i]; if (!h) return; const T = TERNAK[h.j], atas = h.o.position.clone().add(V(0, 1.1, 0)); h.lon = 1; T.u();
  if (G.pemilik) { puff(atas, 5, '#FF6F91', 1); G.aksi(7, G.pemilik + ':' + i); return G.sapa(G.badan, `${T.n} yang lucu!`); }
  const a = S.ternak[i];
  if (a[3]) { const n = a[2] >= 60 ? 2 : 1; G.dapat(T.j, n); a[3] = 0; G.lompat(); G.bunyiKoin(); G.catat('ambil ' + BARANG[T.j].n.toLowerCase()); G.sapa(G.badan, n > 1 ? `Dapat ${n} ${BARANG[T.j].n.toLowerCase()}! ${T.n}ku senang.` : `Dapat ${BARANG[T.j].n.toLowerCase()}!`); }
  else if (!a[1]) { a[1] = 1; puff(atas, 8, '#E8C25A'); G.catat('memberi makan'); G.sapa(G.badan, 'Makan yang banyak, ya! Besok ada hasilnya.'); }
  else { a[4] = 1; a[2] = Math.min(100, a[2] + 3); puff(atas, 5, '#FF6F91', 1); G.catat('mengelus ternak'); G.sapa(G.badan, `${T.n}ku sayang!`); }
  G.ubah();
}
// teman membantu: 6 menyiram petak, 7 mengelus ternak
G.bantuan = function (k, i) {
  if (k == 6) { const a = S.petak[i]; if (a && a[1] >= 0 && !a[3]) { a[3] = 1; if (G.diLadangku()) kucur(V(PX(i), .3, PZ(i))); G.ubah(); } }
  if (k == 7) { const a = S.ternak[i]; if (a) { a[2] = Math.min(100, a[2] + 1); G.simpanS(); } }
};

// ===== MEMBANGUN AREA =====
const pintuKandang = () => [p(box(2.7, 2.6, .1), '#FFF6E3', 0, 1.6, 2.53), p(box(2.4, 2.4, .1), '#2A1C16', 0, 1.55, 2.55, { m: 0 }), p(box(3, .16, .8), '#D9CDB8', 0, .08, 3)];
// daun pintu dengan engsel di titik asalnya; i: -1 kiri, 1 kanan
const daunPintu = (i) => [p(box(1.2, 2.36, .1), '#A82E22', -i * .62, 0, 0), ...[-1, 1].map((s) => p(box(.12, 2.4, .05), '#FFF6E3', -i * .62, 0, .07, { r: [0, 0, s * .43] })), p(sph(.07, 8, 6), '#FFC94A', -i * 1.06, -.1, .1)];
AREA.ladang = {
  nama: 'Ladangku', hw: 30, hd: 24,
  bangun(a, musim) {
    A = a; js = {}; bagianG = {}; hewan = []; pukul = {}; pohon = [];
    const W = G.WARNA[musim];
    G.tanah(A, [[1.6, -10, 44.8, 2.4], [24, -5, 2.4, 12.4], [27, 0, 6, 2.4], [0, -17, 2.4, 14], [RUMAH.x, -11.6, 1.8, 3.6]], [[KOLAM.x, KOLAM.z, 4.6, W.bintik[0]]]);
    G.bunga(A, 60, (x, z) => !(x > -13 && x < 9 && z > -4 && z < 10) && Math.abs(z + 10) > 1.6 && !(x > 11 && z > 4));
    G.tepi(A, [['u', 0], ['t', 0]]);
    D = new THREE.Group(); A.o.add(D);
    // alas ladang tanam dan padang rumput
    const alas = mk([p(new THREE.PlaneGeometry(K.KOLOM * K.JARAK + .8, K.BARIS * K.JARAK + .8), W.bintik[0], -2, .012, 3, { r: [-PI / 2, 0, 0] }), p(new THREE.PlaneGeometry(PADANG.x2 - PADANG.x1, PADANG.z2 - PADANG.z1), W.bintik[1], (PADANG.x1 + PADANG.x2) / 2, .012, (PADANG.z1 + PADANG.z2) / 2, { r: [-PI / 2, 0, 0] })], G.TM, false);
    alas.receiveShadow = true; A.o.add(alas);
    // kolam
    A.pasang([p(G.cakram(3.5, 3.5, 21, { amp: .3, lereng: .5 }), '#BDB3A4', 0, .17, 0), p(G.cakram(3.2, 3.2, 21, { amp: .3 }), '#5EC1DE', 0, .21, 0), ...G.batuTepi(3.75, 3.75, 9, 21), p(cyl(.42, .42, .04, 12), '#4FAE5A', 1.6, .24, .9), p(cyl(.36, .36, .04, 12), '#4FAE5A', -1.4, .24, -1.2), p(sph(.18, 8, 6), '#FF9DBB', 1.6, .34, .9, { s: [1, .8, 1] })], KOLAM.x, KOLAM.z);
    A.blok(KOLAM.x, KOLAM.z, 3.8);
    A.sentuh({ k: 'kolam', nm: 'isi air', p: V(KOLAM.x + 2.9, .3, KOLAM.z - 2.4), r: 2.6, s: 1.4, a: () => (S.air < K.ISI_PENYIRAM[S.alat[1]] ? 'Isi air' : ''), f() { S.air = K.ISI_PENYIRAM[S.alat[1]]; kucur(this.p); (G.bunyi('air', .5) || tone(500, .3, 'sine', .12, 900)); G.catat('isi air'); G.simpanS(); G.segarHUD(); G.sapa(G.badan, 'Penyiramku penuh!'); } });
    // rumah (digambar ulang saat berubah), gudang, kandang
    rumahBox = A.dinding(RUMAH.x, RUMAH.z, 4.6, 3.6); rumahRedup = { o: new THREE.Group(), x: RUMAH.x, z: RUMAH.z, hw: 5 }; A.redup.push(rumahRedup);
    A.sentuh({ k: 'rumahku', nm: 'rumahku', p: V(RUMAH.x, 1, RUMAH.z + 3.2), r: 2.2, s: 1.8, a: () => (rumahJadi() ? 'Masuk' : G.pemilik ? 'Lihat' : 'Palu'), f: sentuhRumah });
    // berjalan ke pintunya juga masuk, seperti gerbang. Letaknya disetel segarLadang().
    A.pintu.push(pintuRumah = { x: RUMAH.x, z: RUMAH.z + 3, r: .6, siap: true, f() { if (rumahJadi() && !G.taruh) G.masukRuang('rumah'); } });
    // papan di samping rumah: memperbesar, mengecat, dan menghias halaman
    A.pasang(G.papanB('#FFE3A0'), PAPAN.x, PAPAN.z); A.pasang([p(G.PRISMA, '#C9523A', 0, 1.18, 0, { r: [0, 0, PI / 2], s: [.13, .1, .24] }), p(box(.26, .22, .1), '#8A5A34', 0, 1.02, 0)], PAPAN.x, PAPAN.z + .04); A.blok(PAPAN.x, PAPAN.z, .3);
    A.sentuh({ k: 'papanRumah', nm: 'papan rumah', p: V(PAPAN.x, .9, PAPAN.z + .3), r: 1.5, s: .9, a: () => (G.pemilik ? '' : 'Rumah'), f: () => bukaRumah() });
    A.gedung(G.gedung(4, 3, { h: 2.2, atap: '#9A7A52', dinding: '#D9B98A' }), -8, -17, 4, 3);
    A.gedung(G.gedung(5, 3.4, { h: 2, atap: '#E0C068', dinding: '#F6E9D0', pintu: -1.2, jendela: [1.2] }), 16, -16, 5, 3.4, [1.2]);
    // kandang berpintu ganda, bisa dimasuki
    const kd = A.gedung([...G.gedung(7.4, 5, { h: 3, atap: '#8E2F22', dinding: '#C9382A', kayu: '#FFF6E3', pintu: false, jendela: [-2.6, 2.6], tinggiAtap: 2.2 }), ...pintuKandang()], KANDANG.x, KANDANG.z, 7.4, 5, [-2.6, 2.6]);
    daun = [-1, 1].map((i) => { const o = mk(daunPintu(i)); o.position.set(i * 1.25, 1.6, 2.62); kd.add(o); return o; }); bukaPintu = 0;
    A.sentuh({ k: 'kandangku', nm: 'kandang', p: V(KANDANG.x, 1, KANDANG.z + 3.3), r: 2, s: 1.8, a: () => 'Masuk', f: () => G.masukRuang('kandang') });
    A.pintu.push({ x: KANDANG.x, z: KANDANG.z + 3.3, r: .6, siap: true, f() { if (!G.taruh) G.masukRuang('kandang'); } });
    // kotak kirim
    A.pasang(G.kotakKirimB(), KIRIM.x, KIRIM.z); A.dinding(KIRIM.x, KIRIM.z, 1.6, 1.1);
    A.sentuh({ k: 'kirim', nm: 'kotak kirim', p: V(KIRIM.x, .9, KIRIM.z + .4), r: 2, s: 1.2, a: () => (G.pemilik ? '' : 'Kirim'), f: () => bukaKirim() });
    // pagar padang rumput, dengan pintu di sisi utara
    const pg = [[PADANG.x1, PADANG.z1, 17.4, PADANG.z1], [20.6, PADANG.z1, PADANG.x2, PADANG.z1], [PADANG.x2, PADANG.z1, PADANG.x2, PADANG.z2], [PADANG.x2, PADANG.z2, PADANG.x1, PADANG.z2], [PADANG.x1, PADANG.z2, PADANG.x1, PADANG.z1]];
    A.o.add(mk(pg.flatMap((s) => G.pagarB(...s))));
    for (const [x1, z1, x2, z2] of pg) A.dinding((x1 + x2) / 2, (z1 + z2) / 2, Math.abs(x2 - x1) + .2, Math.abs(z2 - z1) + .2);
    A.pasang([p(box(2.4, .4, .7), '#8A5220', 0, .2, 0), p(box(2.1, .12, .45), '#E8C25A', 0, .42, 0)], PADANG.x2 - 2.4, PADANG.z1 + 1.2);
    // padang kosong: palungannya memberi tahu di mana ternaknya
    A.sentuh({ k: 'palungan', nm: 'palungan', p: V(PADANG.x2 - 2.4, .5, PADANG.z1 + 1.2), r: 2, s: 1.2, a: () => (hewan.length && G.letakTernak(0)[0] != 'padang' ? 'Lihat' : ''), f() { G.sapa(G.badan, G.jam.cuaca ? 'Ternaknya berteduh di kandang merah.' : 'Ternaknya ada di kandang merah.'); } });
    // pohon yang bisa digoyang sekali sehari
    POHON.forEach(([x, z, buah], i) => {
      const o = mk(G.pohonB(musim, 'daun', G.benih(x, z))); o.position.set(x, 0, z); A.o.add(o); A.blok(x, z, .6); A.redup.push({ o, x, z, hw: 2.4 });
      pohon.push(A.sentuh({ k: 'pohon' + i, nm: 'pohon', p: V(x, 1.9, z), r: 1.8, s: 1.2, o, sw: 0, a: () => (G.pemilik || S.goyang >> i & 1 ? '' : 'Goyang'), f() {
        this.sw = 1; (G.bunyi('pohon', .5) || tone(300, .3, 'triangle', .12, 180)); puff(V(x, 2.9, z), 16, W.daun[0], 1); S.goyang |= 1 << i;
        const j = buah && musim == 1 ? 'persik' : buah && musim == 2 ? 'apel' : 'kayu'; for (let n = j == 'kayu' && buah ? 1 : 2; n--;) G.jatuhkan(x, z, j);
        G.simpanS(); G.aksi(5, 'pohon' + i);
      }, ef() { this.sw = 1; puff(V(x, 2.9, z), 10, W.daun[0], 1); } }));
    });
    // petak
    for (let i = 0; i < N; i++) A.sentuh({ k: 'petak' + i, nm: 'petak', p: V(PX(i), .3, PZ(i)), r: 1.25, s: .8, petak: 1, a: () => aksiPetak(i), f: () => kerjaPetak(i) });
    // ternak
    for (let i = 0; i < K.MAKS_TERNAK; i++) A.sentuh({ k: 'ternak' + i, nm: 'ternak', get p() { return hewan[i] && hewan[i].o.visible ? hewan[i].o.position : JAUH; }, r: 1.5, s: .7, a: () => aksiTernak(i), f: () => kerjaTernak(i) });
    // kucing rumah
    const kc = G.kucing(); kc.position.set(-16, 0, -7.5); A.o.add(kc); kucing = { o: kc, hx: -16, hz: -7.5, tx: -16, tz: -7.5, w: 1, ikut: 0, lon: 0, lk: 0 };
    A.sentuh({ k: 'kucing', nm: 'kucing', p: kc.position, r: 1.6, s: .7, a: () => 'Elus', f() { kucing.lon = 1; kucing.ikut = 14; (G.bunyi('kucing', .4) || tone(620, .4, 'sawtooth', .06, 380)); puff(kc.position.clone().add(V(0, .7, 0)), 6, '#FFFFFF'); G.sapaDi(kc, 'Meong!'); } });
    // gerbang
    A.gerbang({ sisi: 't', x: 28.4, z: 0, ke: 'desa', tx: -25.5, tz: 0, ry: PI / 2 });
    A.gerbang({ sisi: 'u', x: 0, z: -22.6, ke: 'hutan', tx: 0, tz: 19.5, ry: PI });
    A.tik.push(tik);
  },
  masuk() { js = {}; for (const k in bagianG) if (bagianG[k]) { D.remove(bagianG[k]); buang(bagianG[k]); bagianG[k] = null; } hewan = []; G.segarLadang(); },
  keluar() { selesaiTaruh(); },
};
function tik(d) {
  const t = G.t;
  let ramai = 0;
  hewan.forEach((h, i) => {
    const o = h.o, [di, k, arah] = G.letakTernak(i); h.lon = Math.max(0, h.lon - d * 2); o.visible = di == 'padang' || di == 'luar';
    if (di == 'luar') { // berjalan antara padang rumput dan pintu kandang
      h.baru = h.di != 'luar' && arah < 0; if (h.di != 'luar') { if (h.di != 'padang') { h.x = rnd(PADANG.x1 + 1.2, PADANG.x2 - 1.2); h.z = rnd(PADANG.z1 + 2.4, PADANG.z2 - 1.2); } else { h.x = o.position.x; h.z = o.position.z; } }
      if (h.di == 'padang' && !i && G.bermain && !G.pemilik) G.sapa(G.badan, 'Hari sudah sore. Ternakku pulang ke kandang!');
      G.diJalur(h, [[h.x, h.z], [19, 6.6], [19, 4.4], [KANDANG.x, KANDANG.z + 4], [KANDANG.x, KANDANG.z + 2.2]], k, arah, d); ramai = 1;
    }
    else if (di == 'padang' && h.di && h.di != 'padang' && h.di != 'luar') { o.position.x = h.x; o.position.z = h.z; } // waktu melompat (tidur, layar mati)
    h.di = di; G.goyangTanda(h); if (di != 'padang') return;
    h.w -= d;
    if (h.w < 0) { h.w = rnd(2, 6); h.x = rnd(PADANG.x1 + 1.2, PADANG.x2 - 1.2); h.z = rnd(PADANG.z1 + 1.2, PADANG.z2 - 1.2); }
    const x = h.x - o.position.x, z = h.z - o.position.z, n = Math.hypot(x, z);
    if (n > .1) { const k = Math.min(n, d * .8); o.position.x += x / n * k; o.position.z += z / n * k; let a = Math.atan2(x, z) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.rotation.y += a * Math.min(1, d * 5); }
    o.position.y = (n > .1 ? Math.abs(Math.sin(t * 9)) * .05 : 0) + Math.sin(h.lon * PI) * .5;
  });
  // pintu kandang terbuka selama ternak lewat
  bukaPintu += ((ramai ? 1 : 0) - bukaPintu) * Math.min(1, d * 3); daun.forEach((o, i) => { o.rotation.y = (i ? 1 : -1) * bukaPintu * 1.9; });
  for (const a of pohon) { a.sw = Math.max(0, a.sw - d); a.o.rotation.z = Math.sin(t * 26) * a.sw * .06; }
  if (kucing) {
    const h = kucing, o = h.o; h.w -= d; h.ikut = Math.max(0, h.ikut - d); h.lon = Math.max(0, h.lon - d * 2);
    let gx = h.tx, gz = h.tz, s = 1.2;
    if (h.ikut) { gx = pl.position.x - Math.sin(pl.rotation.y) * 1.3; gz = pl.position.z - Math.cos(pl.rotation.y) * 1.3; s = 4.6; } else if (h.w < 0) { const a = rnd(0, PI * 2), r = rnd(0, 2.5); h.tx = h.hx + Math.cos(a) * r; h.tz = h.hz + Math.sin(a) * r; h.w = rnd(2, 6); }
    const x = gx - o.position.x, z = gz - o.position.z, n = Math.hypot(x, z);
    if (n > .15) { const k = Math.min(s * d, n); o.position.x += x / n * k; o.position.z += z / n * k; G.dorong(o.position, .25); let da = Math.atan2(x, z) - o.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); o.rotation.y += da * Math.min(1, d * 8); h.lk += d * 10; }
    o.position.y = Math.abs(Math.sin(h.lk)) * .05 + Math.sin(h.lon * PI) * .7;
  }
  const tr = G.taruh; if (tr) { const a = tempatTaruh(); sorot.position.set(HALAMAN.x + a.x, .07, HALAMAN.z + a.z); sorot.material.color.set(a.ok ? '#FFFFFF' : '#E0483A'); if (tr.o) tr.o.position.set(HALAMAN.x + a.x, .05 + Math.sin(t * 5) * .05, HALAMAN.z + a.z); }
}
}
