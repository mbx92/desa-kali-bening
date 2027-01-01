// Mengemas model Kenney (.glb) menjadi satu berkas public/kenney/aset.js untuk game baru.
// Jalankan: node alat/kemas-kenney.js "E:\...\Isometric Game Kit"   (folder yang berisi kenney_nature-kit, dan seterusnya)
//
// Warna dari gambar palet (colormap.png) dan dari bahan dipindahkan ke tiap titik sudut, supaya satu daerah peta
// cukup digambar dengan satu bahan. Hanya Retro Urban Kit yang tetap memakai gambar (dinding bata, aspal, jendela).
// Semua .glb yang ditemukan di folder itu dikemas, kecuali --daftar berkas.txt diberikan (satu "paket/model" per baris).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const AKAR = process.argv[2], DAFTAR = process.argv.includes('--daftar') ? process.argv[process.argv.indexOf('--daftar') + 1] : path.join(__dirname, 'kenney-dipakai.txt');
if (!AKAR) { console.error('Beri tahu folder aset Kenney. Contoh: node alat/kemas-kenney.js "E:\\Aset\\Isometric Game Kit"'); process.exit(1); }
const PAKET = { alam: 'kenney_nature-kit', kota: 'kenney_retro-urban-kit', desa: 'kenney_fantasy-town-kit_2.0', orang: 'kenney_mini-characters', mobil: 'kenney_car-kit', kereta: 'kenney_train-kit', laut: 'kenney_pirate-kit', kapal: 'kenney_watercraft-pack', kastel: 'kenney_castle-kit', taman: 'kenney_coaster-kit', makan: 'kenney_food-kit', perabot: 'kenney_furniture-kit', makam: 'kenney_graveyard-kit_5.0', raya: 'kenney_holiday-kit', hutan: 'kenney_mini-forest_1.0', main: 'kenney_platformer-kit', balap: 'kenney_racing-kit', alat: 'kenney_survival-kit' };
const KLIP = ['idle', 'walk', 'sprint', 'sit', 'emote-yes', 'attack-melee-right'];   // gerakan tokoh yang dibawa

// ---- PNG 8 bit tanpa pustaka
function png(b) {
  let p = 8, w, h, jenis, pal, trns; const isi = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += 12 + n;
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); jenis = d[9]; if (d[8] !== 8 || d[12]) throw new Error('PNG tidak didukung'); }
    else if (t === 'PLTE') pal = d; else if (t === 'tRNS') trns = d; else if (t === 'IDAT') isi.push(d);
  }
  const k = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[jenis], a = zlib.inflateSync(Buffer.concat(isi)), l = w * k, o = Buffer.alloc(l * h);
  for (let y = 0, s = 0; y < h; y++) {
    const f = a[s++];
    for (let x = 0; x < l; x++) {
      const A = x >= k ? o[y * l + x - k] : 0, B = y ? o[(y - 1) * l + x] : 0, C = x >= k && y ? o[(y - 1) * l + x - k] : 0;
      const q = A + B - C, pa = Math.abs(q - A), pb = Math.abs(q - B), pc = Math.abs(q - C);
      o[y * l + x] = a[s++] + [0, A, B, (A + B) >> 1, pa <= pb && pa <= pc ? A : pb <= pc ? B : C][f];
    }
  }
  return (u, v) => {
    const x = Math.min(w - 1, Math.floor((u - Math.floor(u)) * w)), y = Math.min(h - 1, Math.floor((v - Math.floor(v)) * h)), i = (y * w + x) * k;
    if (jenis === 3) return [pal[o[i] * 3], pal[o[i] * 3 + 1], pal[o[i] * 3 + 2]];
    return k < 3 ? [o[i], o[i], o[i]] : [o[i], o[i + 1], o[i + 2]];
  };
}
// Paket lama (Nature, Furniture, Racing) menulis warna layar langsung di bahannya, jadi tidak perlu diluruskan lagi
const srgb = (x) => Math.round(255 * Math.min(1, x));

// ---- matriks 4x4, urutan kolom
const kali = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
function matriks(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1];
}
const SATU = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

function glb(f) {
  const b = fs.readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), bin = b.subarray(20 + n + 8);
  const JML = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, UK = { 5121: [1, 'readUInt8', 255], 5123: [2, 'readUInt16LE', 65535], 5125: [4, 'readUInt32LE', 1], 5126: [4, 'readFloatLE', 1] };
  const baca = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], k = JML[a.type], [u, g, m] = UK[a.componentType], s = v.byteStride || k * u, o = []; for (let e = 0; e < a.count; e++) for (let c = 0; c < k; c++) { const x = bin[g]((v.byteOffset || 0) + (a.byteOffset || 0) + e * s + c * u); o.push(a.normalized ? x / m : x); } return o; };
  return { j, baca };
}

const palet = {}, gambar = {}, data = [], indeks = { model: {}, orang: {}, gambar }; let panjang = 0;
const tulis = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), isi = (4 - b.length % 4) % 4, mulai = panjang; data.push(b, Buffer.alloc(isi)); panjang += b.length + isi; return mulai; };
const i8 = (x) => Math.max(-127, Math.min(127, Math.round(x * 127)));

function warnaBahan(j, dir, m) {
  const p = (m && m.pbrMetallicRoughness) || {}, f = p.baseColorFactor || [1, 1, 1, 1], uri = p.baseColorTexture && j.images[j.textures[p.baseColorTexture.index].source].uri;
  if (!uri) return { warna: () => f.slice(0, 3).map(srgb) };
  const g = path.join(dir, decodeURIComponent(uri));
  if (!/colormap/.test(uri)) { const n = path.basename(uri, '.png'); gambar[n] = gambar[n] || fs.readFileSync(g).toString('base64'); return { gambar: n, warna: () => [255, 255, 255] }; }
  const t = palet[g] = palet[g] || png(fs.readFileSync(g)); return { warna: t };
}
// bagian: satu kelompok segitiga dengan satu bahan. 'w' = warna titik, 'air' = air, selain itu nama gambar
function kumpul(j, baca, dir, prim, M, wadah, kulit) {
  const P = baca(prim.attributes.POSITION), N = baca(prim.attributes.NORMAL), T = prim.attributes.TEXCOORD_0 != null ? baca(prim.attributes.TEXCOORD_0) : [], I = prim.indices != null ? baca(prim.indices) : P.map((_, i) => i).slice(0, P.length / 3);
  const m = j.materials && j.materials[prim.material], b = warnaBahan(j, dir, m), nama = (m && m.name) || '', kunci = b.gambar || (/^water$/i.test(nama) ? 'air' : 'w');
  const W = wadah[kunci] = wadah[kunci] || { p: [], n: [], c: [], u: [], s: [], b: [], i: [], ada: new Map() };
  for (const i of I) {
    const p = P.slice(i * 3, i * 3 + 3), q = N.slice(i * 3, i * 3 + 3), u = [T[i * 2] || 0, T[i * 2 + 1] || 0], c = b.warna(u[0], u[1]);
    const pp = [0, 1, 2].map((r) => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]); let nn = [0, 1, 2].map((r) => M[r] * q[0] + M[4 + r] * q[1] + M[8 + r] * q[2]); const l = Math.hypot(...nn) || 1; nn = nn.map((x) => x / l);
    // rumput pada kepingan tanah diberi tanda, supaya warnanya bisa mengikuti daerahnya (pasir, batu, rumput)
    const v = { p: pp.map((x) => Math.round(x * 2000)), n: nn.map(i8), c: [...c, /^grass/.test(nama) ? 1 : 0], u: b.gambar ? u.map((x) => Math.round(x * 1024)) : null, s: kulit ? kulit.sendi.slice(i * 4, i * 4 + 4) : null, b: kulit ? kulit.bobot.slice(i * 4, i * 4 + 4).map((x) => Math.round(x * 255)) : null };
    const k = JSON.stringify(v); let e = W.ada.get(k);
    if (e == null) { e = W.p.length / 3; W.ada.set(k, e); W.p.push(...v.p); W.n.push(...v.n, 0); W.c.push(...v.c); if (v.u) W.u.push(...v.u); if (v.s) { W.s.push(...v.s); W.b.push(...v.b); } }
    W.i.push(e);
  }
}
const simpan = (wadah) => Object.entries(wadah).map(([k, w]) => { const o = { k, nv: w.p.length / 3, ni: w.i.length, p: tulis(Int16Array.from(w.p)), n: tulis(Int8Array.from(w.n)), c: tulis(Uint8Array.from(w.c)), i: tulis(Uint16Array.from(w.i)) }; if (w.u.length) o.u = tulis(Int16Array.from(w.u)); if (w.s.length) { o.s = tulis(Uint8Array.from(w.s)); o.b = tulis(Uint8Array.from(w.b)); } return o; });

function statis(nama, f) {
  const { j, baca } = glb(f), wadah = {};
  const jalan = (i, M) => { const n = j.nodes[i], m = kali(M, matriks(n)); if (n.mesh != null) for (const p of j.meshes[n.mesh].primitives) kumpul(j, baca, path.dirname(f), p, m, wadah); for (const c of n.children || []) jalan(c, m); };
  for (const i of j.scenes[j.scene || 0].nodes) jalan(i, SATU);
  indeks.model[nama] = simpan(wadah);
}
function tokoh(nama, f) {
  const { j, baca } = glb(f), S = j.skins[0].joints, wadah = {};
  j.nodes.forEach((n) => { if (n.mesh != null) for (const p of j.meshes[n.mesh].primitives) kumpul(j, baca, path.dirname(f), p, SATU, wadah, { sendi: baca(p.attributes.JOINTS_0), bobot: baca(p.attributes.WEIGHTS_0) }); });
  const induk = (i) => S.findIndex((s) => (j.nodes[s].children || []).includes(i)), klip = {};
  for (const a of j.animations) if (KLIP.includes(a.name)) klip[a.name] = a.channels.filter((c) => S.includes(c.target.node) && c.target.path !== 'scale').map((c) => { const s = a.samplers[c.sampler], t = baca(s.input), v = baca(s.output); return { s: S.indexOf(c.target.node), j: c.target.path === 'rotation' ? 'q' : 'p', n: t.length, t: tulis(Float32Array.from(t)), v: tulis(Float32Array.from(v)) }; });
  indeks.orang[nama] = { bagian: simpan(wadah), balik: tulis(Float32Array.from(baca(j.skins[0].inverseBindMatrices))), sendi: S.map((s) => ({ n: j.nodes[s].name, i: induk(s), p: j.nodes[s].translation || [0, 0, 0], q: j.nodes[s].rotation || [0, 0, 0, 1] })), klip };
}

const pilih = fs.readFileSync(DAFTAR, 'utf8').split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith('#'));
for (const x of pilih) {
  const [pk, n] = x.split('/'), dasar = path.join(AKAR, PAKET[pk], 'Models'), f = ['GLB format', 'GLTF format'].map((d) => path.join(dasar, d, n + '.glb')).find(fs.existsSync);
  if (!f) { console.error('Tidak ditemukan: ' + x); process.exitCode = 1; continue; }
  (pk === 'orang' ? tokoh : statis)(x, f);
}
const keluar = path.join(__dirname, '..', 'public', 'kenney', 'aset.js'), js = `// Dibuat oleh alat/kemas-kenney.js dari aset Kenney (www.kenney.nl), lisensi CC0. Jangan diubah dengan tangan.\nwindow.ASET=${JSON.stringify(indeks)};\nwindow.ASET.data="${Buffer.concat(data).toString('base64')}";\n`;
fs.writeFileSync(keluar, js);
console.log(`${pilih.length} model, ${(js.length / 1e6).toFixed(2)} MB, terkirim ${(zlib.gzipSync(js).length / 1e6).toFixed(2)} MB`);
