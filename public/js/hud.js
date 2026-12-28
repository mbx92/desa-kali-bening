'use strict';
// Antarmuka: balon ucapan, panel kartu, gambar barang, tas, dan HUD (jam, koin, tenaga).
{
const { K, $, PI, V, p, mk, buang, S, JB, BARANG, TANAMAN, TERNAK, HIASAN, box, cyl, sph, cone, tor, PRISMA } = G;

// ---- balon ucapan di atas tokoh
G.sp = null;
G.sapaDi = function (o, x) { G.sp = { o, t: Math.max(2.8, x.length * .075) }; $('sapa').textContent = x; $('sapa').hidden = false; };
G.sapa = function (o, x) { G.sapaDi(o === G.badan ? G.pl : o, x); G.ucap(x); };

// ---- catatan uji main untuk orang tua
let runs = []; try { runs = JSON.parse(localStorage.getItem('desa-runs') || '[]'); } catch (e) {}
G.run = null; G.runs = runs;
G.simpanRun = () => { try { localStorage.setItem('desa-runs', JSON.stringify(runs.slice(-30))); } catch (e) {} };
G.catat = (n) => { if (G.run) G.run.s[n] = (G.run.s[n] || 0) + 1; G.misiCatat(n); };

// ---- gambar barang untuk kartu, dipotret sekali dari model 3D-nya
const IKON = {};
// studio foto dibuka sekali untuk beberapa potret berurutan (menyiapkannya paling lama), lalu ditutup setelah 5 detik tidak dipakai
let studio = null, tutupS = 0;
function bukaStudio() {
  if (!studio) {
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new THREE.Scene(), l = new THREE.DirectionalLight('#FFF1D0', 2.2);
    l.position.set(3, 6, 5); s.add(new THREE.HemisphereLight('#FFFFFF', '#B9A27A', 1.8), l); studio = { r, s, c: new THREE.PerspectiveCamera(30, 1, .05, 80), u: 0 };
  }
  clearTimeout(tutupS); tutupS = setTimeout(() => { studio.r.dispose(); studio.r.forceContextLoss(); studio = null; }, 5000); return studio;
}
function potret(M, wajah) {
  try {
    const st = bukaStudio(), { r, s, c } = st, uk = wajah == 'badan' ? 240 : 120; if (st.u != uk) r.setSize(st.u = uk, uk, false);
    for (const j in M) {
      if (j == 'tinggi') continue; const o = M[j](); s.add(o);
      if (wajah) { const [y, z] = wajah == 'warga' ? [1.5, 2.7] : wajah == 'badan' ? (M.tinggi ? [1.45, 6.2] : [1.24, 5.3]) : [1.62, 3.5]; c.position.set(.5, y + .08, z); c.lookAt(0, y, 0); }
      else { const b = new THREE.Box3().setFromObject(o), m = b.getCenter(V()), u = b.getSize(V()).length(); c.position.set(m.x + u * .8, m.y + u * .7, m.z + u * 1.7); c.lookAt(m); }
      r.render(s, c); IKON[j] = r.domElement.toDataURL(); s.remove(o); buang(o);
    }
  } catch (e) { console.warn('ikon', e); }
}
// kosmetik dipotret satu per satu, hanya yang akan terlihat. k: 'k-<tempat>-<id>'
function potretKosmetik(k) {
  const a = G.KOSMETIK.find((a) => `k-${a.t}-${a.id}` == k); if (!a) return;
  potret({ [k]: () => { const o = mk(a.m()); if (a.t != 'motif') return o; const g = new THREE.Group(); g.add(mk([p(G.cap(.28, .3), G.BAJU[1], 0, .74, 0, { s: [1, 1, .85] })]), o); return g; } });
}
// kartu kosmetik tampil dulu, gambarnya menyusul sedikit demi sedikit (sekitar 10 md tiap bingkai) supaya game tidak macet
const KOSONG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', antre = new Map(); let jalan = false;
function gilir() {
  const t = performance.now();
  for (const [k, m] of antre) { antre.delete(k); if (!m.isConnected) continue; m.src = ikon(k); if (performance.now() - t > 10) break; }
  jalan = antre.size > 0; if (jalan) requestAnimationFrame(() => setTimeout(gilir));
}
function pasangIkon(m, k) {
  if (!k.startsWith('k-') || IKON[k]) { m.src = ikon(k); return; }
  m.src = KOSONG; antre.set(k, m); if (!jalan) { jalan = true; requestAnimationFrame(() => setTimeout(gilir)); }
}
function ikon(k) {
  if (k.startsWith('k-')) { if (!IKON[k]) potretKosmetik(k); return IKON[k] || ''; }
  if (!IKON.siap) {
    IKON.siap = 1;
    const M = {
      koin: () => mk([p(cyl(.4, .4, .1, 24), '#FFC94A', 0, .4, 0, { r: [PI / 2, 0, 0] }), p(cyl(.28, .28, .12, 24), '#F0B02E', 0, .4, 0, { r: [PI / 2, 0, 0] })]),
      dinding: () => mk([p(box(.9, .6, .2), '#F6B9A8', 0, .3, 0), p(cyl(.22, .18, .4, 14), '#3B8FD0', .45, .2, .4)]),
      atap: () => mk([p(PRISMA, '#C9523A', 0, .4, 0, { r: [0, 0, PI / 2], s: [.5, 1.6, .7] })]),
      angkat: () => mk([p(box(.5, .5, .5), '#C98443', 0, .25, 0), p(cone(.3, .35, 4), '#14705A', 0, .95, 0), p(box(.16, .3, .16), '#14705A', 0, .7, 0)]),
      tidur: () => mk([p(box(1.5, .3, .9), '#8A5A34', 0, .15, 0), p(box(1.4, .2, .8), '#FFFFFF', 0, .4, 0), p(box(.9, .22, .82), '#5B8FD0', .25, .44, 0), p(box(.4, .16, .6), '#FFF6E3', -.45, .56, 0), p(box(.12, .8, .9), '#8A5A34', -.75, .4, 0)]),
      kalender: () => mk([p(box(1, 1, .1), '#FFFFFF', 0, .6, 0), p(box(1, .28, .12), '#E0483A', 0, .98, 0), ...[-.25, .05, .35].flatMap((x) => [.62, .35].map((y) => p(box(.18, .16, .12), '#BDB3A4', x - .05, y, 0)))]),
      cerah: () => mk([p(sph(.38), '#FFC94A', 0, .6, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => p(box(.08, .24, .08), '#FFB02E', Math.sin(i * PI / 4) * .6, .6 + Math.cos(i * PI / 4) * .6, 0, { r: [0, 0, -i * PI / 4] }))]),
      hujan: () => mk([p(sph(.3), '#DCE6EC', -.25, .75, 0), p(sph(.36), '#EEF3F6', .1, .82, 0), p(sph(.26), '#DCE6EC', .42, .72, 0), ...[-.3, .05, .4].map((x) => p(sph(.07, 6, 5), '#5EC1DE', x, .32, 0, { s: [1, 1.8, 1] }))]),
      hadiah: () => mk([p(box(.8, .6, .8), '#E0483A', 0, .3, 0), p(box(.84, .16, .84), '#C9382A', 0, .68, 0), p(box(.16, .78, .86), '#FFC94A', 0, .39, 0), p(box(.86, .78, .16), '#FFC94A', 0, .39, 0), p(tor(.14, .05), '#FFC94A', -.14, .86, 0, { r: [0, 0, .5] }), p(tor(.14, .05), '#FFC94A', .14, .86, 0, { r: [0, 0, -.5] })]),
      alat0: () => mk([p(cyl(.05, .05, 1.3, 8), '#C98443', 0, .65, 0, { r: [0, 0, .5] }), p(box(.5, .08, .3), '#9A9488', -.36, 1.2, 0, { r: [0, 0, 1.1] })]),
      alat1: () => mk([p(cyl(.34, .3, .6, 16), '#5B8FD0', 0, .3, 0), p(cyl(.06, .09, .6, 8), '#5B8FD0', .5, .42, 0, { r: [0, 0, -.9] }), p(cyl(.14, .1, .08, 12), '#3F6FA8', .76, .62, 0, { r: [0, 0, -.9] }), p(tor(.24, .05, PI), '#3F6FA8', -.3, .36, 0, { r: [0, 0, PI / 2] })]),
      air: () => mk([p(sph(.34), '#5EC1DE', 0, .38, 0), p(cone(.3, .5, 14), '#5EC1DE', 0, .82, 0)]),
      pancing: () => mk([p(cyl(.03, .05, 1.8, 8), '#C98443', 0, .9, 0, { r: [0, 0, -.6] }), p(cyl(.012, .012, 1, 4), '#3A1715', .52, 1.14, 0), p(sph(.1, 8, 6), '#E0483A', .52, .6, 0)]),
      lemari: () => mk([p(box(1, 1.5, .5), '#A8703C', 0, .85, 0), ...[-1, 1].flatMap((i) => [p(box(.44, 1.3, .05), '#C98443', i * .235, .85, .26), p(sph(.04, 8, 6), '#FFC94A', i * .06, .85, .31), p(box(.12, .12, .4), '#8A5220', i * .4, .05, 0)]), p(box(1.12, .1, .6), '#8A5220', 0, 1.62, 0)]),
      kuda: G.kuda,
      kandang: () => mk([...G.pagarB(-1, 0, 1, 0), ...G.pagarB(-1, 0, -1, -1.2), ...G.pagarB(1, 0, 1, -1.2), p(sph(.3), '#FFF8F0', 0, .35, -.6)]),
    };
    for (const j of JB) M[j] = BARANG[j].m; TERNAK.forEach((a, i) => M['ternak' + i] = a.m); HIASAN.forEach((a, i) => M['hias' + i] = a.m);
    for (let i = 1; i <= 3; i++) M['rumah' + i] = () => G.rumahku([i, K.PALU, S.rumah[2], S.rumah[3], ...(i == 1 ? [1, 1] : [2, 0])]);
    G.FESTIVAL.forEach((f, i) => M['fest' + i] = () => mk(f.ikon()));
    for (let i = 0; i < G.TAMBAHAN.length; i++) M['tambah' + i] = () => G.rumahku([1, K.PALU, 0, 0, 1, 1, 1 << i]);
    potret(M);
  }
  return IKON[k] || '';
}
// wajah tokoh untuk daftar pemain dan teman
G.ikonWajah = function (gy) { const k = 'w' + JSON.stringify(gy); if (!IKON[k]) potret({ [k]: () => G.rupa(gy) }, true); return k; };
// foto warga (lihat WARGA di cerita.js), dipotret dengan ukuran badan yang sama
G.ikonWarga = function (id) { const k = 'g-' + id; if (!IKON[k]) potret({ [k]: () => G.orang({ ...G.WARGA[id].o, k: 1 }) }, 'warga'); return k; };
// pemain utuh dari depan dan belakang, untuk cermin di lemari. Panelnya tampil dulu; sampai potret baru jadi, yang terlihat potret sebelumnya.
let badanKini = '', badanGbr = [KOSONG, KOSONG];
G.pasangCermin = function (ms, gy) {
  const k = JSON.stringify(gy), isi = () => ms.forEach((m, i) => { m.src = badanGbr[i]; }); isi(); if (k == badanKini) return;
  requestAnimationFrame(() => setTimeout(() => {
    if (!ms[0].isConnected) return;
    const f = (r) => () => { const o = G.rupa(gy); G.muat(new THREE.Group(), o, []); o.rotation.y = r; const g = new THREE.Group(); g.add(o); return g; };
    potret({ tinggi: gy.punggung == 'balon', badan0: f(0), badan1: f(Math.PI + .3) }, 'badan'); badanKini = k; badanGbr = [IKON.badan0, IKON.badan1]; isi();
  }));
};
G.ikon = ikon; G.IKON = IKON;

// ---- panel: daftar kartu bergambar. kartu = {i: gambar, n: nama, x: keterangan, f: aksi, off: alasan belum bisa, pilih: sedang dipilih}
G.buka = function (judul, pesan, isi) {
  G.panel = true; G.tj = G.hold = null; G.lepasAnalog(); G.lepasTombol();
  const e = $('panel'), y = e.hidden ? 0 : e.scrollTop; $('judul').textContent = judul; $('pesan').textContent = pesan; $('pkoin').textContent = S.koin;
  $('kartu').replaceChildren(...isi.filter((a) => a[1].length).flatMap(([j, xs]) => {
    const h = document.createElement('h3'), g = document.createElement('div'); h.textContent = j; g.className = 'kt';
    for (const a of xs) {
      const b = document.createElement(a.f ? 'button' : 'div'), m = document.createElement('img'), n = document.createElement('b'), x = document.createElement('span');
      pasangIkon(m, a.i); m.alt = ''; n.textContent = a.n; x.textContent = a.x || ''; b.append(m, n, x);
      if (a.off) b.className = 'off'; if (a.pilih) b.classList.add('pilih'); if (a.redup) b.classList.add('off');
      if (a.f) b.onclick = () => { if (a.off) { G.tolak(); $('pesan').textContent = a.off; G.ucap(a.off); return; } a.f(); };
      g.append(b);
    }
    return [h, g];
  }));
  $('bincang').hidden = true; e.hidden = false; e.scrollTop = y;
};
G.tutup = function () { G.panel = false; G.panelBalai = false; $('panel').hidden = $('bincang').hidden = true; };
$('tutup').onclick = G.tutup; $('panel').onclick = (e) => { if (e.target === $('panel')) G.tutup(); };
addEventListener('keydown', (e) => { if (e.key == 'Escape') { G.tutup(); G.selesaiTaruh(); } });
$('xTaruh').onclick = () => G.selesaiTaruh();

// ---- tas: makan, pilih benih, dan memberi barang ke teman di dekatmu
function bukaTas(pesan) {
  const ada = JB.filter((k) => S.tas[k] > 0), dekat = G.temanDekat();
  const makan = (k) => { if (S.tenaga >= K.TENAGA) { G.tolak(); return bukaTas('Aku masih kenyang dan bertenaga.'); } S.tas[k]--; S.tenaga = Math.min(K.TENAGA, S.tenaga + BARANG[k].e); (G.bunyi('makan', .5) || G.tone(520, .12, 'triangle', .16, 780)); G.puff(G.pl.position.clone().add(V(0, 1.6, 0)), 6, '#FFF0D2'); G.catat('makan'); G.ubah(); bukaTas(`Nyam! Tenagaku jadi ${S.tenaga}.`); };
  G.buka('Isi tasku', pesan || (ada.length ? 'Sentuh makanan untuk memakannya. Hasil panen dijual lewat kotak kirim di ladang.' : 'Tasmu masih kosong. Tanam, siram, lalu panen, yuk!'), [
    ['Barang', ada.map((k) => ({ i: k, n: `${BARANG[k].n} (${S.tas[k]})`, x: BARANG[k].e ? `Makan · tenaga +${BARANG[k].e}` : BARANG[k].h ? `${BARANG[k].h} koin` : '', ...(BARANG[k].e ? { f: () => makan(k) } : {}) }))],
    ...(dekat ? [[`Beri ke ${dekat.nama || 'teman'}`, ada.map((k) => ({ i: k, n: BARANG[k].n, x: 'Beri 1', f() { if (!G.beri(dekat, k)) return bukaTas('Temanku sudah menjauh.'); bukaTas(`${BARANG[k].n} diberikan ke ${dekat.nama || 'teman'}.`); } }))]] : []),
    ['Benih', TANAMAN.filter((a) => S.benih[a.j] > 0).map((a) => ({ i: a.j, n: `${BARANG[a.j].n} (${S.benih[a.j]})`, x: a.j == S.pilih ? 'Dipilih' : G.MUSIM[a.m], pilih: a.j == S.pilih, f() { S.pilih = a.j; G.ubah(); bukaTas(`Benih ${BARANG[a.j].n.toLowerCase()} dipilih.`); } }))],
    ['Penampilan', [G.kartuLemari()]],
    ['Alat', [{ i: 'alat0', n: `Cangkul tingkat ${S.alat[0]}`, x: '' }, { i: 'alat1', n: `Penyiram tingkat ${S.alat[1]}`, x: `Air ${S.air}/${K.ISI_PENYIRAM[S.alat[1]]}` }]]]);
}
$('tasku').onclick = () => bukaTas();
$('benih').onclick = () => G.pilihBenih();
// tombol pulang: bolak-balik antara ladang sendiri dan desa
$('pulang').onclick = () => { if (G.terlelap || G.sedangPindah()) return; if (G.diLadangku()) G.pindah('desa', 0, 4.5); else G.pindah('ladang', -18, -9.5); };
$('bangun').onclick = () => G.bangun();
$('kuda').onclick = () => G.naikKuda(!G.naik);

// ---- HUD: koin, tanggal, jam, tenaga, benih, air, daftar teman
let hudT = 0, temanJs = '';
G.segarHUD = function () {
  G.segarMisi(); $('koin').lastElementChild.textContent = S.koin < 10000 ? S.koin : `${Math.floor(S.koin / 1000)}rb`; $('koin').setAttribute('aria-label', `Koin ${S.koin}`);
  const j = G.pukul(), jam = Math.floor(j) % 24, mnt = Math.floor((j % 1) * 6) * 10, malam = j >= 18.5;
  $('tgl').textContent = `${G.MUSIM[G.musim()].replace('Musim ', '')} ${G.tanggal()}`;
  $('jam').textContent = `${String(jam).padStart(2, '0')}.${String(mnt).padStart(2, '0')}`;
  $('cuaca').className = G.jam.cuaca ? (G.musim() == 3 ? 'salju' : 'hujan') : malam ? 'malam' : 'cerah';
  const t = S.tenaga / K.TENAGA; $('tenagaIsi').style.width = Math.round(t * 100) + '%'; $('tenaga').classList.toggle('lemah', t < .25);
  $('tenaga').setAttribute('aria-label', `Tenaga ${S.tenaga} dari ${K.TENAGA}`);
  const diSini = G.bermain && !!G.kini && G.kini.id == 'ladang', b = $('benih');
  b.hidden = !(diSini && !G.pemilik); $('air').hidden = !diSini;
  if (!b.hidden) { const g = ikon(S.pilih); if (b.firstElementChild.src !== g) b.firstElementChild.src = g; b.lastElementChild.textContent = `${BARANG[S.pilih].n} ${S.benih[S.pilih]}`; }
  $('air').lastElementChild.textContent = S.air; $('air').setAttribute('aria-label', `Isi penyiram ${S.air}`);
  $('pulang').lastElementChild.textContent = G.diLadangku() ? 'Desa' : 'Ladangku';
  $('kuda').hidden = !(G.bermain && S.kuda && !(G.kini && G.kini.def.ruang)); $('kuda').lastElementChild.textContent = G.naik ? 'Turun' : 'Kuda';
  // daftar teman: nama dan area tempat mereka berada
  const ts = G.bermain ? [...G.teman.values()].map((a) => [(a.nama || 'Teman') + (a.level ? ` · Lv ${a.level}` : ''), G.namaArea(a.area) + (a.tidur ? ' · tidur' : ''), G.BAJU[a.gy.baju]]) : [], s = JSON.stringify(ts);
  if (s !== temanJs) { temanJs = s; $('teman').replaceChildren(...ts.map(([n, a, c]) => { const d = document.createElement('div'), i = document.createElement('i'), b2 = document.createElement('b'), sp = document.createElement('span'); i.style.background = c; b2.textContent = n; sp.textContent = a; d.append(i, b2, sp); return d; })); $('teman').hidden = !ts.length; }
};
G.tikHUD = function (d) { hudT -= d; if (hudT < 0) { hudT = .5; if (G.bermain) G.segarHUD(); } };
G.tampilHUD = function (y) { for (const k of ['atas', 'alat', 'emo', 'aksi', 'analog']) $(k).hidden = !y; if (!y) { $('teman').hidden = $('sapa').hidden = $('tidur').hidden = true; G.sp = null; } };
G.bukaEmote = function (x) { $('emo').classList.toggle('buka', x); $('senyum').setAttribute('aria-expanded', x); };
}
