'use strict';
// Arena tambang, dibangun dari gambar Dungeon Pack Kenney (dungeon.png, lihat alat/kemas-dungeon.py).
// Paket itu hanya berisi gambar 2D yang dilukis dari atas-depan (miring 45 derajat). Supaya bisa dijalani di dunia 3D:
//  - lantai  : bagian atas gambar ditempel ke petak datar;
//  - dinding : bagian depan dan atas gambar ditempel ke sisi sebuah kotak 1 x 1 x 0,25, jadi dindingnya sungguh tebal dan berbayang;
//  - rangka kayu dan benda (tong, peti, meja): gambar ditempel ke papan tegak yang menghadap kamera. Kamera game tidak pernah berputar, jadi papan itu tampak utuh.
// Batu bijih, permata, rel, dan lentera memakai model 3D Kenney seperti bagian lain game.
{
const { PI } = Math, BH = G.BAHAN, OX = D.OX, OZ = D.OZ, L = 14, T = 10, DG = DUNGEON;
const MIRING = 256 * Math.SQRT1_2; // tinggi 1 kepingan di gambar (piksel), karena dilukis miring 45 derajat
let bahan = null;
const bahanDungeon = () => {
  if (bahan) return bahan; const t = new THREE.TextureLoader().load('dungeon.png'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (bahan = new THREE.MeshLambertMaterial({ map: t, alphaTest: .5, vertexColors: true }));
};
// Pengumpul petak bergambar. Semua titik diberi arah hadap yang sama supaya terang gelapnya mengikuti lukisan, bukan dihitung dua kali.
class Lembar {
  constructor() { this.p = []; this.u = []; this.c = []; this.i = []; }
  // titik: kiri atas, kanan atas, kanan bawah, kiri bawah (dilihat dari depan). k: [nama, x1, y1, x2, y2] dalam piksel gambar asal
  petak(a, b, c, d, k, w = 1) {
    const g = DG.g[k[0]]; if (!g) throw new Error('Gambar dungeon tidak ada: ' + k[0]); const n = this.p.length / 3, q = .6;
    const U = (x) => (g[0] + x - g[2]) / DG.l, V = (y) => 1 - (g[1] + y - g[3]) / DG.t, x1 = k[1] + q, y1 = k[2] + q, x2 = k[3] - q, y2 = k[4] - q;
    for (const t of [a, b, c, d]) { this.p.push(OX + t[0], t[1], OZ + t[2]); this.c.push(w, w, w); }
    this.u.push(U(x1), V(y1), U(x2), V(y1), U(x2), V(y2), U(x1), V(y2)); this.i.push(n, n + 3, n + 2, n, n + 2, n + 1);
  }
  jadi(bayang) {
    const e = new THREE.BufferGeometry(), nv = this.p.length / 3, nr = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) { nr[i * 3 + 1] = .8; nr[i * 3 + 2] = .6; }
    e.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); e.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); e.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); e.setIndex(this.i);
    const m = new THREE.Mesh(e, bahanDungeon()); m.castShadow = bayang; m.receiveShadow = true; return m;
  }
}
const isi = (n) => { const g = DG.g[n]; return [n, g[2], g[3], g[2] + g[4], g[3] + g[5]]; };

D.pramuat = bahanDungeon; // gambar dungeon dimuat saat tokoh mendekati pintu tambang, supaya sudah siap ketika masuk
D.khusus.tambang = (nama) => {
  const tebal = new Lembar(), tipis = new Lembar(), W = new N.Wadah(), kotak = [], bulat = [], warga = [], g = new THREE.Group(); g.visible = false;
  let benih = 20261231; const acak = () => { benih = (benih * 1664525 + 1013904223) >>> 0; return benih / 4294967296; }, pilih = (a) => a[acak() * a.length | 0];
  // ----- lantai -----
  const lantai = (n, x, z, y = 0) => { const k = isi(n + '_S'); k[4] = k[2] + MIRING - 4; tebal.petak([x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1], k); };
  for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) {
    const papan = (x === 6 || x === 7) && z >= 4;
    lantai(papan ? (z === 6 && x === 6 ? 'planksBroken' : 'planks') : z < 2 ? pilih(['stone', 'stone', 'stone', 'stoneTile', 'stoneUneven', 'stoneMissingTiles']) : acak() < .14 ? 'dirtTiles' : 'dirt', x, z);
    if (papan) lantai('dirt', x, z, -.02); // tanah di bawah celah papan
  }
  // ----- dinding: kotak 1 x 1 x 0,25 -----
  const DEPAN = [0, 192, 256, 377], ATAS = ['stoneWall_S', 0, 153, 256, 192], UJUNG = ['stoneWall_E', 0, 331, 64, 512], GELAP = ['stoneWall_S', 100, 260, 110, 270];
  const tembus = /Archway|Door|Gate|Hole|Broken|Window/;
  // sisi: 's' dinding utara (menghadap selatan), 't' dinding barat (menghadap timur), 'b' dinding timur (menghadap barat)
  const dinding = (n, x, z, sisi = 's', h = 1) => {
    const d = [n + '_S', ...DEPAN];
    if (sisi === 's') {
      const z0 = z - .25; if (tembus.test(n)) tebal.petak([x, h, z0 + .02], [x + 1, h, z0 + .02], [x + 1, 0, z0 + .02], [x, 0, z0 + .02], GELAP, .12);
      tebal.petak([x, h, z], [x + 1, h, z], [x + 1, 0, z], [x, 0, z], d); if (!/Broken/.test(n)) tebal.petak([x, h, z0], [x + 1, h, z0], [x + 1, h, z], [x, h, z], ATAS);
    } else if (sisi === 't') { // badan di x-0,25..x, muka di x
      tebal.petak([x, h, z + 1], [x, h, z], [x, 0, z], [x, 0, z + 1], d, .82); tebal.petak([x - .25, h, z + 1], [x - .25, h, z], [x, h, z], [x, h, z + 1], ATAS);
      tebal.petak([x - .25, h, z + 1], [x, h, z + 1], [x, 0, z + 1], [x - .25, 0, z + 1], UJUNG);
    } else { // badan di x..x+0,25, muka di x
      tebal.petak([x, h, z], [x, h, z + 1], [x, 0, z + 1], [x, 0, z], d, .82); tebal.petak([x + .25, h, z], [x + .25, h, z + 1], [x, h, z + 1], [x, h, z], ATAS);
      tebal.petak([x, h, z + 1], [x + .25, h, z + 1], [x + .25, 0, z + 1], [x, 0, z + 1], UJUNG);
    }
  };
  ['stoneWall', 'stoneWallAged', 'stoneWallWindowBars', 'stoneWall', 'stoneWallArchway', 'stoneWallAged', 'stoneWall', 'stoneWallGateBars', 'stoneWall', 'stoneWallDoorClosed', 'stoneWallAged', 'stoneWallHole', 'stoneWall', 'stoneWallBroken'].forEach((n, x) => dinding(n, x, 0));
  for (let z = 0; z < T; z++) { dinding(z % 3 === 1 ? 'stoneWallAged' : 'stoneWall', 0, z, 't'); dinding(z % 3 === 2 ? 'stoneWallAged' : 'stoneWall', L, z, 'b'); }
  for (const x of [-.25, L]) { tebal.petak([x, 1, 0], [x + .25, 1, 0], [x + .25, 0, 0], [x, 0, 0], UJUNG); tebal.petak([x, 1, -.25], [x + .25, 1, -.25], [x + .25, 1, 0], [x, 1, 0], ['stoneWall_S', 0, 153, 64, 192]); }
  // tiang batu menempel di dinding utara, mengapit lorong dan gerbang
  const tiang = (x, z, h = 1.12) => { const d = ['stoneWallColumn_S', 0, 192, 64, 377], x0 = x - .14, x1 = x + .14, z0 = z - .28; tebal.petak([x0, h, z], [x1, h, z], [x1, 0, z], [x0, 0, z], d); tebal.petak([x1, h, z], [x1, h, z0], [x1, 0, z0], [x1, 0, z], d, .8); tebal.petak([x0, h, z0], [x0, h, z], [x0, 0, z], [x0, 0, z0], d, .8); tebal.petak([x0, h, z0], [x1, h, z0], [x1, h, z], [x0, h, z], ['stoneWallColumn_S', 0, 153, 64, 192]); kotak.push([x0, z0, x1, z]); };
  for (const x of [4, 5, 7, 8]) tiang(x, .28);
  // ----- rangka kayu penyangga: papan tegak -----
  const rangka = (x, z, n = 'woodenSupportsBeam') => { const k = [n + '_S', 0, 155, 256, 350], h = 195 / MIRING; tipis.petak([x, h, z], [x + 1, h, z], [x + 1, 0, z], [x, 0, z], k); for (const a of [x, x + 1]) kotak.push([a - .08, z - .1, a + .08, z + .06]); };
  for (const [x, z] of [[1, 3.1], [2, 3.1], [9, 3.1], [10, 3.1], [11, 3.1], [2, 6.4], [3, 6.4], [10, 6.4], [11, 6.4]]) rangka(x, z, (x + (z | 0)) % 2 ? 'woodenSupports' : 'woodenSupportsBeam');
  // ----- benda: papan tegak setinggi gambar -----
  const benda = (n, cx, cz, s = 1, dalamnya = .5) => { const q = DG.g[n + '_S'], l = q[4] / 256 * s, h = q[5] / 256 * 1.11 * s; tipis.petak([cx - l / 2, h, cz], [cx + l / 2, h, cz], [cx + l / 2, 0, cz], [cx - l / 2, 0, cz], isi(n + '_S')); if (dalamnya) kotak.push([cx - l / 2 + .06, cz - Math.min(l, .9) * dalamnya, cx + l / 2 - .06, cz - .02]); };
  benda('barrelsStacked', 1.3, 1.75); benda('barrel', .55, 2.5); benda('barrels', 2.75, 1.9, .9); benda('woodenCrates', 12.4, 1.7); benda('woodenCrate', 11.35, 1.35); benda('woodenCrate', 13.3, 2.6, .9);
  benda('woodenPile', 12.5, 5.6); benda('chestClosed', 9.9, 1.25); benda('chestOpen', 5.55, 1.15); benda('tableShortChairs', 2.3, 8.3, 1, .7); benda('tableChairsBroken', 11.6, 8.5, 1, .6); benda('barrel', 9.1, 7.7); benda('woodenCrate', 3.5, 4.4);
  // papan jembatan sebagai jalan keluar di sisi selatan
  { const k = isi('bridge_S'); tebal.petak([6.48, .02, T - .98], [7.52, .02, T - .98], [7.52, .02, T + .02], [6.48, .02, T + .02], k); }
  // ----- model 3D: rel, gerobak, batu bijih, permata, lentera, beliung -----
  const taruh = (n, x, z, o = {}) => W.taruh(n, OX + x, o.y || 0, OZ + z, o);
  const besi = (c) => (c[1] > c[0] + 20 ? [72, 70, 78] : null);
  const rel = (c) => (c[2] > c[0] + 8 ? [88, 86, 92] : c[0] > c[2] + 40 ? [122, 84, 54] : null);
  for (let z = 0; z < 7; z++) taruh('kereta/track-single-detailed', 4.5 - .5, z + .5, { y: .01, s: [.8, .7, 1], w: rel, m: (c) => (c[0] > c[2] + 40 ? BH.kayu : BH.logam) });
  taruh('desa/cart', 4, 7.2, { r: 0, s: .8, y: .02 }); kotak.push([3.55, 6.7, 4.5, 7.75]);
  taruh('alat/tool-pickaxe', 5.1, 6.9, { s: 1.5, r: .6, y: .02 }); taruh('alat/tool-pickaxe', 12.9, 4.2, { s: 1.5, r: -1, y: .02 });
  for (const [x, z] of [[3.3, .45], [8.75, .45], [.4, 5.5], [13.6, 5.2]]) { taruh('makam/lantern-glass', x, z, { s: 1.3, y: .02, w: besi }); kotak.push([x - .12, z - .12, x + .12, z + .12]); }
  const batu = (c) => { const v = (c[0] + c[1] + c[2]) / 3; return [v * .86, v * .76, v * .64]; }, WARNA = [[86, 170, 255], [255, 96, 140], [110, 220, 130], [255, 206, 70], [190, 120, 255]], permata = [];
  [[.85, 4.2, 1.1], [1, 7.1, .9], [13.1, 3.4, 1], [13, 7.3, 1.15], [6.4, 1.1, .8], [9.2, 5, 1.1], [5.2, 8.6, .85], [8.6, 2.6, .7]].forEach(([x, z, u], i) => {
    taruh('alam/rock_tallA', x, z, { s: [u * 1.15, u, u * 1.15], r: i * 1.3, w: batu, m: BH.batu }); if (i % 2) taruh('alam/rock_smallA', x + .42, z + .12, { s: 1.3, r: i, w: batu, m: BH.batu }); kotak.push([x - .33, z - .3, x + .33, z + .3]);
    const w = WARNA[i % WARNA.length], p = N.benda('main/jewel', { s: .55, w: () => w, m: 0 }, true), wadah = new THREE.Group(); wadah.add(p); wadah.position.set(OX + x - .05, .62, OZ + z + .45); g.add(wadah); permata.push(wadah);
  });
  const orang = (n, x, z, r = 0, klip = 'idle') => { warga.push([n, OX + x, OZ + z, r, klip, 0]); bulat.push([OX + x, OZ + z, .2]); };
  orang('male-d', 5.3, 5.4, -.7); orang('female-a', 10.4, 2.1, .4);
  g.add(tebal.jadi(true), tipis.jadi(false), W.jadi(true));
  const { bolehDi, geser, cari } = D.aturan(L, T, kotak, bulat);
  if (!bolehDi(OX + L / 2, OZ + T - .95)) console.warn('Pintu masuk tambang tertutup benda');
  // permata berputar; yang didekati tokoh dipungut
  const tik = (dt, t, x, z) => { let n = 0; for (const [i, p] of permata.entries()) { if (!p.visible) continue; p.rotation.y += dt * 2; p.position.y = .62 + Math.sin(t * 2.4 + i) * .06; if (Math.hypot(p.position.x - x, p.position.z - z) < 1.1) { p.visible = false; n++; } } return n; };
  return { g, nama, jenis: 'tambang', keluarLewat: 'papan kayu', l: L, t: T, warga, orang: null, bolehDi, geser, cari, tik, y: () => .05, masuk: [OX + L / 2, OZ + T - .95], keset: [OX + L / 2, OZ + T - .22], diKeset: (x, z) => z > OZ + T - .4 && Math.abs(x - OX - L / 2) < .8, tengah: [OX + L / 2, OZ + T / 2] };
};
}
