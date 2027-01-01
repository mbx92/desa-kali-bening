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
const NAMA_RUANG = { kafe: 'Kafe', kedai: 'Kedai Pantai', pondok: 'Pondok Kayu', aula: 'Aula Kastel' };
const benda = {}; for (const j in BAHAN) benda[j] = BAHAN[j]; for (const r of RESEP) benda[r.id] = r;

// ----- simpanan: isi tas, masakan yang sudah dibuat, resep yang sudah diketahui -----
const KUNCI = 'kenney-dapur', S = M.S = { tas: {}, masakan: {}, resep: {} };
try { const x = JSON.parse(localStorage.getItem(KUNCI) || '{}'); for (const k of ['tas', 'masakan', 'resep']) if (x[k] && typeof x[k] === 'object') for (const j in x[k]) if (benda[j]) S[k][j] = Math.max(0, Math.min(999, x[k][j] | 0)); } catch (e) { /* mulai kosong */ }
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
// c: { Sc, scene, R, aku, nada, tas: tombol, buku: panel, kabar: el, ikonLatar }
M.pasang = (c) => {
  const { Sc, aku, nada } = c, el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi != null) e.textContent = isi; return e; };
  // --- kabar singkat di atas layar
  let kabarT = 0; const kabar = (x) => { c.kabar.textContent = x; c.kabar.style.opacity = 1; clearTimeout(kabarT); kabarT = setTimeout(() => { c.kabar.style.opacity = 0; }, 3200); };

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

  // --- panel tas dan buku resep
  const panel = c.buku, judul = panel.querySelector('.judul'), ket = panel.querySelector('.ket'), elTas = panel.querySelector('.tas'), elResep = panel.querySelector('.resep');
  let diKompor = false;
  const isi = () => {
    ket.textContent = M.masak ? 'Masakanmu masih di atas kompor. Aduk dulu sampai matang.' : diKompor ? 'Pilih masakan yang bahannya sudah lengkap.' : 'Kumpulkan bahannya, lalu masak di kompor dapur rumah.';
    elTas.textContent = ''; for (const j in BAHAN) { const k = el('span', 'keping' + (punya(j) ? '' : ' nol')); k.append(gambar(j), el('b', null, punya(j))); k.title = BAHAN[j].n; elTas.append(k); }
    elResep.textContent = '';
    for (const r of RESEP) {
      const k = el('div', 'kartu'), tahu = S.resep[r.id];
      if (!tahu) { k.classList.add('rahasia'); k.append(el('span', 'tanya', '?'), el('div', 'isi', 'Resep belum ditemukan. Cari di ' + NAMA_RUANG[r.di] + '.')); elResep.append(k); continue; }
      const t = el('div', 'isi'), b = el('div', 'bahan'); t.append(el('b', null, r.n + (S.masakan[r.id] ? '  ★' + S.masakan[r.id] : '')));
      for (const [j, n] of Object.entries(r.dari)) { const s = el('span', punya(j) >= n ? 'ada' : 'kurang'); s.append(gambar(j, 'ik kecil'), el('i', null, Math.min(punya(j), n) + '/' + n)); s.title = BAHAN[j].n; b.append(s); }
      t.append(b); k.append(gambar(r.id), t);
      if (diKompor && !M.masak) { const bt = el('button', 'masak', 'Masak'); bt.type = 'button'; bt.disabled = !cukup(r); bt.dataset.resep = r.id; k.append(bt); }
      elResep.append(k);
    }
  };
  M.buka = (kompor) => { if (!ikon.sup) fotoIkon(); diKompor = !!kompor; if (kompor) M.pernahBuka = true; M.terbuka = true; isi(); panel.hidden = false; nada(520, .07, 'triangle', .1, 700); };
  M.tutup = () => { M.terbuka = false; panel.hidden = true; };
  panel.querySelector('.tutup').addEventListener('click', M.tutup); panel.addEventListener('pointerdown', (e) => { if (e.target === panel) M.tutup(); });
  c.tas.addEventListener('click', () => M.buka(false));
  elResep.addEventListener('click', (e) => { const b = e.target.closest('button.masak'); if (!b || b.disabled) return; M.mulai(b.dataset.resep); });

  // --- bahan di pulau: berputar pelan, diambil saat didekati, tumbuh lagi setelah beberapa lama
  const ladang = M.sebar().map((b) => { const g = M.model(b.j); g.scale.setScalar(SK * 1.25); g.position.set(b.x, .22, b.z); g.visible = false; Sc.add(g); return { ...b, g, mati: 0 }; });
  M.ladang = ladang;
  const dapat = (j, n = 1) => { S.tas[j] = punya(j) + n; simpan(); };

  // --- kompor: panci muncul saat memasak, diaduk 3 kali, lalu masakannya melompat ke depan kompor
  const ADUK = 3, uap = [], panci = G.mk([p(cyl(.2, .17, .2, 14), '#6E7681', 0, .1, 0, { m: G.BAHAN.logam }), p(cyl(.17, .17, .02, 14), '#F2A82C', 0, .19, 0), p(box(.5, .03, .05), '#3b3024', 0, .16, 0)]); panci.scale.setScalar(SK); panci.castShadow = false; panci.visible = false; Sc.add(panci);
  { const g = new THREE.SphereGeometry(.05, 6, 5), m = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }); for (let i = 0; i < 8; i++) { const u = new THREE.Mesh(g, m); u.visible = false; u.t = 9; Sc.add(u); uap.push(u); } }
  const kepul = (x, y, z, n) => { for (const u of uap) if (n > 0 && u.t > 1) { u.position.set(x + (Math.random() - .5) * .16, y, z + (Math.random() - .5) * .1); u.t = Math.random() * .2; u.visible = true; n--; } };
  let jadi = null; // masakan yang sedang melompat atau menunggu dipungut
  const sasaran = new Map(); // ruang -> { masak, aduk }
  const untuk = (ruang) => { let s = sasaran.get(ruang); if (!s) { const [x, z] = ruang.kompor; s = { masak: { x, z, label: 'Masak', buka: () => M.buka(true) }, aduk: { x, z, label: 'Aduk', alat: 'sendok', pukul: () => aduk(ruang) } }; sasaran.set(ruang, s); } return s; };
  M.mulai = (id) => {
    const r = RESEP.find((a) => a.id === id), ruang = c.ruang(); if (!r || !cukup(r) || M.masak || !ruang || !ruang.kompor) return;
    for (const [j, n] of Object.entries(r.dari)) S.tas[j] = punya(j) - n; simpan();
    const k = ruang.kompor; M.masak = { r, n: 0, ruang }; panci.position.set(k[0], k[4], k[1]); panci.visible = true; M.tutup(); nada(330, .12, 'triangle', .12, 520); kepul(k[0], k[4] + .3, k[1], 2);
    kabar('Aduk ' + r.n.toLowerCase() + ' ' + ADUK + ' kali dengan tombol kuning.');
  };
  const aduk = (ruang) => {
    const m = M.masak; if (!m) return null; const k = ruang.kompor; m.n++; kepul(k[0], k[4] + .3, k[1], 3); panci.goyang = .3;
    if (m.n < ADUK) return 'kena';
    panci.visible = false; M.masak = null; const g = M.model(m.r.id); ruang.g.add(g); jadi = { g, r: m.r, ruang, lompat: 0, dari: [k[0], k[4], k[1]], ke: [.6, -.6, 0].map((u) => [k[0] + u, k[1] + k[3] + .55]).find((q) => ruang.bolehDi(q[0], q[1], .2)) || [k[0], k[1] + k[3] + .55], tunda: 0 };   // mendarat di samping tokoh supaya terlihat return 'pecah';
  };
  // sasaran kerja di ruang biasa (tambang punya sendiri): kompor di rumah dan apartemen
  M.aksi = (ruang, x, z) => { const k = ruang.kompor; if (!k || jadi || Math.hypot(x - k[0], z - (k[1] + k[3] + .4)) > .9) return null; const s = untuk(ruang); return M.masak ? (M.masak.ruang === ruang ? s.aduk : null) : s.masak; };
  M.sasaranDi = (ruang, x, z) => { const k = ruang.kompor; if (!k || jadi || Math.abs(x - k[0]) > .5 || z < k[1] - 1.3 || z > k[1] + k[3] + .2) return null; const s = untuk(ruang); return M.masak ? (M.masak.ruang === ruang ? s.aduk : null) : s.masak; };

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
        if (dx * dx + dz * dz < .4) { b.g.visible = false; b.mati = 75; const awal = !Object.keys(S.tas).length; dapat(b.j); nada(660, .08, 'triangle', .12, 990); kabar(awal ? BAHAN[b.j].n + ' masuk tas. Kumpulkan bahan, lalu masak di dapur rumah.' : '+1 ' + BAHAN[b.j].n + '  (punya ' + punya(b.j) + ')'); }
      }
      return;
    }
    if (M.masak && M.masak.ruang === ruang && Math.random() < dt * 2.5) { const k = ruang.kompor; kepul(k[0], k[4] + .3, k[1], 1); }
    const g = gulungan(ruang);
    if (g) { g.m.rotation.y = t * 1.5; g.m.position.y = .3 + Math.sin(t * 2.6) * .06; if (Math.hypot(g.x - x, g.z - z) < .6) { ruang.g.remove(g.m); gulung.delete(ruang); S.resep[g.r.id] = 1; simpan(); nada(523, .1, 'triangle', .12); setTimeout(() => nada(659, .1, 'triangle', .12), 110); setTimeout(() => nada(784, .16, 'triangle', .12), 220); kabar('Resep baru: ' + g.r.n + '! Lihat di Tas.'); } }
    if (jadi && jadi.ruang === ruang) {
      const j = jadi, m = j.g;
      if (j.lompat != null) { j.lompat += dt / .5; const u = Math.min(1, j.lompat); m.position.set(j.dari[0] + (j.ke[0] - j.dari[0]) * u, j.dari[1] + (.25 - j.dari[1]) * u + Math.sin(u * PI) * .5, j.dari[2] + (j.ke[1] - j.dari[2]) * u); if (u >= 1) { j.lompat = null; j.tunda = .7; } return; }
      m.rotation.y += dt * 1.6; m.position.y = .25 + Math.sin(t * 2.6) * .05; if (j.tunda > 0) { j.tunda -= dt; return; }
      if (Math.hypot(j.ke[0] - x, j.ke[1] - z) < 1.1) {
        ruang.g.remove(m); jadi = null; S.masakan[j.r.id] = (S.masakan[j.r.id] || 0) + 1; simpan(); nada(784, .1, 'triangle', .12); setTimeout(() => nada(1047, .18, 'triangle', .12), 120);
        kabar(RESEP.every((r) => S.masakan[r.id]) && S.masakan[j.r.id] === 1 ? 'Hebat! Semua resep sudah pernah kamu masak.' : j.r.n + ' matang! Kamu sudah memasaknya ' + S.masakan[j.r.id] + ' kali.');
      }
    }
  };
  M.jadi = () => jadi; M.kabar = kabar;
};
}
