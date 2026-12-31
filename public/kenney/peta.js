'use strict';
// Peta pulau: bentuk tanah, sungai, jalan, bangunan, dan isinya. Satu satuan = satu kepingan Kenney.
// Ubah tata letak di sini. Sumbu x ke timur, z ke selatan.
const P = window.P = {};
{
const { PI } = Math, L = P.L = 100, T = P.T = 80, idx = (x, z) => z * L + x, dalam = (x, z) => x >= 0 && z >= 0 && x < L && z < T;
let benih = 7; const acak = () => { benih = (benih * 1664525 + 1013904223) >>> 0; return benih / 4294967296; };
const antara = (a, b) => a + acak() * (b - a), pilih = (a) => a[acak() * a.length | 0];
const derau0 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
const derau = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (derau0(X, Z) * (1 - a) + derau0(X + 1, Z) * a) * (1 - b) + (derau0(X, Z + 1) * (1 - a) + derau0(X + 1, Z + 1) * a) * b; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), campur = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

// ===== TATA LETAK =====
// Daerah: kotak [x1, z1, x2, z2], dipakai untuk nama daerah, warna tanah, dan denah
P.DAERAH = [
  { id: 'kota', n: 'Kota', k: [55, 13, 89, 38] }, { id: 'med', n: 'Kota Pantai Mediterania', k: [55, 46, 91, 72] },
  { id: 'desa', n: 'Desa', k: [9, 18, 39, 48] }, { id: 'gunung', n: 'Hutan dan Air Terjun', k: [8, 3, 54, 17] }, { id: 'danau', n: 'Danau', k: [10, 49, 38, 66] },
];
const SUNGAI = [[41, 9], [41, 14], [44, 19], [48, 25], [46, 32], [44, 38], [47, 45], [49, 52], [47, 60], [48, 79]], ANAK = [[46, 57], [40, 57], [34, 56], [27, 57]], DANAU = [22, 57, 6.5, 4.6];
const JALAN_KOTA = { x: [56, 68, 80, 87], z: [14, 25, 36] };   // tiap jalan lebarnya dua kepingan
const JALAN_DESA = [[12, 25, 55, 25], [24, 13, 24, 47], [24, 47, 62, 47], [62, 47, 62, 54], [68, 38, 68, 54], [13, 25, 13, 40], [13, 40, 24, 40], [24, 47, 24, 51]];
const REL = P.REL = { z: 12, x1: 17, x2: 66 };

// ===== TANAH =====
// a air, r rumput, p jalan tanah, s pasir, b batu (Mediterania), k trotoar, j aspal
const tanah = P.tanah = new Array(L * T).fill('r'), tinggi = P.tinggi = new Uint8Array(L * T), padat = P.padat = new Uint8Array(L * T), jembatan = P.jembatan = {};
const isi = (x1, z1, x2, z2, t, f) => { for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) if (dalam(x, z) && (!f || f(x, z))) tanah[idx(x, z)] = t; };
const jarakGaris = (x, z, g) => { let m = 1e9; for (let i = 1; i < g.length; i++) { const [a, b] = g[i - 1], [c, d] = g[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - t * (c - a), z - b - t * (d - b))); } return m; };
for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) {
  const u = Math.abs(x - 50) / 47, v = Math.abs(z - 38) / 35, d = (u ** 3.2 + v ** 3.2) ** (1 / 3.2) + (derau(x * .16, z * .16) - .5) * .09;
  const teluk = ((x - 75) / 12) ** 2 + ((z - 73) / 9.5) ** 2 < 1;
  tanah[idx(x, z)] = d > 1 || teluk ? 'a' : (z > 50 && (d > .9 || ((x - 75) / 15) ** 2 + ((z - 73) / 12) ** 2 < 1)) || d > .965 ? 's' : 'r';
}
isi(56, 48, 90, 61, 'b', (x, z) => tanah[idx(x, z)] !== 'a' && ((x - 73) / 18) ** 2 + ((z - 54) / 7.5) ** 2 < 1.05);
isi(55, 13, 89, 38, 'k');
for (const x of JALAN_KOTA.x) isi(x, 14, x + 1, 37, 'j'); for (const z of JALAN_KOTA.z) isi(56, z, 88, z + 1, 'j');
for (const [a, b, c, d] of JALAN_DESA) isi(a, b, c, d, 'p', (x, z) => tanah[idx(x, z)] !== 'k' && tanah[idx(x, z)] !== 'j' && tanah[idx(x, z)] !== 'b');
isi(22, 29, 26, 33, 'p'); // alun-alun desa
const airTawar = (x, z) => jarakGaris(x, z, SUNGAI) < 1.35 + Math.max(0, z - 50) * .05 || jarakGaris(x, z, ANAK) < .75 || ((x - DANAU[0]) / DANAU[2]) ** 2 + ((z - DANAU[1]) / DANAU[3]) ** 2 < 1;
const dulu = tanah.slice(); isi(0, 9, L - 1, T - 1, 'a', airTawar);
const A = (x, z, t = 'a') => !dalam(x, z) || tanah[idx(x, z)] === t;
// air yang terjepit (lebar satu dan menyudut) dirapikan supaya selalu ada kepingan sungai yang pas
for (let u = 0; u < 3; u++) for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) if (tanah[idx(x, z)] !== 'a') { const n = A(x - 1, z) + A(x + 1, z) + A(x, z - 1) + A(x, z + 1); if (n >= 3) tanah[idx(x, z)] = 'a'; } else if (A(x - 1, z) + A(x + 1, z) + A(x, z - 1) + A(x, z + 1) < 1) tanah[idx(x, z)] = dulu[idx(x, z)] === 'a' ? 'r' : dulu[idx(x, z)];
// jembatan: tempat jalan atau rel lama bertemu air
for (let z = 9; z < T; z++) for (let x = 0; x < L; x++) if (A(x, z) && (dulu[idx(x, z)] === 'p')) jembatan[idx(x, z)] = 'kayu';

// tebing di utara, air terjun di hulu sungai
for (let z = 3; z < 10; z++) for (let x = 26; x < 58; x++) { if (A(x, z)) continue; const h = 3.6 - Math.hypot((x - 41) / 5.2, (z - 4.5) / 2.3) * 1.15 + (derau(x * .5, z * .5) - .5) * 1.2; tinggi[idx(x, z)] = Math.max(0, Math.min(3, Math.round(h))); }
for (let x = 40; x <= 42; x++) for (let z = 4; z <= 8; z++) tinggi[idx(x, z)] = z < 7 ? 3 : 2;
for (let i = 0; i < L * T; i++) { if (tinggi[i]) padat[i] = 1; if (tanah[i] === 'a' && !jembatan[i]) padat[i] = 1; }

// ===== WARNA TANAH =====
const RUMPUT = hex('#8CCB5E'), RUMPUT2 = hex('#7EBE52'), PASIR = hex('#F3E0A8'), BATU = hex('#E6DCC8'), BATU2 = hex('#D9CEB8'), PLASA = hex('#CFC9BE'), AIR = hex('#6FD3E8'), DALAM = hex('#3FA9D6');
const warnaTanah = (x, z) => { const t = tanah[idx(x, z)]; let u = t; if (t === 'a' || t === 'p') { u = 'r'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (dalam(x + a, z + b)) { const n = tanah[idx(x + a, z + b)]; if (n === 's' || n === 'b' || n === 'k' || n === 'j') { u = n; break; } if (n === 'r') break; } }
  return u === 's' ? PASIR : u === 'b' ? ((x + z) % 2 ? BATU : BATU2) : u === 'k' || u === 'j' ? PLASA : campur(RUMPUT, RUMPUT2, Math.round(derau(x * .13, z * .13) * 5) / 5); };
P.warnaTanah = warnaTanah;
// bahan game lama untuk permukaan tiap kepingan: rumput, pasir (tanah), atau batu susun
const BH = G.BAHAN, bahanTanah = (x, z) => { const w = warnaTanah(x, z); return w === PASIR ? BH.tanah : w === BATU || w === BATU2 || w === PLASA ? BH.susun : BH.rumput; };
// jarak ke darat, untuk warna laut yang makin dalam
const jauh = new Float32Array(L * T).fill(99); for (let i = 0; i < L * T; i++) if (tanah[i] !== 'a') jauh[i] = 0;
for (let u = 0; u < 9; u++) for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dalam(x + a, z + b)) jauh[idx(x, z)] = Math.min(jauh[idx(x, z)], jauh[idx(x + a, z + b)] + 1);
const warnaAir = (c, X, Y, Z) => { let s = 0; for (const a of [-.5, .5]) for (const b of [-.5, .5]) { const x = Math.round(X + a * .98), z = Math.round(Z + b * .98); s += dalam(x, z) ? Math.min(8, jauh[idx(x, z)]) : 8; } return campur(AIR, DALAM, Math.min(1, Math.max(0, s / 4 - 2) / 5)); };
P.LAUT = DALAM;
// jarak tiap kepingan air ke darat (0 darat .. 1 jauh), dibaca bahan air jernih di gaya.js
P.petaAir = () => Uint8Array.from(jauh, (v) => Math.min(255, v / 4 * 255));

// ===== KEPINGAN SUNGAI DAN JALAN KENNEY =====
// Tiap kepingan dibaca tepinya (4 sisi dan 4 sudut: air atau darat), lalu dipasang yang tepinya cocok dengan tetangganya.
const TITIK = [[0, -.48], [.48, 0], [0, 48e-2], [-.48, 0], [.48, -.48], [.48, .48], [-.48, .48], [-.48, -.48]];
const kena = (s, x, z) => { for (let i = 0; i < s.length; i += 3) { const [a, b, c] = [s[i], s[i + 1], s[i + 2]], d = (p, q) => (x - q[0]) * (p[2] - q[2]) - (p[0] - q[0]) * (z - q[2]), u = d(a, b), v = d(b, c), w = d(c, a); if (!((u < -1e-6 || v < -1e-6 || w < -1e-6) && (u > 1e-6 || v > 1e-6 || w > 1e-6))) return 1; } return 0; };
const putar = (x, z, r) => { const c = Math.round(Math.cos(r)), s = Math.round(Math.sin(r)); return [x * c + z * s, -x * s + z * c]; };
const KEPING = (awal, nama, dasar) => { const o = {}; for (const n of nama) { const s = dasar(awal + n), v = TITIK.map(([x, z]) => kena(s, x, z)); for (let r = 0; r < 4; r++) { const k = TITIK.map(([x, z]) => { const [a, b] = putar(x, z, -r * PI / 2); return v[TITIK.findIndex((t) => Math.abs(t[0] - a) < .01 && Math.abs(t[1] - b) < .01)]; }).join(''); (o[k] = o[k] || []).push([awal + n, r * PI / 2]); } } return o; };
const BENTUK = ['Bend', 'Corner', 'CornerSmall', 'Cross', 'EndClosed', 'Open', 'Side', 'SideOpen', 'Split', 'Straight'];
const segiAir = (n) => N.segitiga(n, 'air'), segiJalan = (n) => N.segitiga(n, 'w').reduce((o, p, i, a) => { if (i % 3 === 0 && a[i][1] < -.09 && a[i + 1][1] < -.09 && a[i + 2][1] < -.09) o.push(a[i], a[i + 1], a[i + 2]); return o; }, []);
const SUNGAI_K = KEPING('alam/ground_river', BENTUK, segiAir), JALAN_K = KEPING('alam/ground_path', BENTUK, segiJalan);
P.tidakPas = 0;
function cocok(tabel, sama, x, z) {
  const s = TITIK.map(([a, b]) => sama(x + Math.sign(a), z + Math.sign(b)) ? 1 : 0), [u, t, l, b] = s, k = [u, t, l, b, s[4] && u && t, s[5] && l && t, s[6] && l && b, s[7] && u && b].map(Number).join('');
  if (tabel[k]) return tabel[k]; P.tidakPas++; let m = null, mi = 99; for (const q in tabel) { let d = 0; for (let i = 0; i < 8; i++) if (q[i] !== k[i]) d += i < 4 ? 3 : 1; if (d < mi) { mi = d; m = tabel[q]; } } return m;
}
// aspal: tiap perempat kepingan beraspal kalau tetangga di sudut itu juga jalan
const segi4 = [[.25, -.25], [.25, .25], [-.25, .25], [-.25, -.25]], ASPAL = {};
for (const n of ['center', 'side', 'corner-inner', 'corner-outer']) { const s = N.segitiga('kota/road-asphalt-' + n, 'asphalt'), v = segi4.map(([x, z]) => kena(s, x, z)); for (let r = 0; r < 4; r++) { const k = segi4.map(([x, z]) => { const [a, b] = putar(x, z, -r * PI / 2); return v[segi4.findIndex((t) => t[0] === a && t[1] === b)]; }).join(''); ASPAL[k] = ASPAL[k] || ['kota/road-asphalt-' + n, r * PI / 2]; } }

// ===== MENARUH BENDA =====
const PETAK = P.PETAK = 10, petak = {}, wadahDi = (x, z) => { const k = Math.floor(x / PETAK) + ',' + Math.floor(z / PETAK); return petak[k] = petak[k] || new N.Wadah(); };
P.bulat = []; // rintangan bulat: [x, z, jari-jari]
// Warna Nature Kit aslinya kehijauan-biru dan jingga terang; digeser supaya serasi dengan rumput dan paket lain
const ALAM = { '41,201,171': [112, 182, 78], '43,166,170': [80, 148, 76], '44,216,184': [140, 203, 94], '226,131,87': [217, 185, 126], '181,104,69': [176, 122, 74], '255,142,98': [201, 132, 67], '196,109,75': [138, 90, 52], '204,118,94': [115, 80, 56], '184,226,232': [181, 175, 163], '154,181,186': [143, 137, 125] };
const KULIT = [126, 91, 64], TEBING = [168, 161, 149];
const palet = (c, n) => { const k = c[0] + ',' + c[1] + ',' + c[2]; return k === '226,131,87' && /tree|stump|log/.test(n) ? KULIT : /cliff|rock/.test(n) && (k === '226,131,87' || k === '181,104,69') ? TEBING : ALAM[k]; };
// ===== BAHAN GAME LAMA UNTUK TIAP WARNA KENNEY =====
// Kenney hanya memberi warna. Di sini tiap warna diberi bahan game lama: daun, kulit kayu, papan, genting, plester, batu.
const BHN = G.BAHAN, rupa = (c) => { const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 26) return 'abu'; if (g >= r && g >= b) return 'hijau'; if (b > r && b > g) return 'biru'; if (r - b > 40 && g > b && r - g < 110 && g > 60) return mx > 235 && mn > 150 ? 'krem' : 'coklat'; return r > g + 60 ? 'merah' : 'lain'; };
N.kelas = (n, c) => {
  const [pk, nm] = n.split('/'), k = c[0] + ',' + c[1] + ',' + c[2], w = rupa(c), BH = BHN;
  if (pk === 'alam') { if (/cliff|rock|stone|campfire/.test(nm)) return BH.batu; return ({ '41,201,171': BH.daun, '43,166,170': BH.daun, '255,146,65': BH.daun, '44,216,184': BH.daun, '226,131,87': /tree|stump|log/.test(nm) ? BH.kulitkayu : BH.tanah, '181,104,69': BH.tanah, '204,118,94': BH.kulitkayu, '255,142,98': BH.papan, '196,109,75': BH.kayu, '245,215,187': BH.ujung, '184,226,232': BH.batu, '154,181,186': BH.batu })[k] || 0; }
  if (pk === 'desa') { if (/^tree|hedge/.test(nm)) return w === 'hijau' ? BH.daun : BH.kulitkayu; if (/fountain/.test(nm)) return w === 'biru' && c[2] > 200 ? BH.air : BH.batu; if (/^roof/.test(nm) && (w === 'hijau' || w === 'merah')) return BH.genting; if (w === 'biru' || w === 'abu') return /chimney|pillar|stairs|lantern/.test(nm) ? BH.batu : BH.plester; if (w === 'coklat') return /wall-wood/.test(nm) ? BH.papan : BH.kayu; return 0; }
  if (pk === 'laut') return /palm/.test(nm) ? (w === 'hijau' ? BH.daun : BH.kulitkayu) : w === 'coklat' ? BH.papan : 0;
  if (pk === 'kastel') return w === 'abu' || w === 'krem' || c[0] > 225 ? BH.susun : w === 'coklat' ? BH.kayu : w === 'merah' || w === 'biru' ? BH.genting : 0;
  if (pk === 'taman' || pk === 'alat' || pk === 'perabot' || pk === 'kapal') return w === 'coklat' ? BH.kayu : 0;
  return 0;
};
// kayu Pirate Kit terlalu jingga: digelapkan ke warna kayu game lama
const kayuLaut = (c) => (rupa(c) === 'coklat' ? [c[0] * .74, c[1] * .68, c[2] * .62] : null);
const taruh = (n, x, z, o = {}) => { if (n.startsWith('laut/') && !o.w) o = { ...o, w: kayuLaut }; if (n.startsWith('alam/')) { const w = o.w; o = { ...o, w: w ? (c, X, Y, Z) => w(c, X, Y, Z) || palet(c, n) : (c) => palet(c, n) }; } const y = (o.y || 0) + (n.startsWith('alam/') ? .05 * (Array.isArray(o.s) ? o.s[1] : o.s || 1) : 0); wadahDi(x, z).taruh(n, x, y, z, o); if (o.b) P.bulat.push([x, z, o.b]); return true; };
const kunci = (x1, z1, x2, z2) => { for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) if (dalam(x, z)) padat[idx(x, z)] = 1; };
const pesan = new Uint8Array(L * T), jaga = (x1, z1, x2, z2) => { for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) if (dalam(x, z)) pesan[idx(x, z)] = 1; }; // tidak boleh ditumbuhi pohon

function gelar() {
  for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) {
    const i = idx(x, z), t = tanah[i], w = warnaTanah(x, z), mt = bahanTanah(x, z); if (tinggi[i]) continue;
    if (t === 'a') { const p = cocok(SUNGAI_K, (a, b) => A(a, b), x, z), [n, r] = p[0]; taruh(n, x, z, { r, t: w, mt }); if (jembatan[i]) continue; }
    else if (t === 'p') { const [n, r] = cocok(JALAN_K, (a, b) => dalam(a, b) && (tanah[idx(a, b)] === 'p' || jembatan[idx(a, b)] || 'kjb'.includes(tanah[idx(a, b)])), x, z)[0]; taruh(n, x, z, { r, t: w, mt }); }
    else if (t === 'j') { const J = (a, b) => A(a, b, 'j'), k = segi4.map(([a, b]) => J(x + Math.sign(a), z) && J(x, z + Math.sign(b)) && J(x + Math.sign(a), z + Math.sign(b)) ? 1 : 0).join(''), [n, r] = ASPAL[k] || ASPAL['1111']; taruh(n, x, z, { r }); }
    else if (t === 'k') taruh('kota/road-asphalt-pavement', x, z, { y: .05 });
    else taruh('alam/ground_grass', x, z, { t: w, mt, u: mt === BH.susun ? .8 : 1 });
  }
  // pinggir trotoar kota
}
const warnaAirKeping = (c, X, Y, Z) => (c[2] > c[0] + 12 ? warnaAir(c, X, Y, Z) : null);

// ---- warna bangunan: dinding (keabu-abuan ungu), atap (hijau atau merah), kayu
const terang = (c) => (c[0] + c[1] + c[2]) / 3, kali = (h, c, d) => hex(h).map((v) => Math.min(255, v * terang(c) / d));
const gaya = (o) => (c) => { const [r, g, b] = c; if (o.atap && ((g > r + 25 && g > b) || (r > 175 && g < 115 && b < 125))) return kali(o.atap, c, g > r ? 140 : 135); if (o.dinding && b > r + 4 && b > 90 && g < b + 2) return kali(o.dinding, c, 175); if (o.papan && r > g + 20 && r < 150) return kali(o.papan, c, 80); if (o.kayu && r > 150 && g > 80 && g < 170 && b < 130) return kali(o.kayu, c, 140); return null; };
const ARAH = { t: 0, s: -PI / 2, b: PI, u: PI / 2 };

// Rumah dari kepingan Fantasy Town. x, z: sudut barat laut, l lebar (x), d dalam (z), t tingkat
function rumah(x, z, l, d, t, o) {
  const w = gaya(o), kayu = o.bahan === 'kayu' ? 'wall-wood' : 'wall', P2 = (n, a, b, y, r) => taruh('desa/' + n, a, b, { y, r, w }), dasar = .0;
  const pintu = o.pintu || ['s', l >> 1], jend = o.jendela || ['window-shutters', 'window-glass'];
  for (let y = 0; y < t; y++) for (const [sisi, n] of [['s', l], ['t', d], ['u', l], ['b', d]]) for (let i = 0; i < n; i++) {
    const a = sisi === 's' || sisi === 'u' ? x + i : sisi === 't' ? x + l - 1 : x, b = sisi === 't' || sisi === 'b' ? z + i : sisi === 's' ? z + d - 1 : z, depan = sisi === 's' || sisi === 't';
    let m = kayu; if (depan) m = y === 0 && sisi === pintu[0] && i === pintu[1] ? kayu + '-door' : (o.lengkung && y === 0 && i % 2 === 0) ? kayu + '-doorway-round' : derau0(a * 3 + y, b * 5 + i) < (o.kaca || .7) ? kayu + '-' + jend[(a + b + y) % jend.length] : o.silang && y > 0 ? kayu + '-detail-cross' : kayu;
    if (!N.ada('desa/' + m)) m = kayu; P2(m, a, b, dasar + y, ARAH[sisi]);
  }
  const H = dasar + t, at = o.bentuk || (l === 2 || d === 2 ? 'pelana' : 'datar');
  if (at === 'pelana' && d === 2) for (let i = 0; i < l; i++) { const e = i === 0 ? 0 : i === l - 1 ? 2 : 1; P2(['roof-right', 'roof', 'roof-left'][e], x + i, z, H, -PI / 2); P2(['roof-left', 'roof', 'roof-right'][e], x + i, z + 1, H, PI / 2); }
  else if (at === 'pelana') for (let i = 0; i < d; i++) { const e = i === 0 ? 0 : i === d - 1 ? 2 : 1; P2(['roof-left', 'roof', 'roof-right'][e], x, z + i, H, 0); P2(['roof-right', 'roof', 'roof-left'][e], x + 1, z + i, H, PI); }
  else if (at === 'kubah') taruh('desa/roof-high-point', x + (l - 1) / 2, z + (d - 1) / 2, { y: H, s: [l, l * .8, d], w });
  else { for (let a = 0; a < l; a++) for (let b = 0; b < d; b++) P2('roof-flat', x + a, z + b, H - .02, 0); if (o.teras) { taruh('perabot/pottedPlant', x + .1, z + .1, { y: H + .1, s: 1 }); if (l > 1) taruh('makam/urn-round', x + l - 1, z + d - 1, { y: H + .1, s: .9 }); } }
  if (o.cerobong) taruh('desa/chimney-top', x + .6, z + .2, { y: H + .35, w }); if (o.kain) taruh('desa/overhang', x + (pintu[0] === 's' ? pintu[1] : l - 1), z + d - 1, { r: ARAH.s, w: gaya({ kayu: o.kain }) });
  kunci(x, z, x + l - 1, z + d - 1); jaga(x - 1, z - 1, x + l, z + d + 1);
}
// Gedung kota dari kubus Retro Urban
function gedung(x, z, l, d, t, o) {
  const j = o.jenis || 'a', cat = hex(o.cat || '#FFFFFF');
  for (let y = 0; y < t; y++) for (let a = 0; a < l; a++) for (let b = 0; b < d; b++) {
    const S = b === d - 1, E = a === l - 1, W = a === 0, U = b === 0, y2 = .05 + y; if (!(S || E || W || U) && y < t - 1) continue;
    let m = 'wall-' + j; const pin = y === 0 && S && a === (l >> 1), gar = y === 0 && o.garasi && S && a !== (l >> 1);
    if (S || E) m += pin ? '-door' : gar ? '-garage' : derau0(x + a * 3, z + b * 7) < .85 || y ? '-window' : '';
    taruh('kota/' + m, x + a, z + b, { y: y2, r: S ? PI : -PI / 2, cat });
    if (S && E && l + d > 2) taruh(`kota/wall-${j}-flat-window`, x + a + .505, z + b, { y: y2, r: -PI / 2, cat });
    if (y === 0 && S && o.kain && !gar) taruh('kota/detail-awning-wide', x + a, z + b + .62, { y: .8, r: PI });
    if (y > 0 && S && o.balkon && a % 2 === 0) taruh('kota/balcony-type-a', x + a, z + b + .62, { y: y2 - .02, r: PI });
  }
  const H = .05 + t; if (o.atap === 'miring') for (let a = 0; a < l; a++) for (let b = 0; b < d; b++) taruh(`kota/wall-${j}-roof`, x + a, z + b, { y: H, cat });
  else if (l > 2 && d > 2) taruh(`kota/wall-${j}-low`, x + l / 2 - .5, z + d / 2 - .5, { y: H, cat });
  kunci(x, z, x + l - 1, z + d - 1);
}
P.gelar = () => {
  gelar();
  // tebing
  for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) for (let h = 0; h < tinggi[idx(x, z)]; h++) if (h === tinggi[idx(x, z)] - 1 || h < 3) taruh('alam/cliff_block_rock', x, z, { y: h, t: campur(RUMPUT, RUMPUT2, derau(x * .3, z * .3)), u: .6 });
  for (let x = 40; x <= 42; x++) { for (let y = 0; y < 2; y++) taruh('alam/cliff_waterfall_rock', x, 8.18, { y, r: 0, airJadi: [150, 215, 240] }); }

  // ---- jembatan
  for (const k in jembatan) { const x = k % L, z = k / L | 0, ns = jembatan[idx(x, z - 1)] || (tanah[idx(x, z - 1)] === 'p' && !jembatan[idx(x - 1, z)]); taruh('alam/bridge_wood', x, z, { r: ns ? PI / 2 : 0 }); }

  // ===== KOTA =====
  const CAT = ['#FFE3C2', '#FFC9A8', '#CFE3FF', '#FFD9E0', '#E6F2C8', '#FFF1D6', '#D8D4FF'];
  let c = 0; const g = (x, z, l, d, t, o = {}) => gedung(x, z, l, d, t, { cat: CAT[c++ % CAT.length], ...o });
  g(59, 17, 3, 3, 5, { balkon: 1 }); g(63, 17, 4, 3, 3, { kain: 1 }); g(59, 21, 4, 3, 2, { jenis: 'b', garasi: 1, cat: '#FFFFFF' }); g(64, 21, 3, 3, 4, { balkon: 1 });
  g(71, 17, 4, 3, 4, { balkon: 1 }); g(76, 17, 3, 3, 6); g(71, 21, 3, 3, 2, { kain: 1, atap: 'miring' }); g(75, 21, 4, 3, 3, { kain: 1 });
  g(83, 17, 3, 3, 3, { kain: 1 }); g(83, 21, 3, 3, 2, { jenis: 'b', garasi: 1, cat: '#E8FFE8' });
  g(59, 28, 3, 3, 3, { kain: 1 }); g(63, 28, 4, 3, 4, { balkon: 1 }); g(59, 32, 3, 3, 2, { atap: 'miring' }); g(63, 32, 4, 3, 2, { kain: 1 });
  g(83, 28, 3, 3, 4, { balkon: 1 }); g(83, 32, 3, 3, 2, { kain: 1, atap: 'miring' });
  // taman kota
  for (let z = 28; z <= 34; z++) for (let x = 71; x <= 78; x++) { const jl = x === 74 || x === 75 || z === 31; taruh('alam/ground_grass', x, z, { y: .02, t: jl ? BATU2 : RUMPUT, mt: jl ? BH.susun : BH.rumput }); }
  taruh('desa/fountain-round-detail', 74.5, 31, { airJadi: [96, 196, 238], y: .06, s: 1.1 }); kunci(74, 30, 75, 31); P.bulat.push([74.5, 31, 1.2]);
  for (const [x, z] of [[71, 28], [78, 28], [71, 34], [78, 34], [72, 32.5], [77, 29.5]]) taruh('alam/tree_default', x, z, { s: 1.25, b: .3, y: .03 });
  for (const [x, z] of [[73, 28.5], [76, 28.5], [73, 33.5], [76, 33.5]]) taruh('kota/detail-bench', x, z, { r: z > 30 ? PI : 0, y: .05, s: 1.1, b: .3 });
  taruh('taman/stall-food', 77.4, 32.6, { r: PI, y: .05, s: .85, b: .5 }); taruh('taman/stall-drinks', 71.8, 30, { r: PI, y: .05, s: .85, b: .5 }); taruh('taman/park-entrance', 74.5, 34.9, { y: .05, s: .72, w: (q) => q }); P.bulat.push([73.6, 34.9, .3], [75.4, 34.9, .3]);
  for (const x of JALAN_KOTA.x) for (const z of [18.5, 22.5, 29.5, 33.5]) if (x < 87) taruh('kota/detail-light-single', x + 2, z, { r: PI / 2, y: .05, s: 1.6, b: .12 });
  for (const x of [68, 80]) for (const z of [25]) { taruh('kota/detail-light-traffic', x - .75, z + 2, { r: PI, y: .05, s: 1.5, b: .12 }); taruh('kota/detail-light-traffic', x + 1.75, z - .9, { y: .05, s: 1.5, b: .12 }); }
  for (const [x, z] of [[58.6, 24], [67, 24], [70.7, 24], [79, 24], [58.6, 35], [67, 35], [82.4, 24], [82.4, 35], [79, 16.2], [67, 16.2]]) taruh('kota/tree-park-large', x, z, { y: .05, s: .8, b: .4 });
  taruh('kota/detail-dumpster-closed', 62.6, 24, { y: .05, b: .35, r: PI }); taruh('balap/billboard', 60, 20.2, { y: 5.05, s: 2.2, w: (q) => (terang(q) > 225 ? hex('#FFD34D') : null) }); taruh('balap/pitsOfficeRoof', 77.0, 20.4, { y: 6.05, s: 1.7 });
  // stasiun kota dan desa
  for (const [x, n] of [[64, 1], [19, 2]]) { taruh('balap/pitsOffice', x - .3, REL.z + 3.55 - (n === 1 ? 1.2 : .6) - .1 - (n === 1 ? .9 : 0), { s: [2.6, 1.7, 1.2] }); if (n === 2) { kunci(x - 1, 13, x + 1, 14); jaga(x - 3, 11, x + 4, 16); } }

  // ===== MEDITERANIA =====
  const PUTIH = '#FFFBF2', KREM = '#FFE9C9', JINGGA = '#E8794A', BIRU = '#3F8FD8', med = (x, z, l, d, t, o = {}) => rumah(x, z, l, d, t, { dinding: PUTIH, atap: JINGGA, kayu: '#D8A777', papan: '#5FA3D6', jendela: ['window-shutters', 'window-round', 'window-glass'], ...o });
  med(57, 49, 3, 2, 1, { bentuk: 'datar', teras: 1 }); med(57, 53, 3, 2, 2, { dinding: KREM }); med(57, 57, 2, 2, 1, { atap: BIRU, bentuk: 'kubah' });
  med(64, 49, 3, 2, 2, { bentuk: 'datar', teras: 1, dinding: PUTIH }); med(64, 50, 2, 2, 1, {});
  med(71, 48, 3, 2, 2, { lengkung: 1 }); med(75, 48, 2, 2, 3, { atap: BIRU, bentuk: 'kubah' }); med(78, 49, 3, 2, 1, { dinding: KREM });
  med(83, 50, 2, 3, 2, { dinding: '#FFDCCB' }); med(86, 52, 3, 2, 1, { bentuk: 'datar', teras: 1 }); med(82, 55, 3, 2, 2, {}); med(87, 56, 2, 2, 1, { atap: BIRU, bentuk: 'kubah' });
  med(62, 57, 3, 2, 1, { lengkung: 1 });
  taruh('desa/fountain-square-detail', 74, 54, { airJadi: [96, 196, 238], s: 1, w: gaya({ dinding: '#FFF3DC' }) }); P.bulat.push([74, 54, 1.2]); kunci(73, 53, 74, 54);
  const kios = [[69.5, 53, 'red'], [69.5, 55, 'green'], [78.3, 53, 'green'], [78.3, 55, 'red'], [71.8, 57.6, 'red'], [76.4, 57.6, 'green']], dagang = ['makan/orange', 'makan/cabbage', 'makan/fish', 'makan/watermelon', 'makan/loaf-round', 'makan/pumpkin-basic'];
  kios.forEach(([x, z, m], i) => { taruh('desa/stall-' + m, x, z, { r: i > 3 ? -PI / 2 : i > 1 ? PI : 0, b: .5, w: gaya({}) }); for (let q = -1; q < 2; q++) taruh(dagang[i], x + (i > 3 ? q * .27 : 0), z + (i > 3 ? 0 : q * .27), { y: .42, s: dagang[i] === 'makan/orange' ? 1.3 : .55 }); });
  for (const [x, z] of [[67, 56.6], [81, 58.4], [80.6, 52.4]]) { taruh('perabot/tableRound', x - .35 * 1, z + .4, { y: .3, s: 1, r: 0, b: 0 }); P.bulat.push([x, z, .4]); for (const a of [0, 2.1, 4.2]) taruh('makam/urn-round', x + Math.cos(a) * 3.2, z + Math.sin(a) * .1 + 20 * 0, { s: .001 }); }
  for (const [x, z] of [[61, 51], [61.2, 55.5], [68.2, 48], [70, 48.6], [82, 48.5], [85.8, 49], [90, 54.5], [81, 57.2]]) taruh('desa/tree-high-round', x, z, { s: .85, b: .28 });
  for (const [x, z] of [[71.5, 52], [76.6, 52], [71.5, 56.2], [76.6, 56.2], [66.5, 53.5], [81.2, 54.2]]) taruh('desa/lantern', x, z, { b: .12, s: .85, w: gaya({ dinding: '#F4E7CF' }) });
  for (const [x, z] of [[60.6, 49.2], [67.6, 51.8], [74.6, 50.7], [80.9, 51.5], [85.6, 54.6], [65.4, 59.4]]) taruh('perabot/pottedPlant', x, z, { s: 1.1, b: .16, w: null });
  // dermaga
  for (let z = 62; z <= 70; z++) if (A(74, z)) { taruh('laut/structure-platform-dock-small', 74, z, { s: [.62, .3, .42], y: -.18, w: null }); jembatan[idx(74, z)] = 'dermaga'; padat[idx(74, z)] = 0; }
  for (let x = 71; x <= 77; x++) if (x !== 74) { taruh('laut/structure-platform-dock-small', x, 69, { s: [.42, .3, .62], y: -.18, r: 0 }); jembatan[idx(x, 69)] = 'dermaga'; padat[idx(x, 69)] = 0; }
  taruh('laut/barrel', 72, 69.2, { s: .28, y: .2, b: .2 }); taruh('laut/crate', 76.6, 69.2, { s: .35, y: .2, b: .22 });
  // menara jaga di ujung teluk
  for (const [n, y] of [['base', 0], ['mid', 1], ['mid-windows', 2], ['mid-windows', 3], ['top-roof-high', 4]]) taruh('kastel/tower-square-' + n, 88, 61, { y: y * 1.3, s: 1.3, w: gaya({ kayu: '#F3E9D6' }) }); kunci(88, 61, 88, 61); jaga(86, 59, 90, 63); taruh('kastel/flag', 88, 61, { y: 6.9, s: 1.2 });
  // pantai
  const kelapa = (x, z) => taruh(pilih(['laut/palm-detailed-bend', 'laut/palm-detailed-straight']), x, z, { s: antara(.4, .52), r: antara(0, 6), b: .2 });
  for (let i = 0; i < 260; i++) { const x = antara(5, 95) | 0, z = antara(50, 74) | 0; if (tanah[idx(x, z)] === 's' && !pesan[idx(x, z)] && !padat[idx(x, z)] && acak() < .42 && Math.abs(x - 74) > 2) { kelapa(x, z); jaga(x - 1, z - 1, x + 1, z + 1); } }

  // ===== DESA =====
  const d1 = { dinding: '#FFF0D2', atap: '#E05B4B', kayu: '#C98A5A', cerobong: 1 }, d2 = { bahan: 'kayu', atap: '#57B08A', papan: '#A9683F', kayu: '#D9A06B', cerobong: 1, silang: 1 }, d3 = { dinding: '#FFE2B8', atap: '#E8A33D', kayu: '#B97A4E', cerobong: 1 };
  rumah(26, 21, 3, 2, 1, d1); rumah(31, 21, 2, 3, 1, d2); rumah(19, 21, 3, 2, 1, d3); rumah(35, 21, 3, 2, 1, d3); rumah(18, 28, 2, 3, 1, d2); rumah(28, 27, 3, 2, 2, { ...d1, silang: 1 }); rumah(18, 34, 3, 2, 1, d1); rumah(8, 28, 3, 2, 1, d2); rumah(9, 33, 2, 3, 1, d3); rumah(17, 42, 3, 2, 1, d2); rumah(27, 43, 3, 2, 1, d1);
  // kincir angin
  rumah(14, 19, 2, 2, 3, { dinding: '#FFF6E2', atap: '#D9503F', kayu: '#B97A4E', bentuk: 'kubah', kaca: .3 }); P.kincir = [14.5, 2.9, 21.25];
  taruh('desa/fountain-round-detail', 24, 31, { airJadi: [96, 196, 238], s: .62, w: gaya({}) }); P.bulat.push([24, 31, .75]); kunci(24, 31, 24, 31);
  taruh('desa/stall-red', 22, 33.7, { r: PI / 2, b: .5 }); taruh('desa/stall-green', 26, 33.7, { r: PI / 2, b: .5 }); taruh('desa/cart', 26.6, 29.4, { r: .6, s: .9, b: .5 });
  // ladang
  const tanam = ['alam/crop_carrot', 'alam/crops_cornStageD', 'alam/crop_pumpkin', 'alam/crops_wheatStageB', 'alam/crop_turnip', 'alam/crop_melon', 'alam/crops_leafsStageB', 'alam/crops_cornStageB'];
  const ladang = (x1, z1, l, d, mulai) => { jaga(x1 - 1, z1 - 1, x1 + l, z1 + d); for (let a = 0; a < l; a++) for (let b = 0; b < d; b++) { const x = x1 + a, z = z1 + b; taruh('alam/crops_dirtSingle', x, z, { s: [2.3, 1, 2.6] }); const n = tanam[(mulai + (b >> 1)) % tanam.length]; for (const q of [-.22, .22]) taruh(n, x + q, z + antara(-.06, .06), { s: n.includes('corn') ? .8 : 1, r: antara(0, 6), y: .04 }); } };
  ladang(29, 33, 8, 7, 0); ladang(14, 45, 1, 1, 0); ladang(10, 43, 5, 4, 3);
  const pagar = (x1, z1, x2, z2, celah) => { for (let x = x1; x <= x2; x++) { taruh('alam/fence_simple', x, z1, {}); if (!(celah && Math.abs(x - celah) < 1)) taruh('alam/fence_simple', x, z2, { r: PI }); } for (let z = z1; z <= z2; z++) { taruh('alam/fence_simple', x1, z, { r: PI / 2 }); taruh('alam/fence_simple', x2, z, { r: -PI / 2 }); } };
  pagar(28, 32, 37, 40, 33); jaga(27, 31, 38, 41);
  taruh('mobil/tractor', 31, 41.8, { s: .5, r: 1.2, b: .5 }); for (const [x, z] of [[34.6, 42], [35.3, 42.2], [35, 41.4]]) taruh('makam/hay-bale' + (acak() < .5 ? '-bundled' : ''), x, z, { s: 1.1, r: antara(0, 3), b: .3 });
  taruh('alat/workbench-anvil', 21.6, 27.2, { s: 1.6, b: .35 }); taruh('alat/signpost', 25, 26.2, { s: 1.6, b: .12, r: .4 }); taruh('alam/log_stack', 34.3, 23.4, { b: .35 }); taruh('alat/bucket', 24.9, 30.4, { s: 1.2 });
  for (const [x, z] of [[23, 26.4], [23, 22], [25, 36], [23, 41], [30, 26.2], [38, 26.2], [16, 26.2]]) taruh('makam/lightpost-single', x, z, { b: .12, s: .95 });
  // danau
  taruh('laut/structure-platform-dock-small', 24, 52.6, { s: [.5, .3, .5], y: -.2 }); taruh('laut/boat-row-small', 20, 56, { s: .42, y: -.12, r: .7 }); for (let i = 0; i < 26; i++) { const x = antara(16, 29), z = antara(53, 61); if (A(Math.round(x), Math.round(z)) && jauh[idx(Math.round(x), Math.round(z))] === 1) taruh('alam/lily_large', x, z, { y: -.05, s: antara(.7, 1.2), r: antara(0, 6) }); }
  taruh('hutan/tent', 32, 51.6, { s: .9, r: -.6, b: .6 }); taruh('alam/campfire_stones', 33.4, 52.4, { b: .25 }); taruh('alam/tent_detailedOpen', 34.8, 51.4, { s: 1.4, r: .5, b: .5 });
  // perkemahan hutan
  taruh('alam/tent_detailedOpen', 34, 15.6, { s: 1.4, r: 1, b: .55 }); taruh('alam/campfire_stones', 35.5, 15.5, { b: .25 });

  // ===== REL =====
  for (let x = REL.x1 - 2; x <= REL.x2 + 2; x++) { if (A(x, REL.z)) { taruh('alam/bridge_stoneRound', x, REL.z, { s: [1, .5, 1.25] }); } taruh('kereta/track-single-detailed', x, REL.z, { r: PI / 2, y: A(x, REL.z) ? .04 : -.02, s: [1, .8, 1] }); jaga(x, REL.z - 1, x, REL.z + 1); }

  // ===== TUMBUHAN =====
  const RINDANG = ['alam/tree_oak', 'alam/tree_default', 'alam/tree_detailed', 'alam/tree_fat', 'alam/tree_thin', 'alam/tree_tall'], CEMARA = ['alam/tree_pineRoundA', 'alam/tree_pineRoundC', 'alam/tree_pineTallA_detailed', 'alam/tree_cone'];
  const HIAS = ['alam/grass_large', 'alam/flower_redA', 'alam/flower_yellowA', 'alam/flower_purpleA', 'alam/plant_bush', 'alam/plant_bushLarge', 'alam/mushroom_redGroup', 'alam/rock_smallA'];
  for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) {
    const i = idx(x, z), h = tinggi[i]; if (tanah[i] !== 'r' || pesan[i] || (padat[i] && !h)) continue;
    if (h) { if (acak() < .2) taruh(pilih(CEMARA), x, z, { y: h, s: antara(.9, 1.2), r: antara(0, 6) }); continue; }
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => 'pjk'.includes(tanah[idx(x + a, z + b)])) && acak() < .85) { if (acak() < .16) taruh(pilih(HIAS), x + antara(-.3, .3), z + antara(-.3, .3), { r: antara(0, 6) }); continue; }
    const utara = z < 18, lebat = utara ? .5 + .35 * derau(x * .2, z * .2) : (derau(x * .17 + 9, z * .17) - .48) * 1.7 + (x < 9 || x > 91 ? .4 : 0), q = acak();
    if (q < lebat * .75) taruh(pilih(utara ? (acak() < .75 ? CEMARA : RINDANG) : RINDANG), x + antara(-.2, .2), z + antara(-.2, .2), { s: antara(1.05, 1.5), r: antara(0, 6), b: .28 });
    else if (q > .94) taruh(pilih(['alam/rock_largeA', 'alam/stump_old', 'alam/rock_largeC', 'alam/plant_bushLarge']), x, z, { r: antara(0, 6), s: antara(.7, 1), b: .4 });
    else if (q > .72) taruh(pilih(HIAS), x + antara(-.35, .35), z + antara(-.35, .35), { r: antara(0, 6), s: antara(.9, 1.4) });
  }
  for (const [x, z, r] of P.bulat) if (r > .1) padat[idx(Math.round(x), Math.round(z))] |= 2; // 2: tersentuh rintangan bulat, dihindari saat mencari jalan
  const o = []; for (const k in petak) { const g = petak[k].jadi(); g.pusat = k.split(',').map((v) => (+v + .5) * PETAK); o.push(g); } return o;
};
// tinggi pijakan
P.y = (x, z) => { const X = Math.round(x), Z = Math.round(z); if (!dalam(X, Z)) return 0; const i = idx(X, Z), t = tanah[i]; return jembatan[i] === 'dermaga' ? .1 : jembatan[i] ? .1 : t === 'k' ? .05 : t === 'j' ? .02 : t === 'p' ? -.05 : 0; };
P.bolehDi = (x, z, r = .2) => { for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const X = Math.round(x + a), Z = Math.round(z + b); if (!dalam(X, Z) || padat[idx(X, Z)] & 1) return false; } return true; };
// rintangan bulat (pohon, lampu, warga) mendorong tokoh ke samping, supaya tidak tersangkut
P.geser = (x, z, r = .16) => { for (const [a, b, q] of P.dekat(x, z)) { const d = Math.hypot(x - a, z - b), m = q + r; if (d < m && d > 1e-4) { x = a + (x - a) / d * m; z = b + (z - b) / d * m; } } return [x, z]; };
let sel = null; P.dekat = (x, z) => { if (!sel) { sel = {}; for (const b of P.bulat) for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) (sel[(Math.round(b[0] / 2) + u) + ',' + (Math.round(b[1] / 2) + v)] ||= []).push(b); } return sel[Math.round(x / 2) + ',' + Math.round(z / 2)] || []; };
// mencari jalan (A*) di atas kepingan, untuk sentuh-lalu-jalan
P.cari = (x1, z1, x2, z2) => {
  const a = idx(Math.round(x1), Math.round(z1)); let b = idx(Math.round(x2), Math.round(z2)); if (!dalam(Math.round(x2), Math.round(z2))) return null;
  if (padat[b]) { let m = 1e9, c = -1; for (let v = -4; v < 5; v++) for (let u = -4; u < 5; u++) { const X = Math.round(x2) + u, Z = Math.round(z2) + v; if (dalam(X, Z) && !padat[idx(X, Z)] && u * u + v * v < m) { m = u * u + v * v; c = idx(X, Z); } } if (c < 0) return null; b = c; }
  const g = new Float32Array(L * T).fill(1e9), dari = new Int32Array(L * T).fill(-1), bk = [[]], h = (i) => Math.hypot(i % L - b % L, (i / L | 0) - (b / L | 0)); g[a] = 0; bk[0] = [a]; const kn = (i) => (g[i] + h(i)) | 0; const bin = {}; (bin[kn(a)] ||= []).push(a);
  for (let f = kn(a); f < 400; f++) { const q = bin[f]; if (!q) continue; while (q.length) { const i = q.pop(); if (i === b) { const o = []; for (let k = b; k !== a && k >= 0; k = dari[k]) o.push([k % L, k / L | 0]); return o.reverse(); } const x = i % L, z = i / L | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + u, Z = z + v, n = idx(X, Z); if (!dalam(X, Z) || padat[n] || (u && v && (padat[idx(X, z)] || padat[idx(x, Z)]))) continue; const c = g[i] + Math.hypot(u, v) * ('pkjb'.includes(tanah[n]) ? .8 : 1); if (c < g[n] - 1e-4) { g[n] = c; dari[n] = i; (bin[Math.max(f, kn(n))] ||= []).push(n); } } } }
  return null;
};
P.daerah = (x, z) => (P.DAERAH.find((d) => x >= d.k[0] && x <= d.k[2] && z >= d.k[1] && z <= d.k[3]) || { id: 'liar', n: 'Padang' });
}
