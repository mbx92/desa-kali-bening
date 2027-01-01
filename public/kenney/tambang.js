'use strict';
// Arena tambang, seluruhnya 3D.
// Dari model Kenney: dinding gua dan batu (Nature Kit), batu bijih, tong, kotak, peti harta, sekop, beliung, api unggun (Survival Kit),
// peti kayu, tangga (Platformer Kit), rel (Train Kit), lentera (Graveyard Kit).
// Hasil tambang (kepingan tembaga, perak, emas, dan gugusan permata) memakai bentuk buatan rumus milik game lama: G.kayuBatu di js/kayubatu.js.
// Hasil itu baru muncul setelah batu dipukul sampai pecah atau tanah digali (lihat "sasaran kerja").
// Dibuat sendiri dengan gaya yang sama (balok bersudut, warna rata, tekstur game): lantai gua, penyangga kayu, mulut terowongan,
// gerobak tambang, dan penahan ujung rel. Balok buatan sendiri masuk ke wadah yang sama dengan model Kenney,
// jadi bahan, bayangan, dan jumlah gambar per bingkainya sama.
{
const { PI } = Math, BH = G.BAHAN, OX = D.OX, OZ = D.OZ, L = 16, T = 11;
const FACES = [[1, 3, 7, 5], [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4], [4, 5, 7, 6], [0, 2, 3, 1]]; // sudut ke-i: bit 1 = x, bit 2 = y, bit 4 = z
const putarZ = (cx, cy, a) => ([x, y, z]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a), z];
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };

D.khusus.tambang = (nama) => {
  const W = new N.Wadah(), kotak = [], bulat = [], warga = [], g = new THREE.Group(); g.visible = false;
  // ----- bentuk buatan sendiri -----
  const isi = () => (W.k.w = W.k.w || { p: [], n: [], c: [], u: [], m: [], i: [], v: 0 });
  // empat titik berlawanan arah jarum jam dilihat dari luar; warna: satu warna atau satu per titik
  const segi4 = (P, warna, m) => {
    const k = isi(), [a, b, c] = P, e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const p = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map((v) => v / p);
    const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]), q = G.SKALA * G.ULANG[m];
    P.forEach(([x, y, z], i) => {
      const X = OX + x, Z = OZ + z, w = Array.isArray(warna[0]) ? warna[i] : warna; let u, v;
      if (ay >= ax && ay >= az) { if (ax > az) { u = Z; v = X; } else { u = X; v = Z; } } else if (ax > az) { u = Z; v = y; } else { u = X; v = y; }
      k.p.push(X, y, Z); k.n.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127), 0); k.c.push(w[0], w[1], w[2], 255); k.u.push(u * q, v * q); k.m.push(m);
    });
    k.i.push(k.v, k.v + 1, k.v + 2, k.v, k.v + 2, k.v + 3); k.v += 4;
  };
  // balok; ubah: fungsi yang memindahkan tiap sudut (untuk memiringkan atau menyempitkan)
  const balok = (x1, y1, z1, x2, y2, z2, warna, m, ubah) => {
    let s = []; for (let i = 0; i < 8; i++) s.push([i & 1 ? x2 : x1, i & 2 ? y2 : y1, i & 4 ? z2 : z1]); if (ubah) s = s.map(ubah);
    for (const f of FACES) segi4(f.map((i) => s[i]), warna, m);
  };
  // kayu Kenney yang jingga terang diredam menjadi cokelat kayu, supaya serasi dengan penyangga buatan sendiri
  const jingga = (c) => c[0] > c[1] + 35 && c[1] >= c[2] - 10 && c[0] > 110, kayuKenney = (c) => { if (!jingga(c)) return null; const v = (c[0] + c[1] + c[2]) / 444 * 1.05; return [150 * v, 104 * v, 62 * v]; };
  const taruh = (n, x, z, o = {}) => W.taruh(n, OX + x, (o.y || 0) + (n.startsWith('alam/') ? .05 * (Array.isArray(o.s) ? o.s[1] : o.s || 1) : 0), OZ + z, /^(alat|main)\/|log_stack/.test(n) && !o.w ? { ...o, w: kayuKenney, m: (c) => (jingga(c) ? BH.kayu : BH.logam) } : o);

  // ----- lantai gua: tanah, makin gelap ke arah dinding -----
  const GELAP = [36, 31, 27], TEROWONGAN = [[3, 5], [11, 13]], diTerowongan = (x) => TEROWONGAN.some(([a, b]) => x >= a && x < b);
  const tanah = (x, z) => {
    const tepi = Math.min(x + .4, L - x + .4, z + .5), redup = .55 + .45 * Math.min(1, tepi / 1.7), r = .9 + .2 * hash(x, z), luar = z > T ? Math.max(0, 1 - (z - T) / 1.5) : 1;
    const c = [128 * redup * r, 106 * redup * r, 84 * redup * r]; return c.map((v, i) => GELAP[i] + (v - GELAP[i]) * luar);
  };
  for (let z = 0; z < T + 2; z++) for (let x = 0; x < L; x++) segi4([[x, 0, z], [x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z]], [tanah(x, z), tanah(x, z + 1), tanah(x + 1, z + 1), tanah(x + 1, z)], BH.tanah);

  // ----- dinding gua: balok tebing batu Kenney, dua tingkat -----
  const batuDinding = (c) => { const v = (c[0] + c[1] + c[2]) / 3; return [v * .62, v * .55, v * .5]; }, ATAS = [66, 58, 53];
  const blok = (x, z, h = 2, dari = 0) => { for (let i = dari; i < h; i++) taruh('alam/cliff_block_stone', x + .5, z + .5, { y: i, w: batuDinding, m: BH.batu, t: ATAS, mt: BH.batu, r: ((x * 7 + z * 13 + i * 5) & 3) * PI / 2 }); };
  const separuh = (x, z) => taruh('alam/cliff_blockHalf_stone', x + .5, z + .5, { w: batuDinding, m: BH.batu, t: ATAS, mt: BH.batu });
  for (let x = -1; x <= L; x++) blok(x, -1, 2, diTerowongan(x) ? 1 : 0);
  for (let z = 0; z < T; z++) for (const x of [-1, L]) { if (z < 5) blok(x, z, 2); else if (z < 9) blok(x, z, 1); else separuh(x, z); }
  // tonjolan batu yang membuat ruangnya tidak persegi
  for (const [x, z, h] of [[0, 0, 2], [1, 0, 1], [0, 1, 1], [15, 0, 2], [14, 0, 2], [15, 1, 1], [8, 0, 1], [15, 6, 1], [0, 8, 1]]) { blok(x, z, h); kotak.push([x, z, x + 1, z + 1]); }

  // ----- penyangga kayu (buatan sendiri): dua tiang, satu palang, dua penopang miring -----
  const KAYU = [150, 104, 62], KAYU2 = [124, 84, 50], BESI = [78, 76, 84], BESI2 = [112, 110, 120];
  const rangka = (x1, x2, z, h, tabrak = true) => {
    for (const x of [x1, x2]) { balok(x - .07, 0, z - .07, x + .07, h, z + .07, KAYU2, BH.kayu); if (tabrak) kotak.push([x - .1, z - .1, x + .1, z + .1]); }
    balok(x1 - .22, h, z - .09, x2 + .22, h + .15, z + .09, KAYU, BH.kayu);
    for (const [x, s] of [[x1, 1], [x2, -1]]) { const cx = x + s * .2, cy = h - .2; balok(cx - .28, cy - .045, z - .05, cx + .28, cy + .045, z + .05, KAYU, BH.kayu, putarZ(cx, cy, s * PI / 4)); }
  };
  // ----- mulut terowongan: lubang gelap di dinding utara dengan kusen kayu -----
  for (const [a, b] of TEROWONGAN) {
    segi4([[a, .001, -1], [a, .001, 0], [b, .001, 0], [b, .001, -1]], [[20, 17, 15], tanah(a, 0), tanah(b, 0), [20, 17, 15]], BH.tanah);
    balok(a, 0, -1.2, b, 1, -1, [14, 12, 11], BH.polos);
    rangka(a + .07, b - .07, .09, .98, false);
  }
  // terowongan kanan ditutup papan
  { const [a, b] = TEROWONGAN[1]; [[.3, .1], [.56, -.08], [.8, .05]].forEach(([y, miring]) => balok(a + .02, y - .06, .17, b - .02, y + .06, .21, KAYU, BH.kayu, putarZ((a + b) / 2, y, miring))); kotak.push([a, 0, b, .3]); }
  rangka(2.85, 5.15, 2.7, 1.45); rangka(2.85, 5.15, 5.7, 1.45); rangka(10.2, 13.8, 3.1, 1.5); rangka(6.55, 9.45, 6.1, 1.55);

  // ----- rel (Train Kit) dari terowongan kiri, penahan di ujungnya, dan gerobak tambang buatan sendiri -----
  const rel = (c) => (c[2] > c[0] + 8 ? [88, 86, 92] : c[0] > c[2] + 40 ? [122, 84, 54] : null);
  for (let z = -1; z < 7; z++) taruh('kereta/track-single-detailed', 4, z + .5, { y: .01, s: [.8, .7, 1], w: rel, m: (c) => (c[0] > c[2] + 40 ? BH.kayu : BH.logam) });
  for (const x of [3.74, 4.26]) balok(x - .06, 0, 7.02, x + .06, .42, 7.14, KAYU2, BH.kayu); balok(3.6, .24, 6.98, 4.4, .36, 7.04, KAYU, BH.kayu); kotak.push([3.6, 6.95, 4.4, 7.2]);
  { const cx = 4, cz = 4.5, sempit = ([x, y, z]) => { const k = .72 + .28 * (y - .16) / .32; return [cx + (x - cx) * k, y, cz + (z - cz) * k]; };
    balok(cx - .2, .1, cz - .34, cx + .2, .16, cz + .34, BESI, BH.logam);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) balok(cx + sx * .2 - .035, .02, cz + sz * .22 - .09, cx + sx * .2 + .035, .2, cz + sz * .22 + .09, [48, 46, 52], BH.logam);
    balok(cx - .3, .16, cz - .4, cx + .3, .48, cz + .4, BESI, BH.logam, sempit); balok(cx - .33, .48, cz - .43, cx + .33, .53, cz + .43, BESI2, BH.logam);
    taruh('alat/resource-stone-large', cx, cz, { y: .5, s: [1.35, 1.5, 1.9], w: () => [92, 84, 80], m: BH.batu });
    for (const [j, x, z, r] of [['emas', -.06, -.14, .4], ['tembaga', .06, .16, 2]]) { const m = G.mk(G.kayuBatu(j)); m.scale.setScalar(.42); m.position.set(OX + cx + x, .68, OZ + cz + z); m.rotation.y = r; g.add(m); }
    kotak.push([cx - .36, cz - .46, cx + .36, cz + .46]); }

  // ----- jalan papan dari pintu keluar (lantai kayu Survival Kit) dan penanda pintu -----
  for (let z = 7; z < T; z++) for (const x of [7.5, 8.5]) taruh(hash(x, z) < .25 ? 'alat/floor-old' : 'alat/floor', x, z + .5, { y: .004, s: [2, .5, 2] });
  for (const x of [6.9, 9.1]) balok(x - .08, 0, T - .2, x + .08, .55, T - .04, KAYU2, BH.kayu);

  // ----- benda: semuanya model 3D Kenney -----
  const benda = (n, x, z, s, o = {}, tabrak = .26) => { taruh(n, x, z, { s, ...o }); if (tabrak) kotak.push([x - tabrak, z - tabrak, x + tabrak, z + tabrak]); };
  benda('alat/barrel', 13.3, .75, 2); benda('alat/barrel', 12.75, 1.3, 2, { r: 1 }); benda('alat/barrel-open', 13.5, 1.5, 2, { r: 2 });
  benda('main/crate', 1.6, 1.6, .95, { r: .2 }, .3); benda('main/crate', 2.3, 1.2, .8, { r: -.3 }, .28); taruh('main/crate', 1.7, 1.55, { y: .47, s: .7, r: .9 }); benda('main/crate-strong', 1.4, 2.5, .8, { r: 1.2 }, .3);
  benda('alat/box-large', 6.2, .7, 1.9, { r: PI / 2 }, .3); benda('alat/box', 6.9, .6, 1.8, { r: .3 }, .25); benda('alat/box-open', 10.2, .8, 1.9, { r: -.4 }, .28);
  benda('alat/chest', 14.2, 8.4, 2.1, { r: -PI / 2 - .3 }, .3);
  benda('alam/log_stack', 10.3, 9.4, 1.5, { r: .5 }, .35); taruh('alat/resource-planks', 11.6, 8.6, { s: 1.7, r: -.4 }); taruh('alat/resource-planks', 2.2, 9.6, { s: 1.7, r: 1.1 });
  benda('alat/campfire-pit', 12.2, 5.3, 2.4, {}, .3);
  taruh('main/ladder-long', 9.6, .1, { s: [1, 1, 1] });
  taruh('alat/tool-pickaxe', 5.5, 3.6, { s: 1.7, r: .6 }); taruh('alat/tool-pickaxe-upgraded', 13.0, 6.3, { s: 1.7, r: -1 }); taruh('alat/tool-shovel', 2.4, 6.2, { s: 1.7, r: .4 }); taruh('alat/tool-shovel', 11.3, 5.9, { s: 1.7, r: 2 });
  for (const [n, x, z, s, r] of [['stone_tallA', .75, 3.3, .9, 0], ['stone_tallC', 15.3, 3.4, 1.1, 1], ['stone_tallB', 15.2, 9.6, .8, 2], ['stone_tallC', .6, 5.9, .8, 3], ['stone_largeB', 7.4, .6, .7, 1], ['stone_smallA', 9.9, 3.4, 1.2, 0], ['stone_smallA', 6.3, 9.3, 1.3, 2], ['stone_largeA', 14.6, 4.6, .6, .5]])
    benda('alam/' + n, x, z, s, { r, w: batuDinding, m: BH.batu }, /small/.test(n) ? 0 : .3);
  taruh('alam/mushroom_redGroup', 1.3, 10.2, { s: 1.5 }); taruh('alam/mushroom_redGroup', 14.5, 10.1, { s: 1.3, r: 2 }); taruh('alam/mushroom_redGroup', 15.3, 5.3, { s: 1.2, r: 4 });

  // ----- lentera (Graveyard Kit) dengan cahaya hangat di lantai -----
  const besi = (c) => (c[1] > c[0] + 20 ? [72, 70, 78] : null);
  const kilau = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), w = k.createRadialGradient(32, 32, 0, 32, 32, 32); w.addColorStop(0, 'rgba(255,186,92,.5)'); w.addColorStop(1, 'rgba(255,186,92,0)'); k.fillStyle = w; k.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const bahanKilau = new THREE.MeshBasicMaterial({ map: kilau, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), bentukKilau = new THREE.PlaneGeometry(3, 3).rotateX(-PI / 2);
  for (const [x, z] of [[2.5, .5], [5.5, .5], [10.6, .5], [13.4, 2.4], [6.2, 6.5], [9.8, 6.5], [.5, 4.6], [15.4, 7.6]]) {
    benda('makam/lantern-glass', x, z, 1.3, { w: besi }, .13);
    const m = new THREE.Mesh(bentukKilau, bahanKilau); m.position.set(OX + x, .03, OZ + z); m.renderOrder = 2; g.add(m);
  }
  { const m = new THREE.Mesh(bentukKilau, bahanKilau); m.position.set(OX + 12.2, .035, OZ + 5.3); m.scale.setScalar(1.3); m.renderOrder = 2; g.add(m); } // api unggun

  // ----- sasaran kerja: batu bijih (Survival Kit) dipukul beliung, gundukan tanah digali sekop -----
  // Hasilnya (bentuk game lama) tidak terlihat dulu. Baru setelah batu pecah atau tanah tergali, hasil itu melompat keluar dan bisa dipungut.
  const bijih = (c) => { const v = (c[0] + c[1] + c[2]) / 3; return [v * .78, v * .72, v * .74]; }, sasaran = [], hasil = [];
  const buatHasil = (jenis) => { const m = G.mk(G.kayuBatu(jenis)), w = new THREE.Group(); m.scale.setScalar(2 / G.SKALA); w.add(m); w.visible = false; w.jenis = jenis; g.add(w); hasil.push(w); return w; }; // ukuran game lama dibagi skala dunia Kenney, lalu diperbesar dua kali
  const pasang = (m, x, y, z) => { m.position.set(OX + x, y, OZ + z); g.add(m); return m; };
  [[1.3, 4.6, 'a', 'tembaga'], [1.8, 7.4, 'c', 'perak'], [6.6, 2.6, 'b', 'tembaga'], [10.4, 1.9, 'a', 'emas'], [14.2, 3.2, 'c', 'perak'], [14.3, 6.6, 'b', 'permata'], [10.6, 5.0, 'c', 'tembaga'], [5.4, 8.9, 'a', 'emas']].forEach(([x, z, n, jenis], i) => {
    const k = [x - .36, z - .32, x + .36, z + .32]; kotak.push(k);
    // pecahan yang tertinggal setelah batu pecah
    const pecahan = new N.Wadah(); for (const [dx, dz, u, r] of [[-.2, -.08, 1.5, 0], [.18, .05, 1.2, 2], [0, .2, 1, 4], [.3, -.2, .8, 1]]) pecahan.taruh('alam/stone_smallA', dx, .05 * u * .7, dz, { s: [u, u * .7, u], r: r + i, w: bijih, m: BH.batu });
    const sisa = pasang(pecahan.jadi(true), x, 0, z); sisa.visible = false;
    sasaran.push({ x: OX + x, z: OZ + z, label: 'Pukul', alat: 'beliung', perlu: 3, n: 0, goyang: 0, warna: 0, kotak: k, sisa, hasil: buatHasil(jenis), benda: pasang(N.benda('alat/rock-' + n, { s: 1.5, r: i * 1.3, w: bijih, m: BH.batu }, true), x, 0, z) });
  });
  const TANAH = '#6B5138', TANAH2 = '#4A3826';
  [[3.0, 8.3, 'tembaga'], [8.9, 4.2, 'perak'], [12.6, 8.0, 'tembaga']].forEach(([x, z, jenis], i) => {
    const k = [x - .3, z - .25, x + .3, z + .25]; kotak.push(k);
    // bekas galian: tanah gelap beralur, buatan sendiri
    const sisa = pasang(G.mk([G.p(G.box(.9, .03, .7), TANAH2, 0, .015, 0, { m: BH.tanah }), ...[-.2, 0, .2].map((a) => G.p(G.box(.84, .06, .09), TANAH, 0, .04, a, { m: BH.tanah }))]), x, 0, z); sisa.visible = false;
    sasaran.push({ x: OX + x, z: OZ + z, label: 'Cangkul', alat: 'sekop', perlu: 2, n: 0, goyang: 0, warna: 1, kotak: k, sisa, hasil: buatHasil(jenis), benda: pasang(N.benda('alam/stone_largeB', { s: [.95, .6, .7], r: i * 2, w: () => [116, 90, 64], m: BH.tanah }, true), x, .03, z) });
  });
  // serpihan yang terlempar tiap pukulan
  const bentukSerpih = new THREE.BoxGeometry(.07, .07, .07), bahanSerpih = [new THREE.MeshLambertMaterial({ color: '#8C8680' }), new THREE.MeshLambertMaterial({ color: '#7A5C3E' })];
  const serpih = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(bentukSerpih, bahanSerpih[0]); m.visible = false; g.add(m); return m; });
  const sembur = (s, n) => { for (const m of serpih) { if (m.visible || n-- <= 0) continue; const a = Math.random() * 6.28, v = .8 + Math.random() * 1.2; m.material = bahanSerpih[s.warna]; m.position.set(s.x, .35, s.z); m.v = [Math.cos(a) * v, 2 + Math.random() * 1.6, Math.sin(a) * v]; m.umur = .55; m.visible = true; } };
  // satu pukulan. Mengembalikan 'kena' atau 'pecah'.
  const pukul = (s) => {
    if (s.pecah) return null; s.n++; s.goyang = .25; sembur(s, 5); if (s.n < s.perlu) return 'kena';
    s.pecah = true; s.benda.visible = false; s.sisa.visible = true; sembur(s, 9); const i = kotak.indexOf(s.kotak); if (i >= 0) kotak.splice(i, 1); aturan.segar();
    const h = s.hasil; h.visible = true; h.lompat = 0; h.dari = [s.x, s.z]; h.ke = [s.x + (Math.random() - .5) * .3, s.z + .2]; h.siap = false; return 'pecah';
  };

  const orang = (n, x, z, r = 0, klip = 'idle') => { warga.push([n, OX + x, OZ + z, r, klip, 0]); bulat.push([OX + x, OZ + z, .2]); };
  orang('male-d', 5.3, 4.6, -1.2); orang('female-a', 11.5, 4.6, .6);
  g.add(W.jadi(true));
  const aturan = D.aturan(L, T, kotak, bulat), { bolehDi, geser, cari } = aturan;
  if (!bolehDi(OX + L / 2, OZ + T - .95)) console.warn('Pintu masuk tambang tertutup benda');
  // tiap bingkai: batu bergoyang saat dipukul, serpihan jatuh, hasil melompat keluar lalu berputar pelan; yang didekati tokoh dipungut.
  // Mengembalikan daftar hasil yang baru dipungut.
  const tik = (dt, t, x, z) => {
    const dapat = [];
    for (const s of sasaran) if (s.goyang > 0) { s.goyang = Math.max(0, s.goyang - dt); s.benda.rotation.z = Math.sin(s.goyang * 50) * .09 * s.goyang / .25; }
    for (const m of serpih) if (m.visible) { m.umur -= dt; m.v[1] -= 9 * dt; m.position.x += m.v[0] * dt; m.position.y = Math.max(.04, m.position.y + m.v[1] * dt); m.position.z += m.v[2] * dt; m.rotation.x += dt * 9; m.rotation.z += dt * 7; if (m.umur <= 0) m.visible = false; }
    for (const [i, p] of hasil.entries()) {
      if (!p.visible) continue; p.rotation.y += dt * 1.2;
      if (p.lompat != null) { p.lompat += dt / .45; const u = Math.min(1, p.lompat); p.position.set(p.dari[0] + (p.ke[0] - p.dari[0]) * u, .1 + Math.sin(u * PI) * .8, p.dari[1] + (p.ke[1] - p.dari[1]) * u); if (u >= 1) { p.lompat = null; p.tunda = .6; } continue; }
      p.position.y = .1 + Math.sin(t * 2.4 + i) * .04; if (p.tunda > 0) { p.tunda -= dt; continue; }
      if (Math.hypot(p.position.x - x, p.position.z - z) < 1.1) { p.visible = false; dapat.push(p.jenis); }
    }
    return dapat;
  };
  // sasaran terdekat yang terjangkau tokoh, dan sasaran yang ditunjuk jari (batu tinggi tampak menutupi lantai di belakangnya)
  const aksi = (x, z) => { let b = null, m = 1.25; for (const s of sasaran) { const d = Math.hypot(s.x - x, s.z - z); if (!s.pecah && d < m) { m = d; b = s; } } return b; };
  const sasaranDi = (x, z) => sasaran.find((s) => !s.pecah && Math.abs(x - s.x) < .6 && z > s.z - 1.3 && z < s.z + .6);
  return { g, nama, jenis: 'tambang', keluarLewat: 'jalan papan', l: L, t: T, warga, orang: null, bolehDi, geser, cari, tik, aksi, sasaranDi, pukul, petunjuk: 'Dekati batu atau gundukan tanah, lalu tekan tombol kuning', y: () => 0, masuk: [OX + L / 2, OZ + T - .95], keset: [OX + L / 2, OZ + T - .22], diKeset: (x, z) => z > OZ + T - .4 && Math.abs(x - OX - L / 2) < .9, tengah: [OX + L / 2, OZ + T / 2] };
};
}
