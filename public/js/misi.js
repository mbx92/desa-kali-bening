'use strict';
// Level, exp, kotak dialog warga, dan jalannya misi. Kalimat, langkah, dan hadiahnya ada di cerita.js.
{
const { $, S, JB, BARANG, TANAMAN, WARGA, MISI, KELOMPOK } = G;
const MAKS_AKTIF = 3, dariId = Object.fromEntries(MISI.map((m) => [m.id, m]));
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const kecil = (x) => x.toLowerCase();

// ===== LEVEL =====
// levelnya selalu dihitung dari jumlah exp, jadi yang disimpan hanya S.exp
G.levelDari = (exp) => { let l = 1; while (l < G.MAKS_LEVEL && exp >= G.expNaik(l)) exp -= G.expNaik(l++); return { l, isi: exp, naik: G.expNaik(l), puncak: l >= G.MAKS_LEVEL }; };
G.level = () => G.levelDari(S.exp).l;
const terbuka = (l) => MISI.filter((m) => m.lv == l).length;
// menambah exp. Mengembalikan level baru kalau naik, atau 0. Hadiah koinnya langsung diberikan.
function tambahExp(n) {
  const l = G.level(); S.exp = Math.min(999999, S.exp + n); const b = G.level(); if (b == l) return 0;
  for (let i = l + 1; i <= b; i++) S.koin = Math.min(999999, S.koin + G.koinLevel(i));
  return b;
}
function rayakan() { G.nyanyi(); G.lompat(); G.puff(G.pl.position.clone().add(G.V(0, 1.8, 0)), 26, '#FFC94A'); }

// ===== KOTAK DIALOG =====
// siapa: kunci WARGA, atau 'aku' untuk pemain. isi: kalimat, atau {x, daftar: [...], hadiah: [[gambar, teks]]}. pilihan: [{n, f, sec}] di kalimat terakhir
let dlg = null, bukaPada = 0;
const foto = (id) => G.IKON[id == 'aku' ? G.ikonWajah(G.gaya) : G.ikonWarga(id)] || '';
function gambarDialog() {
  const d = dlg, a = d.isi[d.i], h = typeof a == 'string' ? { x: a } : a, akhir = d.i == d.isi.length - 1, w = WARGA[d.siapa];
  $('bfoto').src = foto(d.siapa); $('bfoto').style.background = w ? w.c : '#FFE3A0'; $('bnama').textContent = w ? w.n : (G.P && G.P.nama) || 'Aku'; $('bperan').textContent = w ? w.p : `Level ${G.level()}`;
  $('bkata').textContent = h.x; const t = $('btambah'); t.replaceChildren(); t.hidden = !h.daftar && !h.hadiah;
  if (h.daftar) { const o = el('ol', 'lk2'); h.daftar.forEach((x) => { const l = el('li', 'ok', x); o.append(l); }); t.append(o); }
  if (h.hadiah) { const o = el('div', 'hd'); h.hadiah.forEach(([i, x]) => { const s = el('span'); if (i) { const m = el('img'); m.src = G.ikon(i); m.alt = ''; s.append(m); } s.append(el('b', '', x)); o.append(s); }); t.append(o); }
  const tombol = akhir ? d.pilihan : [{ n: 'Lanjut', f: maju }];
  $('btombol').replaceChildren(...tombol.map((p, i) => { const b = el('button', p.sec ? 'sec' : '', p.n); b.onclick = (e) => { e.stopPropagation(); if (performance.now() - bukaPada < 250) return; G.tone(440, .06, 'sine', .08); p.f(); }; if (!i) setTimeout(() => b.isConnected && b.focus({ preventScroll: true })); return b; }));
  $('btitik').textContent = d.isi.length > 1 ? `${d.i + 1}/${d.isi.length}` : '';
  G.ucap(h.x);
}
function maju() { if (dlg && dlg.i < dlg.isi.length - 1) { dlg.i++; gambarDialog(); } }
G.bincang = function (siapa, isi, pilihan) {
  G.tutup(); G.panel = true; G.tj = G.hold = null; G.lepasAnalog(); G.lepasTombol(); $('sapa').hidden = true; G.sp = null; G.bukaEmote(false);
  dlg = { siapa, isi, i: 0, pilihan: pilihan || [{ n: 'Tutup', f: G.tutup }] }; bukaPada = performance.now(); $('bincang').hidden = false; gambarDialog();
};
// menyentuh kotaknya sama dengan menekan Lanjut
$('bincang').onclick = () => { if (performance.now() - bukaPada > 250) maju(); };

// ===== KEADAAN MISI =====
// S.misi.aktif: [[id, langkah, hitungan]], yang pertama ditampilkan di layar. S.misi.selesai: [id]
const aktif = () => S.misi.aktif, rekam = (id) => aktif().find((a) => a[0] == id), beres = (id) => S.misi.selesai.includes(id);
G.rapikanMisi = () => { S.misi.aktif = aktif().filter(([id, l]) => dariId[id] && !beres(id) && l < dariId[id].L.length); };
G.rapikanMisi();   // simpanan pertama sudah dimuat sebelum daftar misi ada
const langkah = (a) => dariId[a[0]].L[a[1]];
const nama = (j) => (KELOMPOK[j] || BARANG[j]).n, punya = (j) => (KELOMPOK[j] ? KELOMPOK[j].j.reduce((n, k) => n + S.tas[k], 0) : S.tas[j]);
const kurang = (l) => (l.b || []).filter(([j, n]) => punya(j) < n);
// menyerahkan barang. Dari kelompok, yang paling murah diserahkan lebih dulu.
function serahkan([j, n]) { for (const k of KELOMPOK[j] ? [...KELOMPOK[j].j].sort((a, b) => BARANG[a].h - BARANG[b].h) : [j]) { const x = Math.min(n, S.tas[k]); S.tas[k] -= x; n -= x; } }
// misi warga ini yang belum selesai, menurut urutan; hanya satu yang ditawarkan
const berikut = (w) => MISI.find((m) => m.w == w && !beres(m.id));
const tawaran = (w) => { const m = berikut(w); return m && !rekam(m.id) && G.level() >= m.lv ? m : null; };
const antaran = (w) => aktif().find((a) => { const l = langkah(a); return l.ke == w && !kurang(l).length; });
// tanda di atas kepala: 'antar' ada yang bisa diserahkan atau disampaikan, 'tawar' butuh bantuan
G.tandaWarga = (w) => (antaran(w) ? 'antar' : tawaran(w) ? 'tawar' : '');
// kemajuan langkah sekarang: [sudah, dari], atau null kalau tidak dihitung
function hitung(a) { const l = langkah(a); if (l.k) return [a[2], l.n]; if (l.j) return [Math.min(l.n, punya(l.j)), l.n]; const k = kurang(l)[0]; return k ? [punya(k[0]), k[1]] : null; }
const teksLangkah = (a) => { const l = langkah(a), k = l.ke ? kurang(l)[0] : null; return k ? `Siapkan ${kecil(nama(k[0]))}` : l.x; };

let kabarT = 0;
function kabari(x) { clearTimeout(kabarT); kabarT = setTimeout(() => { if (G.bermain && !G.panel && !G.masak && !G.terlelap) G.sapa(G.badan, x); }, 1500); }
function lanjut(a, x = 'Satu langkah selesai!') { a[1]++; a[2] = 0; G.bunyi('berhasil', .3) || G.tone(660, .2, 'triangle', .14, 990); kabari(`${x} Berikutnya: ${kecil(langkah(a).x[0]) + langkah(a).x.slice(1)}.`); G.kedipMisi(); }
// langkah mengumpulkan selesai begitu barangnya cukup. Dipanggil tiap HUD disegarkan.
function periksa() {
  let ubah = false;
  for (const a of aktif()) for (;;) {
    const l = langkah(a); if (l.j && punya(l.j) >= l.n) lanjut(a); else if (l.k && l.hujan && G.jam.tahu && G.jam.cuaca == 1) lanjut(a, 'Hujan membantumu menyiram!'); else break;
    ubah = true;
  }
  if (ubah) G.simpanS();
}
// setiap kegiatan pemain lewat sini (dipanggil dari G.catat)
G.misiCatat = function (n) {
  if (!G.bermain) return; let ubah = false;
  for (const k in G.EXP_KEGIATAN) if (n.startsWith(k)) { ubah = true; const l = tambahExp(G.EXP_KEGIATAN[k]); if (l) { rayakan(); kabari(`Naik ke level ${l}! Dapat ${G.koinLevel(l)} koin.`); } }
  for (const a of aktif()) { const l = langkah(a); if (!l.k || !n.startsWith(l.k)) continue; ubah = true; if (++a[2] >= l.n) lanjut(a); }
  if (ubah) { G.simpanS(); G.segarMisi(); }
};

// ===== BICARA DENGAN WARGA =====
const giliran = {};
// toko: {n: tulisan tombol, f: membuka tokonya}
G.bicara = function (w, toko) {
  const a = antaran(w); if (a) return kerjakan(a);
  const W = WARGA[w], m = tawaran(w), tunggu = aktif().find((x) => langkah(x).ke == w), punyaku = aktif().find((x) => dariId[x[0]].w == w), pilihan = [], isi = [];
  if (tunggu) isi.push(`Barangnya belum cukup, ya? ${kurang(langkah(tunggu)).map(([j, n]) => `${nama(j)} baru ${punya(j)} dari ${n}`).join(', ')}. Tidak apa-apa, pelan-pelan saja.`);
  else if (punyaku) isi.push(`Terima kasih sudah mau membantu! Sekarang: ${kecil(teksLangkah(punyaku)[0]) + teksLangkah(punyaku).slice(1)}.`);
  else if (m) { isi.push(m.panggil); pilihan.push({ n: 'Ada apa?', f: () => tawarkan(m) }); }
  else { giliran[w] = (giliran[w] == null ? -1 : giliran[w]) + 1; isi.push(W.sapa[giliran[w] % W.sapa.length]); }
  if (toko) pilihan.push({ n: toko.n, f: () => { G.tutup(); toko.f(); }, sec: pilihan.length > 0 });
  pilihan.push({ n: 'Dadah!', f: G.tutup, sec: true }); G.bincang(w, isi, pilihan);
};
function tawarkan(m) {
  G.bincang(m.w, [...m.minta, { x: `Tujuannya: ${m.tujuan}`, hadiah: [['', `${m.L.length} langkah`], ['', `+${m.hadiah.exp} exp`], ...(m.hadiah.koin ? [['koin', `+${m.hadiah.koin}`]] : []), ...G.hadiahGaya(m.id)] }], [
    { n: 'Aku bantu!', f() {
      if (aktif().length >= MAKS_AKTIF) return G.bincang(m.w, [`Kamu sedang membantu ${MAKS_AKTIF} orang. Selesaikan salah satu dulu, lalu kembali ke sini, ya.`]);
      aktif().unshift([m.id, 0, 0]); let x = [m.terima];
      if (m.bekal == 'benih') { const t = TANAMAN.filter((t) => t.m == G.musim()).sort((p, q) => p.b - q.b)[0]; S.benih[t.j] = Math.min(999, S.benih[t.j] + 3); S.pilih = t.j; x.push(`Ini 3 benih ${kecil(BARANG[t.j].n)} untukmu.`); }
      G.nyanyi(); G.catat('menerima misi'); G.ubah(); x.push({ x: `Langkah pertama: ${kecil(m.L[0].x[0]) + m.L[0].x.slice(1)}. ${m.L[0].c}` }); G.bincang(m.w, x, [{ n: 'Siap!', f: G.tutup }]);
    } }, { n: 'Nanti dulu', f: G.tutup, sec: true }]);
}
// langkah bicara atau mengantar yang syaratnya sudah lengkap
function kerjakan(a) {
  const m = dariId[a[0]], l = langkah(a); (l.b || []).forEach(serahkan); const isi = [...l.kata];
  if (l.beri) { l.beri.forEach(([j, n]) => G.dapat(j, n)); isi.push({ x: 'Ini untuk dibawa.', hadiah: l.beri.map(([j, n]) => [j, `${BARANG[j].n} ×${n}`]) }); }
  G.bunyi('berhasil', .3) || G.tone(660, .2, 'triangle', .14, 990);
  if (a[1] < m.L.length - 1) {
    a[1]++; a[2] = 0; G.catat('langkah misi'); G.ubah(); const b = langkah(a); isi.push({ x: `Langkah ${a[1] + 1} dari ${m.L.length}: ${kecil(b.x[0]) + b.x.slice(1)}. ${b.c}` });
    return G.bincang(l.ke, isi, [{ n: 'Siap!', f: G.tutup }]);
  }
  // misi selesai: hadiah, lalu mengingat lagi semua langkahnya
  S.misi.aktif = aktif().filter((x) => x !== a); S.misi.selesai.push(m.id);
  const H = m.hadiah, dapat = [['', `+${H.exp} exp`]]; let koin = H.koin || 0;
  if (H.pancing) { if (S.pancing) koin += 60; else { S.pancing = 1; dapat.push(['pancing', 'Pancing']); } }
  if (koin) { S.koin = Math.min(999999, S.koin + koin); dapat.push(['koin', `+${koin}`]); }
  (H.b || []).forEach(([j, n]) => { G.dapat(j, n); dapat.push([j, `${BARANG[j].n} ×${n}`]); });
  dapat.push(...G.hadiahGaya(m.id));
  const naik = tambahExp(H.exp); rayakan(); G.catat('misi selesai'); G.ubah();
  isi.push({ x: `Tujuan tercapai! ${m.tujuan}`, daftar: m.L.map((x) => x.x) }, { x: m.pelajaran, hadiah: dapat });
  G.bincang(l.ke, isi, [{ n: 'Hore!', f: () => (naik ? rayakanLevel(naik) : G.tutup()) }]);
}
function rayakanLevel(l) {
  rayakan(); const n = terbuka(l);
  G.bincang('aku', [{ x: `Aku naik ke level ${l}!${n ? ` Ada ${n} misi baru dari warga.` : ''}${G.gayaTerbuka(l - 1, l) ? ' Lemari gayaku juga bertambah.' : ''}`, hadiah: [['koin', `+${G.koinLevel(l)}`]] }], [{ n: 'Asyik!', f: G.tutup }]);
}

// ===== DI LAYAR =====
let kunciL = '', kedipT = 0;
G.kedipMisi = () => { const b = $('misi'); b.classList.add('baru'); clearTimeout(kedipT); kedipT = setTimeout(() => b.classList.remove('baru'), 2400); };
G.segarMisi = function () {
  if (!G.bermain) return; periksa();
  const v = G.levelDari(S.exp), a = aktif()[0], h = a && hitung(a), rf = !a || G.kini && G.festivalKini() && G.kini.id == G.festivalKini().di ? G.ringkasFestival() : null, rm = rf || (a ? null : G.ringkasBangun()), k = JSON.stringify([S.exp, a, h, a && teksLangkah(a), rm]); if (k === kunciL) return; kunciL = k;
  $('lvAngka').textContent = v.l; $('level').style.setProperty('--exp', (v.puncak ? 100 : Math.round(v.isi / v.naik * 100)) + '%'); $('level').setAttribute('aria-label', `Level ${v.l}, exp ${v.isi} dari ${v.naik}`);
  const m = a && !rf && dariId[a[0]]; $('mfoto').hidden = !m && !rm; $('mseru').hidden = !!m || !!rm; $('misi').classList.toggle('ada', !!m || !!rm); if (rm) { $('mfoto').src = G.ikon(rf ? 'fest' + G.musim() : 'rumah' + S.bangun.t); $('mfoto').style.background = '#CBE3B8'; } if (m) { $('mfoto').src = foto(m.w); $('mfoto').style.background = WARGA[m.w].c; }
  $('mjudul').textContent = m ? m.n : rm ? rm[0] : 'Misi'; $('mlangkah').textContent = m ? `${teksLangkah(a)}${h ? ` ${h[0]}/${h[1]}` : ''}` : rm ? rm[1] : '';
};
// buku misi: tujuan, semua langkah, dan cara mengerjakan langkah yang sekarang
G.bukaMisi = function () {
  const v = G.levelDari(S.exp), kartu = (m, x) => ({ i: G.ikonWarga(m.w), n: m.n, x });
  const tawar = MISI.filter((m) => tawaran(m.w) === m), kunci = MISI.filter((m) => berikut(m.w) === m && G.level() < m.lv);
  const rm = G.ringkasBangun(), rf = G.ringkasFestival();
  G.buka('Misi menolong', aktif().length ? 'Tujuan tercapai selangkah demi selangkah.' : 'Datangi warga yang punya tanda seru. Mereka butuh bantuanmu!', [
    ['Festival', rf ? [{ i: 'fest' + G.musim(), n: rf[0], x: rf[1] }] : []], ['Rumahku', rm ? [{ i: 'rumah' + S.bangun.t, n: rm[0], x: rm[1] }] : []], ['Yang butuh bantuan', tawar.map((m) => kartu(m, `${WARGA[m.w].n} · ${WARGA[m.w].di}`))], ['Nanti', kunci.map((m) => ({ ...kartu(m, `Terbuka di level ${m.lv}`), redup: 1 }))], [`Sudah ditolong: ${S.misi.selesai.length} dari ${MISI.length}`, MISI.filter((m) => beres(m.id)).map((m) => kartu(m, WARGA[m.w].n))]]);
  const atas = el('div', 'lvk'), br = el('span', 'bar'), is = el('i'); is.style.width = (v.puncak ? 100 : v.isi / v.naik * 100) + '%'; br.append(is); atas.append(el('b', '', `Level ${v.l}`), br, el('span', '', v.puncak ? 'Level tertinggi' : `${v.isi}/${v.naik} exp`));
  const misi = aktif().map((a, i) => {
    const m = dariId[a[0]], k = el('section', 'mk' + (i ? '' : ' utama')), g = el('img'), t = el('div', 'mj'), o = el('ol', 'lk2'); g.src = foto(m.w); g.alt = WARGA[m.w].n; g.style.background = WARGA[m.w].c;
    t.append(el('b', '', m.n), el('span', '', `Menolong ${WARGA[m.w].n}`), el('span', 'tj', `Tujuan: ${m.tujuan}`)); const kp = el('div', 'mh'); kp.append(g, t); k.append(kp);
    m.L.forEach((l, n) => { const h = n == a[1] && hitung(a), li = el('li', n < a[1] ? 'ok' : n == a[1] ? 'kini' : '', l.x + (h ? ` (${h[0]}/${h[1]})` : '')); if (n == a[1]) li.append(el('small', '', l.c)); o.append(li); }); k.append(o);
    if (i) { const b = el('button', 'sec', 'Kerjakan ini dulu'); b.onclick = () => { S.misi.aktif = [a, ...aktif().filter((x) => x !== a)]; G.ubah(); G.bukaMisi(); }; k.append(b); }
    return k;
  });
  $('kartu').prepend(atas, ...misi);
};
$('misi').onclick = $('level').onclick = () => { if (G.bermain && !G.terlelap && !G.sedangPindah() && !G.panel) G.bukaMisi(); };

// ===== WARGA DI DALAM AREA =====
// tanda seru (butuh bantuan) dan centang (ada yang bisa diserahkan) di atas kepala
const tanda = {};
function bahanTanda(j) {
  if (tanda[j]) return tanda[j]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = j == 'antar' ? '#14705A' : '#FFC94A'; x.strokeStyle = '#FFFFFF'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.stroke();
  x.strokeStyle = x.fillStyle = j == 'antar' ? '#FFFFFF' : '#3A1715'; x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (j == 'antar') { x.moveTo(38, 66); x.lineTo(57, 85); x.lineTo(91, 45); x.stroke(); } else { x.moveTo(64, 34); x.lineTo(64, 70); x.stroke(); x.beginPath(); x.arc(64, 93, 8.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); return tanda[j] = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false });
}
// menaruh warga: tokohnya, tanda di atas kepalanya, dan sentuhan untuk bicara. dz: arah pemain berdiri
G.pasangWarga = function (A, id, x, z, { tinggi = 2.6, dz = 1.5, toko } = {}) {
  const W = WARGA[id], o = G.warga(A, G.orang(W.o), x, z, tinggi), s = new THREE.Sprite(bahanTanda('tawar')); s.scale.setScalar(.8); s.visible = false; s.renderOrder = 9; A.o.add(s); let t = 0;
  A.tik.push((d) => { t -= d; if (t < 0) { t = .4; const j = G.bermain ? G.tandaWarga(id) : ''; s.visible = !!j; if (j) s.material = bahanTanda(j); } s.position.set(x, tinggi + .35 + (G.calm.matches ? 0 : Math.sin(G.t * 3) * .08), z); });
  A.sentuh({ k: id, nm: W.n, p: G.V(x, 1.2, z + dz), r: 2.3, s: 1.5, a: () => 'Bicara', f() { o.userData.lambai = 1.6; G.bicara(id, toko); } }); return o;
};
}
