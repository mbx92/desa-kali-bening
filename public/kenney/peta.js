'use strict';
// Peta pulau, disusun otomatis dari sebuah benih: bentuk pulau, sungai, danau, letak wilayah, jalan, bangunan, dan isinya.
// Benih yang sama selalu memberi pulau yang sama (jadi semua pemain melihat pulau yang sama); benih lain memberi pulau lain.
// Coba benih lain dengan ?benih=12 di alamat. Satu satuan = satu kepingan Kenney. Sumbu x ke timur, z ke selatan.
const P = window.P = {};
{
const { PI } = Math, L = P.L = 120, T = P.T = 100, idx = (x, z) => z * L + x, dalam = (x, z) => x >= 0 && z >= 0 && x < L && z < T;
// Tanpa ?benih=, pulau diacak sekali lalu diingat di perangkat ini, sampai pemain menekan "Pulau baru".
P.BENIH = (() => { const b = +new URLSearchParams(location.search).get('benih'); if (b) return b >>> 0; let s = 0; try { s = +localStorage.getItem('kenney-benih'); } catch (e) { /* penyimpanan dimatikan */ } if (!s) { s = 1 + Math.floor(Math.random() * 99998); try { localStorage.setItem('kenney-benih', s); } catch (e) { /* biarkan */ } } return s >>> 0; })();
P.pulauBaru = () => { try { localStorage.setItem('kenney-benih', 1 + Math.floor(Math.random() * 99998)); } catch (e) { /* biarkan */ } const u = new URL(location.href); u.searchParams.delete('benih'); location.href = u.href; };
let benih = Math.imul(P.BENIH, 2654435761) >>> 0;
const acak = () => { benih = (benih + 0x6D2B79F5) >>> 0; let t = benih; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const antara = (a, b) => a + acak() * (b - a), bulat = (a, b) => Math.floor(antara(a, b + 1)), pilih = (a) => a[acak() * a.length | 0], peluang = (p) => acak() < p;
const kocok = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = acak() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GX = bulat(0, 400), GZ = bulat(0, 400);
const derau0 = (x, z) => { const s = Math.sin((x + GX) * 127.1 + (z + GZ) * 311.7) * 43758.5; return s - Math.floor(s); };
const derau = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (derau0(X, Z) * (1 - a) + derau0(X + 1, Z) * a) * (1 - b) + (derau0(X, Z + 1) * (1 - a) + derau0(X + 1, Z + 1) * a) * b; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), campur = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const EMPAT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// ===== LETAK WILAYAH =====
// Pulau dibagi empat penjuru. Kota pantai Mediterania selalu di selatan (perlu laut untuk dermaga); kota, desa, dan kastel diundi.
const CX = 60, CZ = 51, KIRI = 29, KANAN = 91, ATAS = 30, BAWAH = 71;
const medKiri = peluang(.5), LETAK = { med: [medKiri ? KIRI : KANAN, 75] };
kocok(['kota', 'desa', 'kastel']).forEach((n, i) => { const s = [[KIRI, ATAS], [KANAN, ATAS], [medKiri ? KANAN : KIRI, BAWAH]][i]; LETAK[n] = [s[0] + bulat(-2, 2), s[1] + bulat(-1, 1)]; });
const [KX, KZ] = LETAK.kota, [DX, DZ] = LETAK.desa, [MX, MZ] = LETAK.med, [SX, SZ] = LETAK.kastel;
const KOTA = { l: 30, d: 22, x: KX - 15, z: KZ - 11 }, DESA_R = 14, MED = { rx: 14, rz: 7.5 }, TELUK = [MX + bulat(-3, 3), MZ + 15, 10, 5.5];
const diKota = (x, z, m = 0) => x >= KOTA.x - m && x < KOTA.x + KOTA.l + m && z >= KOTA.z - m && z < KOTA.z + KOTA.d + m;
const diMed = (x, z, m = 0) => ((x - MX) / (MED.rx + m)) ** 2 + ((z - MZ) / (MED.rz + m)) ** 2 < 1 + (derau(x * .3, z * .3) - .5) * .22;
const diKastel = (x, z, mx, mz) => Math.abs(x - SX) <= mx && Math.abs(z - SZ) <= mz;
const diDesa = (x, z, r) => Math.hypot(x - DX, z - DZ) < r;
// sungai: dari air terjun di utara, berkelok ke laut di selatan
const F1 = antara(0, 6.28), F2 = antara(0, 6.28), lajur = (z) => CX + 7 * Math.sin(z * .085 + F1) + 3 * Math.sin(z * .21 + F2);
const HULU = Math.round(lajur(12)), SUNGAI = [[HULU, 9], [HULU, 12]]; for (let z = 15; z < T + 4; z += 3) SUNGAI.push([lajur(z), z]);
const sisiDanau = peluang(.5) ? -1 : 1, DANAU = [lajur(50) + sisiDanau * 13, 50 + bulat(-1, 1), 6.5, 4.3], ANAK = [[DANAU[0], DANAU[1]], [DANAU[0] - sisiDanau * 7, DANAU[1] + 1], [lajur(DANAU[1] + 3), DANAU[1] + 3]];
const REL = P.REL = { z: 14, x1: KIRI - 3, x2: KANAN + 3 };

// ===== TANAH =====
// a air, r rumput, p jalan tanah, s pasir, b batu susun (Mediterania dan kastel), k trotoar, j aspal
const tanah = P.tanah = new Array(L * T).fill('a'), tinggi = P.tinggi = new Uint8Array(L * T), padat = P.padat = new Uint8Array(L * T), jembatan = P.jembatan = {};
const larang = new Uint8Array(L * T); // jalan antarwilayah tidak boleh lewat sini
const jarakGaris = (x, z, g) => { let m = 1e9; for (let i = 1; i < g.length; i++) { const [a, b] = g[i - 1], [c, d] = g[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - t * (c - a), z - b - t * (d - b))); } return m; };
const A = (x, z, t = 'a') => !dalam(x, z) || tanah[idx(x, z)] === t;
// bentuk pulau: lonjong yang tepinya dikelokkan derau, lalu ditambah supaya tiap wilayah pasti berdiri di darat
for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) {
  const u = Math.abs(x - CX) / 57, v = Math.abs(z - CZ) / 47, n = (derau(x * .07, z * .07) - .5) * .26 + (derau(x * .19, z * .19) - .5) * .1, d = (u ** 2.6 + v ** 2.6) ** (1 / 2.6) + n;
  const perlu = diKota(x, z, 4) || diMed(x, z, 4) || diKastel(x, z, 13, 12) || diDesa(x, z, DESA_R + 3) || (Math.abs(x - HULU) < 24 && z > 1 && z < 13) || (z >= 11 && z <= 17 && x > REL.x1 - 5 && x < REL.x2 + 5) || (x > 40 && x < 80 && z > 6 && z < 88);
  if (d < 1 || perlu) tanah[idx(x, z)] = 'r';
}
for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) if (((x - TELUK[0]) / TELUK[2]) ** 2 + ((z - TELUK[1]) / TELUK[3]) ** 2 < 1) tanah[idx(x, z)] = 'a';
// pantai: darat yang dekat laut menjadi pasir
{ const dekat = new Uint8Array(L * T); for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) if (tanah[idx(x, z)] === 'r') { let k = 0; const j = 2 + (derau(x * .2, z * .2) > .5 ? 1 : 0) + (z > MZ ? 1 : 0); for (let b = -j; b <= j && !k; b++) for (let a = -j; a <= j; a++) if (a * a + b * b <= j * j + 1 && A(x + a, z + b)) { k = 1; break; } dekat[idx(x, z)] = k; } for (let i = 0; i < L * T; i++) if (dekat[i]) tanah[i] = 's'; }
// sungai, anak sungai, dan danau
const airTawar = (x, z) => z >= 9 && (jarakGaris(x, z, SUNGAI) < 1.35 + Math.max(0, z - 60) * .04 || jarakGaris(x, z, ANAK) < .8 || ((x - DANAU[0]) / DANAU[2]) ** 2 + ((z - DANAU[1]) / DANAU[3]) ** 2 < 1 + (derau(x * .4, z * .4) - .5) * .3);
for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) if (airTawar(x, z)) tanah[idx(x, z)] = 'a';
// kastel: parit keliling, tanggul rumput, lalu pelataran batu di dalam tembok
for (let z = SZ - 9; z <= SZ + 9; z++) for (let x = SX - 10; x <= SX + 10; x++) { const a = Math.abs(x - SX), b = Math.abs(z - SZ); tanah[idx(x, z)] = a <= 9 && b <= 8 && (a > 7 || b > 6) ? 'a' : a <= 5 && b <= 4 ? 'b' : 'r'; larang[idx(x, z)] = 1; }
for (const z of [SZ + 7, SZ + 8]) jembatan[idx(SX, z)] = 'z'; tanah[idx(SX, SZ + 6)] = tanah[idx(SX, SZ + 9)] = 'p';
// kota: trotoar, lalu jalan aspal yang jaraknya diundi
for (let z = KOTA.z; z < KOTA.z + KOTA.d; z++) for (let x = KOTA.x; x < KOTA.x + KOTA.l; x++) { tanah[idx(x, z)] = 'k'; larang[idx(x, z)] = 1; }
const potong = (n, a, b) => { const o = [0]; for (;;) { const s = o[o.length - 1] + 2 + bulat(a, b); if (s > n - 2 - 2 - a) break; o.push(s); } o.push(n - 2); return o; };
const JX = potong(KOTA.l, 5, 8), JZ = potong(KOTA.d, 6, 8);
for (const c of JX) for (let z = KOTA.z; z < KOTA.z + KOTA.d; z++) for (const a of [0, 1]) tanah[idx(KOTA.x + c + a, z)] = 'j';
for (const c of JZ) for (let x = KOTA.x; x < KOTA.x + KOTA.l; x++) for (const a of [0, 1]) tanah[idx(x, KOTA.z + c + a)] = 'j';
// satu ruas jalan dalam dihapus supaya ada blok besar (untuk taman kota)
const HAPUS = JX.length > 2 ? [bulat(1, JX.length - 2), bulat(0, JZ.length - 2)] : null;
if (HAPUS) for (let z = KOTA.z + JZ[HAPUS[1]] + 2; z < KOTA.z + JZ[HAPUS[1] + 1]; z++) for (const a of [0, 1]) tanah[idx(KOTA.x + JX[HAPUS[0]] + a, z)] = 'k';
// Mediterania: pelataran batu berbentuk lonjong
for (let z = MZ - 10; z <= MZ + 10; z++) for (let x = MX - 17; x <= MX + 17; x++) if (dalam(x, z) && diMed(x, z) && tanah[idx(x, z)] !== 'a') { tanah[idx(x, z)] = 'b'; larang[idx(x, z)] = 1; }
for (let z = DZ - 12; z <= DZ + 12; z++) for (let x = DX - 12; x <= DX + 12; x++) if (diDesa(x, z, 12)) larang[idx(x, z)] = 1;
// gunung di utara, air terjun di hulu sungai
for (let z = 2; z < 10; z++) for (let x = HULU - 22; x < HULU + 23; x++) { if (!dalam(x, z) || A(x, z)) continue; const h = 3.6 - Math.hypot((x - HULU) / 7.5, (z - 4.5) / 2.4) * 1.15 + (derau(x * .5, z * .5) - .5) * 1.3; tinggi[idx(x, z)] = Math.max(0, Math.min(3, Math.round(h))); }
for (let x = HULU - 1; x <= HULU + 1; x++) { for (let z = 3; z <= 7; z++) { tanah[idx(x, z)] = 'r'; tinggi[idx(x, z)] = z < 7 ? 3 : 2; } tanah[idx(x, 8)] = 'a'; tinggi[idx(x, 8)] = 0; } // baris 8: tempat air terjun
for (const x of [HULU - 2, HULU + 2]) for (let z = 7; z <= 9; z++) { tanah[idx(x, z)] = 'r'; tinggi[idx(x, z)] = 2; }
// air yang terjepit dirapikan supaya selalu ada kepingan sungai yang pas
for (let u = 0; u < 3; u++) for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) { const n = A(x - 1, z) + A(x + 1, z) + A(x, z - 1) + A(x, z + 1); if (tanah[idx(x, z)] !== 'a') { if (n >= 3 && !tinggi[idx(x, z)] && !larang[idx(x, z)]) tanah[idx(x, z)] = 'a'; } else if (n < 1) tanah[idx(x, z)] = 'r'; }

// ===== JEMBATAN DAN JALAN =====
// jembatan sungai: dicari baris tempat sungai mengalir paling lurus, lalu jembatan melintang di sana
const seberang = (zIngin) => { let zb = zIngin, m = 9; for (let z = zIngin - 5; z <= zIngin + 5; z++) { const k = Math.abs(lajur(z + 2) - lajur(z - 2)); if (k < m) { m = k; zb = z; } } let x1 = Math.round(lajur(zb)), x2 = x1; while (A(x1 - 1, zb)) x1--; while (A(x2 + 1, zb)) x2++; for (let x = x1; x <= x2; x++) jembatan[idx(x, zb)] = 'x'; return { z: zb, x1: x1 - 1, x2: x2 + 1 }; };
const JB = [seberang(ATAS + bulat(-2, 4)), seberang(BAWAH + bulat(-8, -2))];
for (let x = REL.x1 - 2; x <= REL.x2 + 2; x++) for (let z = REL.z - 1; z <= REL.z; z++) larang[idx(x, z)] = 1;
// jalan tanah mencari jalurnya sendiri: lebih suka tanah datar, menghindari air, dan berkelok mengikuti derau
function rintis(ax, az, bx, bz, bebas) {
  const g = new Float32Array(L * T).fill(1e9), dari = new Int32Array(L * T).fill(-1), tumpuk = [[0, idx(ax, az)]], b = idx(bx, bz); g[idx(ax, az)] = 0;
  while (tumpuk.length) {
    let mi = 0; for (let i = 1; i < tumpuk.length; i++) if (tumpuk[i][0] < tumpuk[mi][0]) mi = i; const [f, i] = tumpuk.splice(mi, 1)[0]; if (i === b) break; const x = i % L, z = i / L | 0; if (f > g[i] + Math.hypot(x - bx, z - bz) + 1e-3) continue;
    for (const [u, v] of EMPAT) { const X = x + u, Z = z + v, n = idx(X, Z); if (!dalam(X, Z) || tinggi[n]) continue; const t = tanah[n], jb = jembatan[n], jd = jembatan[i];
      if (t === 'a' && !jb) continue; if ((jb === 'x' || jd === 'x') && v) continue; if ((jb === 'z' || jd === 'z') && u) continue; if (larang[n] && n !== b && !(bebas && bebas(X, Z))) continue;
      const c = g[i] + (t === 'p' || jb ? .35 : t === 's' ? 2.6 : 1 + 2.6 * derau(X * .21, Z * .21)); if (c < g[n]) { g[n] = c; dari[n] = i; tumpuk.push([c + Math.hypot(X - bx, Z - bz), n]); } }
  }
  if (dari[b] < 0) return false; for (let k = b; k >= 0; k = dari[k]) if (tanah[k] === 'r' || tanah[k] === 's') tanah[k] = 'p'; return true;
}
const GERBANG = {
  kota: { U: [KX, KOTA.z - 1], S: [KX, KOTA.z + KOTA.d], B: [KOTA.x - 1, KZ], T: [KOTA.x + KOTA.l, KZ] },
  desa: { U: [DX, DZ - 13], S: [DX, DZ + 13], B: [DX - 13, DZ], T: [DX + 13, DZ] },
  med: { U: [MX, MZ - 10], S: [MX, MZ - 10], B: [MX - 17, MZ], T: [MX + 17, MZ] },
  kastel: { U: [SX, SZ + 10], S: [SX, SZ + 10], B: [SX, SZ + 10], T: [SX, SZ + 10] },
};
for (const n in GERBANG) for (const k in GERBANG[n]) { const [x, z] = GERBANG[n][k]; if (tanah[idx(x, z)] === 'a') tanah[idx(x, z)] = 'r'; larang[idx(x, z)] = 0; }
const diPenjuru = (x, z) => Object.keys(LETAK).reduce((m, n) => (Math.hypot(LETAK[n][0] - x, LETAK[n][1] - z) < Math.hypot(LETAK[m][0] - x, LETAK[m][1] - z) ? n : m), 'med');
const BU = diPenjuru(KIRI, ATAS), TU = diPenjuru(KANAN, ATAS), BS = diPenjuru(KIRI, BAWAH + 2), TS = diPenjuru(KANAN, BAWAH + 2);
P.STASIUN = [[LETAK[BU][0], REL.z + 1, BU], [LETAK[TU][0], REL.z + 1, TU]];
// desa: alun-alun dan gang yang berkelok ke empat gerbangnya
for (let z = DZ - 3; z <= DZ + 3; z++) for (let x = DX - 3; x <= DX + 3; x++) if (Math.hypot(x - DX, z - DZ) < 2.3 + derau(x * .7, z * .7) * .9) tanah[idx(x, z)] = 'p';
const diDesaBebas = (x, z) => diDesa(x, z, 12.5);
for (const k of 'USBT') rintis(DX, DZ, ...GERBANG.desa[k], diDesaBebas);
for (let i = 0; i < 3; i++) { const a = antara(0, 6.28), b = a + antara(1.2, 2.2), r1 = antara(6, 10), r2 = antara(6, 10); rintis(Math.round(DX + Math.cos(a) * r1), Math.round(DZ + Math.sin(a) * r1), Math.round(DX + Math.cos(b) * r2), Math.round(DZ + Math.sin(b) * r2), diDesaBebas); }
// jalan antarwilayah, lewat dua jembatan sungai, dan ke dua stasiun trem
const sambung = (a, b) => (a[0] === b[0] && a[1] === b[1]) || rintis(a[0], a[1], b[0], b[1]) || console.warn('Jalan tidak tersambung', a, b);
sambung(GERBANG[BU].S, GERBANG[BS].U); sambung(GERBANG[TU].S, GERBANG[TS].U);
sambung(GERBANG[BU].T, [JB[0].x1, JB[0].z]); sambung([JB[0].x1, JB[0].z], [JB[0].x2, JB[0].z]); sambung([JB[0].x2, JB[0].z], GERBANG[TU].B);
sambung(GERBANG[BS].T, [JB[1].x1, JB[1].z]); sambung([JB[1].x1, JB[1].z], [JB[1].x2, JB[1].z]); sambung([JB[1].x2, JB[1].z], GERBANG[TS].B);
for (const [x, z, n] of P.STASIUN) { for (let a = -1; a <= 1; a++) larang[idx(x + a, z)] = 0; sambung([x, z + 1], GERBANG[n].U); }
{ const x = Math.round(DANAU[0]), z = Math.round(DANAU[1] - DANAU[3]) - 2; let t = null, m = 1e9; for (let i = 0; i < L * T; i++) if (tanah[i] === 'p') { const d = Math.hypot(i % L - x, (i / L | 0) - z); if (d < m) { m = d; t = [i % L, i / L | 0]; } } if (tanah[idx(x, z)] !== 'a' && t) sambung([x, z], t); P.DERMAGA_DANAU = [x, z + 1]; }
// pintu tambang: sebuah gua di kaki tebing, di kiri atau kanan air terjun, dengan jalan setapak ke jalan terdekat
P.TAMBANG = null;
{ const kaki = (x) => { for (let z = 11; z > 4; z--) if (tinggi[idx(x, z)]) return z; return -1; }, datar = (x, z) => dalam(x, z) && !tinggi[idx(x, z)] && tanah[idx(x, z)] === 'r';
  const darat = (x, z) => dalam(x, z) && !tinggi[idx(x, z)] && tanah[idx(x, z)] !== 'a', sisi2 = kocok([-1, 1]);
  // tiga putaran, makin longgar, supaya setiap pulau pasti punya tambang
  for (let longgar = 0; longgar < 3 && !P.TAMBANG; longgar++) for (const sisi of sisi2) { for (let k = longgar ? 3 : 4; k < (longgar ? 22 : 18) && !P.TAMBANG; k++) { const x = HULU + sisi * k; if (!dalam(x, 5)) continue; const z = kaki(x); if (z < 0) continue; const h = tinggi[idx(x, z)];
      if (longgar === 0 ? h >= 2 && datar(x, z + 1) && datar(x, z + 2) && datar(x - 1, z + 1) && datar(x + 1, z + 1) : longgar === 1 ? datar(x, z + 1) && datar(x, z + 2) : darat(x, z + 1) && darat(x, z + 2)) P.TAMBANG = [x, z]; } if (P.TAMBANG) break; }
  if (P.TAMBANG) { const [x, z] = P.TAMBANG; let t = null, m = 1e9; for (let i = 0; i < L * T; i++) if (tanah[i] === 'p') { const d = Math.hypot(i % L - x, (i / L | 0) - z); if (d < m) { m = d; t = [i % L, i / L | 0]; } } if (t) sambung([x, z + 1], t); } }
for (let i = 0; i < L * T; i++) { if (tinggi[i]) padat[i] = 1; if (tanah[i] === 'a' && !jembatan[i]) padat[i] = 1; }

// Daerah: kotak [x1, z1, x2, z2], dipakai untuk nama daerah dan denah
P.DAERAH = [
  { id: 'kastel', n: 'Kastel', k: [SX - 10, SZ - 9, SX + 10, SZ + 10], t: [SX, SZ - 10.5] }, { id: 'kota', n: 'Kota', k: [KOTA.x - 1, KOTA.z - 1, KOTA.x + KOTA.l, KOTA.z + KOTA.d], t: [KX, KOTA.z - 2] },
  { id: 'med', n: 'Kota Pantai Mediterania', k: [MX - 17, MZ - 10, MX + 17, MZ + 22], t: [MX, MZ - 11] }, { id: 'desa', n: 'Desa', k: [DX - 14, DZ - 14, DX + 14, DZ + 14], t: [DX, DZ - 14.5] },
  { id: 'gunung', n: 'Hutan dan Air Terjun', k: [HULU - 24, 1, HULU + 24, 13], t: [HULU, 1.5] }, { id: 'danau', n: 'Danau', k: [DANAU[0] - 9, DANAU[1] - 7, DANAU[0] + 9, DANAU[1] + 7], t: [DANAU[0], DANAU[1]] },
];
P.MULAI = [DX + .3, DZ + 2];
P.TERJUN = [HULU, 8];
P.TITIK = { ...(P.TAMBANG ? { tambang: [P.TAMBANG[0], P.TAMBANG[1] + 2.4] } : {}), desa: P.MULAI, kastel: [SX, SZ + 10.4], pelataran: [SX, SZ + 2.5], kota: [KX, KOTA.z + KOTA.d + .4], med: [MX + 2, MZ + 3], danau: [P.DERMAGA_DANAU[0], P.DERMAGA_DANAU[1] - 1], air: [HULU + 2, 12.5] };

// ===== WARNA TANAH =====
const RUMPUT = hex('#8CCB5E'), RUMPUT2 = hex('#7EBE52'), PASIR = hex('#F3E0A8'), BATU = hex('#E6DCC8'), BATU2 = hex('#D9CEB8'), PLASA = hex('#CFC9BE'), DALAM = hex('#3FA9D6');
const warnaTanah = (x, z) => { const t = tanah[idx(x, z)]; let u = t; if (t === 'a' || t === 'p') { u = 'r'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (dalam(x + a, z + b)) { const n = tanah[idx(x + a, z + b)]; if (n === 's' || n === 'b' || n === 'k' || n === 'j') { u = n; break; } if (n === 'r') break; } }
  return u === 's' ? PASIR : u === 'b' ? ((x + z) % 2 ? BATU : BATU2) : u === 'k' || u === 'j' ? PLASA : campur(RUMPUT, RUMPUT2, Math.round(derau(x * .13, z * .13) * 5) / 5); };
P.warnaTanah = warnaTanah;
// bahan game lama untuk permukaan tiap kepingan: rumput, pasir (tanah), atau batu susun
const BH = G.BAHAN, bahanTanah = (x, z) => { const w = warnaTanah(x, z); return w === PASIR ? BH.tanah : w === BATU || w === BATU2 || w === PLASA ? BH.susun : BH.rumput; };
// jarak ke darat, untuk air yang makin dalam
const jauh = new Float32Array(L * T).fill(99); for (let i = 0; i < L * T; i++) if (tanah[i] !== 'a') jauh[i] = 0;
for (let u = 0; u < 9; u++) for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) for (const [a, b] of EMPAT) if (dalam(x + a, z + b)) jauh[idx(x, z)] = Math.min(jauh[idx(x, z)], jauh[idx(x + a, z + b)] + 1);
P.LAUT = DALAM;
// jarak tiap kepingan air ke darat (0 darat .. 1 jauh), dibaca bahan air jernih di gaya.js
// Sungai, danau, dan parit sempit: tanpa tambahan ini airnya tampak sedangkal tepi pantai. Laut dikenali dengan merambat dari sudut peta lewat air yang lebar.
const tawar = new Uint8Array(L * T).fill(1); { const q = [0]; tawar[0] = 0; while (q.length) { const i = q.pop(), x = i % L, z = i / L | 0; for (const [a, b] of EMPAT) { const n = idx(x + a, z + b); if (dalam(x + a, z + b) && tawar[n] && jauh[n] >= 3) { tawar[n] = 0; q.push(n); } } }
  for (let u = 0; u < 3; u++) { const t = tawar.slice(); for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) if (t[idx(x, z)] && EMPAT.some(([a, b]) => dalam(x + a, z + b) && !t[idx(x + a, z + b)])) tawar[idx(x, z)] = 0; } }
P.petaAir = () => Uint8Array.from(jauh, (v, i) => Math.min(255, (v + (v && tawar[i] ? 1.3 : 0)) / 4 * 255));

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
  if (pk === 'kastel') { if (/^tree/.test(nm)) return w === 'hijau' ? BH.daun : BH.kulitkayu; if (/^rocks/.test(nm)) return BH.batu; if (/flag|siege|gate|door|bridge/.test(nm)) return w === 'coklat' ? BH.kayu : 0; return w === 'biru' ? BH.genting : BH.susun; }
  if (pk === 'taman' || pk === 'alat' || pk === 'perabot' || pk === 'kapal') return w === 'coklat' ? BH.kayu : 0;
  return 0;
};
P.rupa = rupa;
// kayu Pirate Kit terlalu jingga: digelapkan ke warna kayu game lama
const kayuLaut = (c) => (rupa(c) === 'coklat' ? [c[0] * .74, c[1] * .68, c[2] * .62] : null);
// batu Castle Kit aslinya jingga: dijadikan batu pasir pucat. Kayu Furniture Kit digelapkan.
const batuKastel = (c) => { const v = (c[0] + c[1] + c[2]) / 3; return c[0] > c[2] + 30 ? [Math.min(255, v * 1.07), v * 1.02, v * .92] : null; }, kayuPerabot = (c) => (rupa(c) === 'coklat' ? [c[0] * .84, c[1] * .78, c[2] * .7] : null);
const taruh = (n, x, z, o = {}) => { if (n.startsWith('laut/') && !o.w) o = { ...o, w: kayuLaut }; if (n.startsWith('kastel/') && !o.w && !/tree|flag|siege|gate|door|bridge|rocks/.test(n)) o = { ...o, w: batuKastel }; if (n.startsWith('perabot/') && !o.w) o = { ...o, w: kayuPerabot }; if (n.startsWith('alam/')) { const w = o.w; o = { ...o, w: w ? (c, X, Y, Z) => w(c, X, Y, Z) || palet(c, n) : (c) => palet(c, n) }; } const y = (o.y || 0) + (n.startsWith('alam/') ? .05 * (Array.isArray(o.s) ? o.s[1] : o.s || 1) : 0); wadahDi(x, z).taruh(n, x, y, z, o); if (o.b) P.bulat.push([x, z, o.b]); return true; };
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
  if (o.masuk) { const s = pintu[0] === 's', px = s ? x + pintu[1] : x + l - 1, pz = s ? z + d - 1 : z + pintu[1]; P.PINTU.push({ x: px, z: pz, dx: px + (s ? 0 : 1), dz: pz + (s ? 1 : 0), ...o.masuk }); }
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
  if (o.masuk) P.PINTU.push({ x: x + (l >> 1), z: z + d - 1, dx: x + (l >> 1), dz: z + d, ...o.masuk });
}
// ===== ISI PETA =====
P.PINTU = []; P.WARGA = []; P.putar = []; P.RUTE = []; P.PERAHU = []; P.KOIN = [];
const pakai = new Uint8Array(L * T); // sudah ditempati bangunan atau benda besar
const kosong = (x1, z1, x2, z2, boleh = 'r') => { for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) { if (!dalam(x, z)) return false; const i = idx(x, z); if (pakai[i] || padat[i] || pesan[i] || !boleh.includes(tanah[i])) return false; } return true; };
const tandai = (x1, z1, x2, z2) => { for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) if (dalam(x, z)) pakai[idx(x, z)] = 1; };
const ORANG = ['female-a', 'female-b', 'female-c', 'female-d', 'female-e', 'female-f', 'male-b', 'male-c', 'male-d', 'male-e', 'male-f'];
const warga = (x, z, r = antara(-PI, PI), k = 'idle') => { P.WARGA.push([pilih(ORANG), x, z, r, k]); P.bulat.push([x, z, .22]); };
// kepingan bebas di sekitar (cx, cz), jaraknya antara r1 dan r2 (lonjong kalau pz diisi)
const tempat = (cx, cz, r1, r2, boleh = 'r', pz = 1) => { for (let i = 0; i < 40; i++) { const a = antara(0, 6.28), r = antara(r1, r2), x = Math.round(cx + Math.cos(a) * r), z = Math.round(cz + Math.sin(a) * r * pz); if (kosong(x, z, x, z, boleh)) { tandai(x, z, x, z); return [x, z]; } } return null; };
const benda = (n, t, o = {}) => { if (t) taruh(n, t[0] + (o.gx || 0), t[1] + (o.gz || 0), o); return t; };

const tanam = ['alam/crop_carrot', 'alam/crops_cornStageD', 'alam/crop_pumpkin', 'alam/crops_wheatStageB', 'alam/crop_turnip', 'alam/crop_melon', 'alam/crops_leafsStageB', 'alam/crops_cornStageB'];
const ladang = (x1, z1, l, d, mulai) => { for (let a = 0; a < l; a++) for (let b = 0; b < d; b++) { const x = x1 + a, z = z1 + b; taruh('alam/crops_dirtSingle', x, z, { s: [2.3, 1, 2.6] }); const n = tanam[(mulai + (b >> 1)) % tanam.length]; for (const q of [-.22, .22]) taruh(n, x + q, z + antara(-.06, .06), { s: n.includes('corn') ? .8 : 1, r: antara(0, 6), y: .04 }); } };
// pagar keliling, dengan satu celah di sisi selatan
const pagar = (x1, z1, x2, z2, celah) => { for (let x = x1; x <= x2; x++) { taruh('alam/fence_simple', x, z1, {}); kunci(x, z1, x, z1); if (x !== celah) { taruh('alam/fence_simple', x, z2, { r: PI }); kunci(x, z2, x, z2); } } for (let z = z1 + 1; z < z2; z++) { taruh('alam/fence_simple', x1, z, { r: PI / 2 }); taruh('alam/fence_simple', x2, z, { r: -PI / 2 }); kunci(x1, z, x1, z); kunci(x2, z, x2, z); } };

// ---------- KOTA ----------
function kota() {
  const CAT = ['#FFE3C2', '#FFC9A8', '#CFE3FF', '#FFD9E0', '#E6F2C8', '#FFF1D6', '#D8D4FF', '#F4E3B5', '#CDEBE3'], ox = KOTA.x, oz = KOTA.z, blok = [], MASUK = kocok([{ nama: 'Apartemen', ruang: 'apartemen' }, { nama: 'Kafe', ruang: 'kafe' }]);
  for (let j = 0; j < JZ.length - 1; j++) for (let i = 0; i < JX.length - 1; i++) {
    if (HAPUS && j === HAPUS[1] && i === HAPUS[0]) continue; const gab = !!HAPUS && j === HAPUS[1] && i === HAPUS[0] - 1;
    blok.push({ x1: ox + JX[i] + 2, x2: ox + JX[gab ? i + 2 : i + 1] - 1, z1: oz + JZ[j] + 2, z2: oz + JZ[j + 1] - 1, taman: gab });
  }
  if (!blok.some((b) => b.taman)) pilih(blok).taman = true;
  let urut = 0;
  for (const b of kocok(blok.slice())) {
    const lx1 = b.x1 + 1, lx2 = b.x2 - 1, lz1 = b.z1 + 1, lz2 = b.z2 - 1, D = lz2 - lz1 + 1;
    if (b.taman) {
      const cx = Math.round((b.x1 + b.x2) / 2), cz = Math.round((b.z1 + b.z2) / 2);
      for (let z = lz1; z <= lz2; z++) for (let x = lx1; x <= lx2; x++) { const jl = x === cx || z === cz; taruh('alam/ground_grass', x, z, { y: .02, t: jl ? BATU2 : RUMPUT, mt: jl ? BH.susun : BH.rumput }); }
      taruh('desa/fountain-round-detail', cx, cz, { airJadi: [96, 196, 238], y: .06, s: .8 }); kunci(cx, cz, cx, cz); P.bulat.push([cx, cz, .9]); tandai(cx - 1, cz - 1, cx + 1, cz + 1);
      for (let z = lz1; z <= lz2; z++) for (let x = lx1; x <= lx2; x++) if (x !== cx && z !== cz && !pakai[idx(x, z)] && peluang(.2)) { taruh(pilih(['alam/tree_default', 'alam/tree_oak', 'alam/tree_fat']), x, z, { s: 1.25, b: .3, y: .03 }); tandai(x, z, x, z); }
      for (const [a, c, r] of [[-1.6, -.9, 0], [1.6, -.9, 0], [-1.6, .9, PI], [1.6, .9, PI]]) taruh('kota/detail-bench', cx + a, cz + c * 1.6, { r, y: .05, s: 1.1, b: .3 });
      taruh('taman/stall-food', lx2 - .4, lz2 - .4, { r: PI, y: .05, s: .85, b: .5 }); taruh('taman/stall-drinks', lx1 + .4, lz1 + .6, { r: PI, y: .05, s: .85, b: .5 });
      taruh('taman/park-entrance', cx, b.z2 - .1, { y: .05, s: .62 }); P.bulat.push([cx - .8, b.z2 - .1, .28], [cx + .8, b.z2 - .1, .28]);
      warga(cx - 1.4, cz + 1.2); warga(cx + 2, cz - .6, PI, 'sit'); warga(lx2 - 1.5, lz2 - .5, -1.5);
      continue;
    }
    const dDepan = D >= 6 ? bulat(2, 3) : Math.min(3, D), sisa = D - dDepan, dBelakang = D >= 6 ? Math.min(3, sisa - (sisa > 3 ? 1 : 0)) : sisa;
    let sudah = false;
    for (const [depan, d, z] of [[true, dDepan, lz2 - dDepan + 1], [false, dBelakang, lz1]]) {
      if (d < 2) continue;
      for (let x = lx1; x <= lx2;) {
        const bisa = depan && !sudah && urut < MASUK.length && lx2 - x + 1 >= 3; let l = Math.min(bisa ? bulat(3, 4) : bulat(2, 4), lx2 - x + 1); if (lx2 - x + 1 - l === 1) l++; if (l < 2) { taruh('kota/tree-park-large', x, z + d - 1, { y: .05, s: .8, b: .4 }); break; }
        const jenis = peluang(.25) ? 'b' : 'a', t = depan ? bulat(2, 4) : bulat(3, 6), o = { jenis, cat: pilih(CAT), balkon: t > 2 && peluang(.45), kain: depan && peluang(.5), garasi: jenis === 'b' && depan && !bisa && peluang(.6), atap: t < 4 && peluang(.3) ? 'miring' : '' };
        if (bisa) { o.masuk = MASUK[urut++]; o.kain = true; sudah = true; }
        gedung(x, z, l, d, t, o); tandai(x, z, x + l - 1, z + d - 1); x += l + (peluang(.3) ? 1 : 0);
      }
    }
    // lampu, pohon, dan warga di trotoar
    taruh('kota/detail-light-single', b.x2 + .1, b.z1 + 1.5, { r: PI / 2, y: .05, s: 1.6, b: .12 }); taruh('kota/detail-light-single', b.x1 - .1, b.z2 - 1.5, { r: -PI / 2, y: .05, s: 1.6, b: .12 });
    for (const x of [b.x1, b.x2]) if (peluang(.6)) taruh('kota/tree-park-large', x, bulat(b.z1 + 1, b.z2 - 1), { y: .05, s: .8, b: .4 });
    if (peluang(.7)) for (let i = 0; i < 6; i++) { const x = bulat(lx1, lx2); if (P.PINTU.some((d) => d.dz === b.z2 && Math.abs(d.dx - x) < 2)) continue; warga(x + .3, b.z2 + .1, antara(-1, 1)); break; }
  }
  // lampu lalu lintas di simpang dalam
  for (let i = 1; i < JX.length - 1; i++) for (let j = 1; j < JZ.length - 1; j++) { const x = ox + JX[i], z = oz + JZ[j]; if (tanah[idx(x, z - 1)] !== 'j' || tanah[idx(x, z + 2)] !== 'j') continue; taruh('kota/detail-light-traffic', x - .75, z + 2, { r: PI, y: .05, s: 1.5, b: .12 }); taruh('kota/detail-light-traffic', x + 1.75, z - .9, { y: .05, s: 1.5, b: .12 }); }
  // rute mobil: mengelilingi blok lewat jalan yang utuh
  const kel = (a, b, c, d) => [[ox + a + .3, oz + b + .3], [ox + a + .3, oz + d + .7], [ox + c + .7, oz + d + .7], [ox + c + .7, oz + b + .3]], Xa = JX[JX.length - 1], Za = JZ[JZ.length - 1], MOBIL = kocok(['taxi', 'sedan', 'van', 'suv', 'delivery', 'firetruck']);
  const rute = [kel(0, 0, Xa, Za)]; for (let j = 0; j < JZ.length - 1; j++) rute.push(kel(0, JZ[j], Xa, JZ[j + 1])); for (let i = 1; i < JX.length - 1; i++) if (!HAPUS || HAPUS[0] !== i) rute.push(kel(0, 0, JX[i], Za));
  MOBIL.forEach((n, i) => P.RUTE.push([n, rute[i % rute.length], acak()]));
}

// ---------- STASIUN DAN REL TREM ----------
function rel() {
  for (const [x, z] of P.STASIUN) { taruh('balap/pitsOffice', x - .39, z + 1.36, { s: [2.6, 1.7, 1.2] }); kunci(x - 1, z, x + 1, z); tandai(x - 2, z - 1, x + 2, z + 1); warga(x + 1.8, z + .3, 0); }
  for (let x = REL.x1 - 2; x <= REL.x2 + 2; x++) { const air = A(x, REL.z); if (air) taruh('alam/bridge_stoneRound', x, REL.z, { s: [1, .5, 1.25] }); taruh('kereta/track-single-detailed', x, REL.z, { r: PI / 2, y: air ? .04 : -.02, s: [1, .8, 1] }); jaga(x, REL.z - 1, x, REL.z + 1); }
}

// ---------- DESA ----------
function desa() {
  const DINDING = ['#FFF0D2', '#FFE2B8', '#F6EAD8', '#FFF6E2'], ATAP = ['#E05B4B', '#E8A33D', '#57B08A', '#C8563C', '#6FA8C8'], KAYU = ['#C98A5A', '#B97A4E', '#D9A06B'];
  const corak = () => (peluang(.35) ? { bahan: 'kayu', atap: pilih(ATAP), papan: pilih(['#A9683F', '#8F5A3A']), kayu: pilih(KAYU), cerobong: peluang(.7), silang: true } : { dinding: pilih(DINDING), atap: pilih(ATAP), kayu: pilih(KAYU), cerobong: peluang(.7), silang: peluang(.4) });
  const MASUK = [{ nama: 'Rumah Warga', ruang: 'rumah' }, { nama: 'Pondok Kayu', ruang: 'pondok' }];
  taruh('desa/fountain-round-detail', DX, DZ, { airJadi: [96, 196, 238], s: .62 }); P.bulat.push([DX, DZ, .75]); kunci(DX, DZ, DX, DZ); tandai(DX - 1, DZ - 1, DX + 1, DZ + 1);
  // rumah di tepi gang, pintunya menghadap gang
  const gang = []; for (let z = DZ - 13; z <= DZ + 13; z++) for (let x = DX - 13; x <= DX + 13; x++) if (tanah[idx(x, z)] === 'p' && diDesa(x, z, 12.6) && !diDesa(x, z, 3.4)) gang.push([x, z]);
  let n = 0;
  const bangun = (px, pz, l, d, t, sisi2, masuk) => {
    for (const [sisi, x, z] of sisi2.map((k) => (k === 's' ? ['s', px - (l >> 1), pz - d] : ['t', px - l, pz - (d >> 1)]))) {
      if (!(sisi === 's' ? kosong(x - 1, z - 1, x + l, z + d - 1) : kosong(x - 1, z - 1, x + l - 1, z + d)) || !diDesa(x + l / 2, z + d / 2, 13.5) || diDesa(x + (l - 1) / 2, z + (d - 1) / 2, 5)) continue;
      rumah(x, z, l, d, t, { ...corak(), pintu: [sisi, sisi === 's' ? l >> 1 : d >> 1], masuk }); tandai(x, z, x + l - 1, z + d - 1); n++; return true;
    }
    return false;
  };
  // dua rumah yang bisa dimasuki ditaruh lebih dulu supaya pasti dapat tempat
  for (const m of MASUK) for (const [px, pz] of kocok(gang.slice())) if (bangun(px, pz, 3, 2, 1, ['s'], m)) break;
  for (const [px, pz] of kocok(gang.slice())) { if (n >= 14) break; const l = bulat(2, 3); bangun(px, pz, l, l === 3 ? 2 : bulat(2, 3), peluang(.22) ? 2 : 1, kocok(['s', 't'])); }
  // kincir angin: rumah bertingkat tiga dengan baling-baling yang berputar
  for (let i = 0; i < 300; i++) { const a = antara(0, 6.28), r = antara(6.5, 12.5), x = Math.round(DX + Math.cos(a) * r), z = Math.round(DZ + Math.sin(a) * r); if (!kosong(x - 1, z - 2, x + 2, z + 3)) continue; rumah(x, z, 2, 2, 3, { dinding: '#FFF6E2', atap: '#D9503F', kayu: '#B97A4E', bentuk: 'kubah', kaca: .3 }); tandai(x - 1, z - 1, x + 2, z + 3); P.putar.push(['desa/windmill', x + .5, 2.45, z + 1.68, .78, -PI / 2]); P.TITIK.kincir = [x + .5, z + 4.4]; break; }
  // ladang berpagar
  let ld = null;
  for (let i = 0, k = 0; i < 300 && k < 3; i++) { const a = antara(0, 6.28), r = antara(5, 13), l = bulat(4, 7), d = bulat(3, 5), x = Math.round(DX + Math.cos(a) * r - l / 2), z = Math.round(DZ + Math.sin(a) * r - d / 2); if (!kosong(x - 2, z - 2, x + l + 1, z + d + 1)) continue; ladang(x, z, l, d, bulat(0, 7)); pagar(x - 1, z - 1, x + l, z + d, x + (l >> 1)); tandai(x - 1, z - 1, x + l, z + d); jaga(x - 2, z - 2, x + l + 1, z + d + 1); ld = ld || [x + (l >> 1), z + d + 1]; k++; }
  // isi alun-alun dan tepi gang
  benda('desa/stall-red', tempat(DX, DZ, 3, 5), { r: PI / 2, b: .5 }); benda('desa/stall-green', tempat(DX, DZ, 3, 5), { r: PI / 2, b: .5 }); benda('desa/cart', tempat(DX, DZ, 3, 5.5), { r: antara(0, 3), s: .9, b: .5 });
  benda('alat/workbench-anvil', tempat(DX, DZ, 3.5, 6), { s: 1.6, b: .35 }); benda('alat/signpost', tempat(DX, DZ, 3, 4.5), { s: 1.6, b: .12, r: .4 }); benda('alam/log_stack', tempat(DX, DZ, 5, 10), { b: .35 }); benda('alat/bucket', tempat(DX, DZ, 3, 4), { s: 1.2, b: .12 });
  if (ld) { benda('mobil/tractor', tempat(ld[0], ld[1], 0, 3), { s: .5, r: antara(0, 3), b: .5 }); for (let i = 0; i < 3; i++) benda('makam/hay-bale' + (peluang(.5) ? '-bundled' : ''), tempat(ld[0], ld[1], 1, 4), { s: 1.1, r: antara(0, 3), b: .3 }); const w = tempat(ld[0], ld[1], 0, 3); if (w) warga(w[0], w[1]); }
  gang.forEach(([x, z], i) => { if (i % 6) return; for (const [a, b] of kocok(EMPAT.slice())) if (kosong(x + a, z + b, x + a, z + b)) { taruh('makam/lightpost-single', x + a * .8, z + b * .8, { b: .12, s: .95 }); tandai(x + a, z + b, x + a, z + b); break; } });
  warga(DX - 1.3, DZ + 1.4); warga(DX + 1.7, DZ - .9); warga(DX - .4, DZ - 1.9);
}

// ---------- KOTA PANTAI MEDITERANIA ----------
function med() {
  const PUTIH = '#FFFBF2', KREM = '#FFE9C9', JINGGA = '#E8794A', BIRU = '#3F8FD8', MERAH = '#C8563C', dasar = { atap: JINGGA, kayu: '#D8A777', papan: '#5FA3D6', jendela: ['window-shutters', 'window-round', 'window-glass'] };
  taruh('desa/fountain-square-detail', MX - .5, MZ - .5, { airJadi: [96, 196, 238], w: gaya({ dinding: '#FFF3DC' }) }); P.bulat.push([MX - .5, MZ - .5, 1.25]); kunci(MX - 1, MZ - 1, MX, MZ); tandai(MX - 2, MZ - 2, MX + 1, MZ + 1);
  // rumah putih mengelilingi pelataran, sisi laut dibiarkan terbuka
  let n = 0, masuk = false;
  for (let i = 0; i < 160 && n < 11; i++) {
    const a = antara(PI * .92, PI * 2.08), rr = antara(.5, .92), l = masuk ? bulat(2, 3) : 3, d = 2, t = masuk ? bulat(1, 3) : bulat(1, 2), x = Math.round(MX + Math.cos(a) * MED.rx * rr - l / 2), z = Math.round(MZ + Math.sin(a) * MED.rz * rr - d / 2);
    if (!kosong(x - 1, z - 1, x + l, z + d, 'b')) continue;
    const jenis = acak(), o = { ...dasar, dinding: pilih([PUTIH, PUTIH, KREM, '#FFDCCB']), ...(jenis < .25 ? { atap: BIRU, bentuk: 'kubah' } : jenis < .45 ? { bentuk: 'datar', teras: 1 } : jenis < .6 ? { atap: MERAH } : {}), lengkung: peluang(.3) };
    if (!masuk) { o.masuk = { nama: 'Kedai Pantai', ruang: 'kedai' }; o.lengkung = false; masuk = true; }
    rumah(x, z, l, d, t, o); tandai(x, z, x + l - 1, z + d - 1); n++;
  }
  // pasar: kios mengelilingi air mancur
  const dagang = ['makan/orange', 'makan/cabbage', 'makan/fish', 'makan/watermelon', 'makan/loaf-round', 'makan/pumpkin-basic'];
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + antara(-.3, .3), x = Math.round(MX - .5 + Math.cos(a) * 5), z = Math.round(MZ - .5 + Math.sin(a) * 3.4); if (!kosong(x, z, x, z, 'b')) continue; tandai(x, z, x, z); const tegak = peluang(.6); taruh('desa/stall-' + (i % 2 ? 'green' : 'red'), x, z, { r: tegak ? pilih([0, PI]) : -PI / 2, b: .5 }); for (let q = -1; q < 2; q++) taruh(dagang[i], x + (tegak ? 0 : q * .27), z + (tegak ? q * .27 : 0), { y: .42, s: dagang[i] === 'makan/orange' ? 1.3 : .55 }); }
  const sebar = (n, f) => { for (let i = 0; i < n; i++) { const t = tempat(MX, MZ, 3, MED.rx * .95, 'b', MED.rz / MED.rx); if (t) f(t); } };
  sebar(7, (t) => taruh('desa/tree-high-round', t[0], t[1], { s: .85, b: .28 })); sebar(6, (t) => taruh('desa/lantern', t[0], t[1], { b: .12, s: .85, w: gaya({ dinding: '#F4E7CF' }) })); sebar(7, (t) => taruh('perabot/pottedPlant', t[0], t[1], { s: 1.1, b: .16 })); sebar(3, (t) => taruh('makam/urn-round', t[0], t[1], { s: 1.2, b: .2 })); sebar(5, (t) => warga(t[0], t[1]));
  // dermaga di teluk
  const bx = TELUK[0]; let z0 = Math.round(MZ + MED.rz); while (z0 < T - 9 && !A(bx, z0)) z0++;
  const papan = (x, z, s) => { if (!A(x, z)) return; taruh('laut/structure-platform-dock-small', x, z, { s, y: -.18 }); jembatan[idx(x, z)] = 'dermaga'; padat[idx(x, z)] = 0; };
  for (let z = z0; z < z0 + 7; z++) papan(bx, z, [.62, .3, .42]); for (let x = bx - 3; x <= bx + 3; x++) if (x !== bx) papan(x, z0 + 6, [.42, .3, .62]);
  taruh('laut/barrel', bx - 2, z0 + 6.2, { s: .28, y: .2, b: .2 }); taruh('laut/crate', bx + 2.6, z0 + 6.2, { s: .35, y: .2, b: .22 }); taruh('laut/chest', bx + 1.6, z0 + 6.25, { s: .3, y: .2, b: .2 }); warga(bx + 1, z0 + 6.1, 0);
  P.PERAHU.push(['kapal/boat-sail-a', bx + 6, z0 + 5, .3, 1], ['kapal/boat-sail-b', bx - 7, z0 + 6, .3, 1.4], ['kapal/boat-fishing-small', bx + 1.4, z0 + 3.2, .32, 0], ['kapal/boat-speed-a', bx - 1.4, z0 + 2.2, .3, 0], ['laut/ship-small', bx + 3, Math.min(T - 2, z0 + 12), .16, 3], ['kapal/buoy', bx + 8, z0 + 2, .35, 0]);
  // menara jaga di ujung pantai
  for (const a of kocok([-12, 12])) { const x = bx + a, z = z0 - 2; if (!kosong(x, z, x, z, 'sr')) continue; ['base', 'mid', 'mid-windows', 'mid-windows', 'top-roof-high'].forEach((n, y) => taruh('kastel/tower-square-' + n, x, z, { y: y * 1.3, s: 1.3 })); taruh('kastel/flag', x, z, { y: 6.9, s: 1.2 }); kunci(x, z, x, z); tandai(x - 1, z - 1, x + 1, z + 1); break; }
}

// ---------- KASTEL ----------
function kastel() {
  const K = (n, x, z, o) => taruh('kastel/' + n, x, z, o), x0 = SX, z0 = SZ;
  const menara = (x, z, lapis, atap) => { let y = 0; for (const n of lapis) { K(n, x, z, { y }); y += n === 'tower-square' ? 1.31 : 1.01; } K(atap, x, z, { y }); kunci(x, z, x, z); return y; };
  jaga(x0 - 10, z0 - 9, x0 + 10, z0 + 9);
  // tembok keliling; sisi selatan lebih rendah supaya pelataran terlihat dari kamera
  for (let x = x0 - 5; x <= x0 + 5; x++) { K('wall', x, z0 - 5, { r: -PI / 2 }); kunci(x, z0 - 5, x, z0 - 5); if (Math.abs(x - x0) > 1) { K('wall', x, z0 + 5, { r: PI / 2, s: [1, .72, 1] }); kunci(x, z0 + 5, x, z0 + 5); } }
  for (let z = z0 - 4; z <= z0 + 4; z++) { K('wall', x0 - 6, z, { r: 0 }); K('wall', x0 + 6, z, { r: PI }); kunci(x0 - 6, z, x0 - 6, z); kunci(x0 + 6, z, x0 + 6, z); }
  for (const a of [-6, 6]) { const y = menara(x0 + a, z0 - 5, ['tower-square', 'tower-square-mid-windows'], 'tower-square-top-roof-high'); K('flag', x0 + a, z0 - 5, { y: y + 1.3 }); menara(x0 + a, z0 + 5, ['tower-square'], 'tower-square-top-roof'); }
  // gerbang di selatan, diapit dua menara, dengan jembatan di atas parit
  for (const a of [-1, 1]) { menara(x0 + a, z0 + 5, ['tower-square'], 'tower-square-top'); K('flag-banner-long', x0 + a, z0 + 5.53, { y: .3, s: .5, r: PI / 2 }); K('flag', x0 + a, z0 + 5, { y: 1.6 }); }
  K('tower-square-arch', x0, z0 + 5, {}); K('tower-square-top', x0, z0 + 5, { y: 1.01 });
  // aula di sisi utara pelataran: bisa dimasuki
  for (let a = -2; a <= 2; a++) for (const [b, depan] of [[-4, false], [-3, true]]) {
    const x = x0 + a, z = z0 + b, pintu = depan && a === 0, s = [1.06, 1, 1.06];
    K(pintu ? 'tower-square-mid-door' : depan ? 'tower-square-mid-windows' : 'tower-square-mid', x, z, { r: pintu ? -PI / 2 : 0, s }); K(depan && a % 2 === 0 ? 'tower-square-mid-windows' : 'tower-square-mid', x, z, { y: 1.01, s });
    K(Math.abs(a) === 2 ? (depan ? 'tower-square-top-roof-high' : 'tower-square-top-roof') : 'tower-square-top', x, z, { y: 2.02 });
  }
  K('tower-square-mid', x0, z0 - 4, { y: 2.02 }); K('tower-square-top-roof-rounded', x0, z0 - 4, { y: 3.03 }); K('flag-wide', x0, z0 - 4, { y: 3.9 });
  for (const a of [-1, 1]) K('flag-banner-long', x0 + a, z0 - 2.44, { y: .55, s: .62, r: PI / 2 });
  kunci(x0 - 2, z0 - 4, x0 + 2, z0 - 3); tandai(x0 - 3, z0 - 4, x0 + 3, z0 - 2); P.PINTU.push({ x: x0, z: z0 - 3, dx: x0, dz: z0 - 2, nama: 'Aula Kastel', ruang: 'aula' });
  // isi pelataran
  tandai(x0, z0 - 1, x0, z0 + 4);
  const di = (n, o, r1 = 1.5, r2 = 5) => { for (let i = 0; i < 30; i++) { const x = bulat(x0 - 5, x0 + 5), z = bulat(z0 - 1, z0 + 4); const i = idx(x, z); if (tanah[i] === 'b' && !pakai[i] && !padat[i]) { tandai(x - 1, z - 1, x + 1, z + 1); taruh(n, x, z, o); return [x, z]; } } };
  { const t = di('desa/fountain-round-detail', { airJadi: [96, 196, 238], s: .5 }); if (t) { P.bulat.push([t[0], t[1], .62]); kunci(t[0], t[1], t[0], t[1]); } }
  di('kastel/siege-catapult', { s: .62, r: antara(0, 6), b: .6 }); di('kastel/siege-ballista', { s: .6, r: antara(0, 6), b: .55 }); di('desa/stall-red', { r: PI / 2, b: .5 }); di('desa/cart', { s: .85, r: antara(0, 6), b: .5 });
  for (let i = 0; i < 3; i++) di('makam/hay-bale' + (i % 2 ? '' : '-bundled'), { s: 1.1, r: antara(0, 3), b: .3 }); for (let i = 0; i < 3; i++) di('laut/barrel', { s: .3, b: .22 }); for (let i = 0; i < 3; i++) di('kastel/tree-small', { s: .9, b: .25 });
  for (let i = 0; i < 2; i++) { const t = di('alat/signpost', { s: .001 }); if (t) warga(t[0], t[1]); }
  warga(x0 - .95, z0 + 6.15, 0); warga(x0 + .95, z0 + 6.15, 0); warga(x0 + 1.2, z0 - 1.7, .4);
  for (let i = 0; i < 7; i++) benda('kastel/rocks-' + (i % 2 ? 'small' : 'large'), tempat(x0, z0, 11, 14, 'r', .9), { s: antara(.6, 1), r: antara(0, 6), b: .5 });
}

// ---------- PINTU TAMBANG ----------
function tambang() {
  if (!P.TAMBANG) return; const [x, z] = P.TAMBANG;
  P.PINTU.push({ x, z, dx: x, dz: z + 1, nama: 'Tambang', ruang: 'tambang' }); jaga(x - 2, z + 1, x + 2, z + 3); tandai(x - 2, z + 1, x + 2, z + 2);
  taruh('laut/barrel', x - 1.1, z + .85, { s: .3, b: .22 }); taruh('laut/crate', x + 1.15, z + .8, { s: .34, b: .25, r: .3 }); taruh('alat/tool-pickaxe', x + 1.1, z + 1.25, { s: 1.5, r: 1 });
  taruh('makam/lantern-glass', x - .62, z + .62, { s: 1.3, b: .1 }); taruh('makam/lantern-glass', x + .62, z + .62, { s: 1.3, b: .1 }); taruh('alat/signpost', x - 1.3, z + 1.6, { s: 1.6, b: .12, r: -.4 });
}

// ---------- DANAU, PERKEMAHAN, PANTAI ----------
function alam() {
  const [x, zd] = P.DERMAGA_DANAU; let z = zd; while (z < zd + 5 && !A(x, z)) z++;
  if (A(x, z)) { taruh('laut/structure-platform-dock-small', x, z, { s: [.5, .3, .5], y: -.2 }); jembatan[idx(x, z)] = 'dermaga'; padat[idx(x, z)] = 0; taruh('laut/boat-row-small', x + 1.4, z + 1.2, { s: .42, y: -.12, r: .7 }); }
  for (let i = 0; i < 40; i++) { const a = antara(DANAU[0] - 6, DANAU[0] + 6), b = antara(DANAU[1] - 4, DANAU[1] + 4), X = Math.round(a), Z = Math.round(b); if (A(X, Z) && jauh[idx(X, Z)] === 1 && !jembatan[idx(X, Z)]) taruh('alam/lily_large', a, b, { y: -.05, s: antara(.7, 1.2), r: antara(0, 6) }); }
  const kemah = (cx, cz, r1, r2) => { const t = tempat(cx, cz, r1, r2); if (!t) return; taruh(pilih(['alam/tent_detailedOpen', 'hutan/tent']), t[0], t[1], { s: 1.3, r: antara(-1, 1), b: .55 }); benda('alam/campfire_stones', tempat(t[0], t[1], 1, 2), { b: .25 }); const w = tempat(t[0], t[1], 1, 2.5); if (w) warga(w[0], w[1], 0, 'sit'); };
  kemah(DANAU[0], DANAU[1], 7.5, 10); kemah(HULU + pilih([-9, 9]), 11.5, 0, 3);
  // pohon kelapa di pasir
  for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) { const i = idx(x, z); if (tanah[i] !== 's' || pakai[i] || pesan[i] || padat[i]) continue; if (peluang(Math.hypot(x - MX, z - MZ - 8) < 24 ? .16 : .05)) { taruh(pilih(['laut/palm-detailed-bend', 'laut/palm-detailed-straight']), x, z, { s: antara(.4, .52), r: antara(0, 6), b: .2 }); tandai(x - 1, z - 1, x + 1, z + 1); } else if (peluang(.02)) taruh('alam/rock_smallA', x, z, { r: antara(0, 6) }); }
}

// ---------- TUMBUHAN ----------
function tumbuhan() {
  const RINDANG = ['alam/tree_oak', 'alam/tree_default', 'alam/tree_detailed', 'alam/tree_fat', 'alam/tree_thin', 'alam/tree_tall'], CEMARA = ['alam/tree_pineRoundA', 'alam/tree_pineRoundC', 'alam/tree_pineTallA_detailed', 'alam/tree_cone'], KASTEL = ['kastel/tree-large', 'kastel/tree-small', 'alam/tree_pineRoundC'], SIPRES = ['desa/tree-high-round', 'alam/tree_thin', 'alam/tree_tall'];
  const HIAS = ['alam/grass_large', 'alam/flower_redA', 'alam/flower_yellowA', 'alam/flower_purpleA', 'alam/plant_bush', 'alam/plant_bushLarge', 'alam/mushroom_redGroup', 'alam/rock_smallA'];
  for (let z = 1; z < T - 1; z++) for (let x = 1; x < L - 1; x++) {
    const i = idx(x, z), h = tinggi[i]; if (tanah[i] !== 'r' || pesan[i] || pakai[i] || (padat[i] && !h)) continue;
    if (h) { if (peluang(.2)) taruh(pilih(CEMARA), x, z, { y: h, s: antara(.9, 1.2), r: antara(0, 6) }); continue; }
    if (EMPAT.some(([a, b]) => 'pjkb'.includes(tanah[idx(x + a, z + b)])) && peluang(.85)) { if (peluang(.16)) taruh(pilih(HIAS), x + antara(-.3, .3), z + antara(-.3, .3), { r: antara(0, 6) }); continue; }
    const utara = z < 19, dk = Math.hypot(x - SX, z - SZ), jenis = dk < 17 ? KASTEL : utara ? (peluang(.75) ? CEMARA : RINDANG) : Math.hypot(x - MX, z - MZ) < 22 && peluang(.6) ? SIPRES : RINDANG;
    const jarang = diDesa(x, z, 13) ? -.25 : 0, lebat = (utara ? .5 + .35 * derau(x * .2, z * .2) : (derau(x * .17 + 9, z * .17) - .46) * 1.9 + (x < 9 || x > L - 9 ? .4 : 0)) + jarang, q = acak();
    if (q < lebat * .75) taruh(pilih(jenis), x + antara(-.2, .2), z + antara(-.2, .2), { s: jenis === KASTEL ? antara(.9, 1.2) : antara(1.05, 1.5), r: antara(0, 6), b: .28 });
    else if (q > .95) taruh(pilih(['alam/rock_largeA', 'alam/stump_old', 'alam/rock_largeC', 'alam/plant_bushLarge']), x, z, { r: antara(0, 6), s: antara(.7, 1), b: .4 });
    else if (q > .72) taruh(pilih(HIAS), x + antara(-.35, .35), z + antara(-.35, .35), { r: antara(0, 6), s: antara(.9, 1.4) });
  }
}

P.gelar = () => {
  gelar();
  // tebing dan air terjun
  for (let z = 0; z < T; z++) for (let x = 0; x < L; x++) for (let h = 0; h < tinggi[idx(x, z)]; h++) { const gua = !h && P.TAMBANG && x === P.TAMBANG[0] && z === P.TAMBANG[1]; taruh(gua ? 'alam/cliff_cave_rock' : 'alam/cliff_block_rock', x, z, { y: h, t: campur(RUMPUT, RUMPUT2, derau(x * .3, z * .3)), u: .6 }); if (gua) taruh('alam/cliff_block_rock', x, z - .2, { s: [.98, .93, .55], t: [22, 19, 18], w: () => [22, 19, 18], mt: BH.batu }); } // kepingan gua hanya selembar tipis berlubang, jadi di belakangnya diberi balok gelap
  for (let x = HULU - 1; x <= HULU + 1; x++) for (let y = 0; y < 2; y++) taruh('alam/cliff_waterfall_rock', x, 8, { y, r: PI, airJadi: [150, 215, 240], alir: true });
  // jembatan
  for (const k in jembatan) { const x = k % L, z = k / L | 0; taruh('alam/bridge_wood', x, z, { r: jembatan[k] === 'z' ? PI / 2 : 0 }); }
  rel(); tambang(); kastel(); kota(); desa(); med(); alam(); tumbuhan();
  // koin di sepanjang jalan
  { const j = []; for (let i = 0; i < L * T; i++) if (tanah[i] === 'p' && !padat[i] && !pakai[i]) j.push([i % L, i / L | 0]); kocok(j); P.KOIN = j.slice(0, 30); }
  for (const [x, z, r] of P.bulat) if (r > .1) padat[idx(Math.round(x), Math.round(z))] |= 2; // 2: tersentuh rintangan bulat, dihindari saat mencari jalan
  const o = []; for (const k in petak) { const g = petak[k].jadi(); g.pusat = k.split(',').map((v) => (+v + .5) * PETAK); o.push(g); } return o;
};
// tinggi pijakan
P.y = (x, z) => { const X = Math.round(x), Z = Math.round(z); if (!dalam(X, Z)) return 0; const i = idx(X, Z), t = tanah[i]; return jembatan[i] ? .1 : t === 'k' ? .05 : t === 'j' ? .02 : t === 'p' ? -.05 : 0; };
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
