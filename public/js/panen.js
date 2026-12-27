'use strict';
// Buah dan sayur: bentuk, corak warna, dan kulitnya dihitung dari rumus supaya mirip aslinya.
// Dipakai BARANG di model.js, jadi tampil di ladang, di ransel, serta di gambar tas dan toko.
{
const { PI, V, p, BAHAN: B, acakan, derau, batang } = G;
const PI2 = PI * 2, pangkat = Math.pow, lonceng = (x, l) => Math.exp(-(x * x) / (l * l));
const warna = (c) => new THREE.Color(c), campur = (a, b, k) => a.clone().lerp(b, Math.max(0, Math.min(1, k)));
// jarak sudut a ke kelipatan terdekat dari 1/n putaran
const kePalung = (a, n) => { const k = a / PI2 * n; return (k - Math.round(k)) / n * PI2; };

// permukaan dari fungsi titik(u, v) -> [x, y, z]; warnai(u, v) -> THREE.Color; ulang: [kali tekstur berulang di u, di v]
function kulit(nu, nv, titik, warnai, ulang = [1, 1]) {
  const P = [], N = [], C = [], U = [], T = [], d = .004;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, w = Math.min(1 - d * 2, Math.max(d * 2, v)), a = V(...titik(u + d, w)).sub(V(...titik(u - d, w))), b = V(...titik(u, w + d)).sub(V(...titik(u, w - d)));
    T.push([titik(u, v), b.cross(a).normalize(), warnai(u, v), [u * ulang[0], v * ulang[1]]]);
  }
  const taruh = (k) => { const [q, n, c, t] = T[k]; P.push(...q); N.push(n.x, n.y, n.z); C.push(c.r, c.g, c.b); U.push(...t); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, m = k + nu + 1; [k, m + 1, k + 1, k, m, m + 1].forEach(taruh); }
  const g = new THREE.BufferGeometry(), isi = (n, a, u) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, u)); isi('position', P, 3); isi('normal', N, 3); isi('color', C, 3); isi('uvB', U, 2); return g;
}
// benda putar: profil(t) -> [jari-jari, tinggi] dari bawah (0) ke atas (1); lekuk(a, t): pengali jari-jari di sudut a
const putar = (profil, warnai, { lekuk = () => 1, n = 18, m = 10, ulang } = {}) => kulit(n, m, (u, t) => { const a = u * PI2, [r, y] = profil(t), k = r * lekuk(a, t); return [Math.cos(a) * k, y, Math.sin(a) * k]; }, (u, t) => warnai(u * PI2, t), ulang);
// bola gepeng dengan cekungan di pangkal (atas) dan ujung (bawah), seperti apel dan tomat
const bulat = (R, H, atas, bawah = 0, l = .32) => (t) => { const b = t * PI, r = Math.sin(b); return [R * r, H - H * Math.cos(b) - atas * lonceng(PI - b, l * 1.6) + bawah * lonceng(b, l * 1.6)]; };
// sehelai daun di sudut a. jalur(v) -> [jarak dari poros, tinggi], lebar(v), cekung: tepinya melipat ke poros (+), ombak: tepi bergelombang
function helai(a, jalur, lebar, c1, c2, { cekung = 0, ombak = 0, nu = 4, nv = 6, s = 1 } = {}) {
  const c = Math.cos(a), d = Math.sin(a), A = warna(c1), Z = warna(c2);
  return p(kulit(nu, nv, (u, v) => {
    const e = u * 2 - 1, w = e * lebar(v), [r, y] = jalur(v), o = ombak * e * e * Math.sin(v * 13 + e * 3 + s), k = r - cekung * w * w * 4 + o; return [c * k - d * w, y + o * .6, d * k + c * w];
  }, (u, v) => campur(A, Z, v * .8 + Math.abs(u - .5) * .5)), '#FFFFFF', 0, 0, 0, { m: B.urat });
}
const kelopak = (n, R, y, c, { lebar = .035, turun = .05, s = 0 } = {}) => Array.from({ length: n }, (_, i) => helai(i / n * PI2 + s, (v) => [v * R, y + .02 * Math.sin(v * PI) - turun * v * v], (v) => lebar * Math.sin(pangkat(v, .6) * PI * .94 + .1), c, '#7CC95A', { nu: 2, nv: 4 }));
const tangkai = (titik, r1, r2, c) => p(batang(titik, titik.map((_, i) => r1 + (r2 - r1) * i / (titik.length - 1)), 5), c, 0, 0, 0, { m: B.kayu });
const daunBuah = (y, a = .6) => helai(a, (v) => [.02 + v * .2, y + .05 * Math.sin(v * PI * .8)], (v) => .055 * Math.sin(v * PI * .96 + .06), '#3F8A3A', '#6FBF4A', { cekung: -1, nu: 2 });
const bagian = (g, m, o = {}) => p(g, '#FFFFFF', o.x || 0, o.y || 0, o.z || 0, { m, r: o.r, s: o.s });

G.BENTUK = { kulit, warna, campur, lonceng, bagian, putar }; // dipakai juga oleh ikan.js

const RESEP = {
  lobak() {
    const putih = warna('#FFFAF4'), merah = warna('#E888AE'), hijau = warna('#B9CF8A');
    const g = putar((t) => { const r = t < .3 ? .012 + .15 * pangkat(t / .3, 2.1) : .162 + .048 * Math.sin((t - .3) / .7 * PI) - .15 * pangkat((t - .3) / .7, 5); return [r, t * .44 - .02]; },
      (a, t) => campur(campur(putih, merah, (t - .5 + derau(a * 1.2, t * 5, 0, 3) * .14) * 2.6), hijau, (t - .93) * 9), { lekuk: (a, t) => 1 + .03 * Math.sin(a * 2 + t * 6), ulang: [2, 1] });
    return [bagian(g, B.cincin), ...[0, 1, 2, 3, 4].map((i) => helai(i * PI2 / 5 + .3, (v) => [.02 + v * (.15 + (i % 2) * .05), .4 + v * .34 - v * v * .13], (v) => .012 + .055 * pangkat(v, 1.4) * Math.sin(Math.min(1, v * 1.02) * PI * .86 + .3), '#A9D07A', '#4E9A3C', { ombak: .016, s: i }))];
  },
  kentang() {
    const A = warna('#D0A469'), Z = warna('#A67C48'), mata = warna('#6E4F2C');
    const umbi = (s, R, H, o) => { const r = acakan(s), titik = Array.from({ length: 6 }, () => [r(0, PI2), r(.2, .85)]);
      const dekat = (a, t) => Math.max(...titik.map(([b, q]) => lonceng(Math.hypot(Math.atan2(Math.sin(a - b), Math.cos(a - b)) * .8, (t - q) * 3), .3)));
      return bagian(putar(bulat(R, H, 0), (a, t) => campur(campur(A, Z, derau(Math.cos(a) * 2 + 4, t * 4, Math.sin(a) * 2 + 4, s)), mata, dekat(a, t) * .75), { n: 20, m: 12, lekuk: (a, t) => .86 + .3 * derau(Math.cos(a) * 1.1 + 4, t * 2, Math.sin(a) * 1.1 + 4, s) - dekat(a, t) * .07, ulang: [2, 1] }), B.bintik, o); };
    return [umbi(4, .17, .25, { x: .16, y: .15, r: [0, .3, PI / 2] }), umbi(9, .125, .16, { x: .3, y: .115, z: .12, r: [0, -.8, PI / 2] })];
  },
  stroberi() {
    const merah = warna('#E0283C'), tua = warna('#B81830'), pucat = warna('#F7A08A');
    const profil = (t) => [.205 * pangkat(Math.sin(pangkat(t, .72) * PI * .97), .8) * (.55 + .5 * t), .02 + t * .42 - .05 * lonceng(1 - t, .16)];
    const q = [bagian(putar(profil, (a, t) => campur(campur(tua, merah, t * 1.8), pucat, (t - .82) * 4), { lekuk: (a) => 1 + .03 * Math.sin(a * 3), m: 11 }), B.licin)];
    for (let i = 0; i < 30; i++) { const t = .1 + i / 30 * .72, a = i * 2.39996, [r, y] = profil(t); q.push(p(new THREE.TetrahedronGeometry(.017), '#FFDC7A', Math.cos(a) * r, y, Math.sin(a) * r, { s: [.8, 1.3, .8], r: [0, -a, 0], m: B.licin })); }
    return [...q, ...kelopak(7, .2, .41, '#3F8A3A', { lebar: .042, turun: .07 }), tangkai([[0, .39, 0], [.01, .47, 0], [.04, .53, .01]], .014, .01, '#6FA84A')];
  },
  tomat() {
    const merah = warna('#E63A22'), tua = warna('#C42A18'), hijau = warna('#A8A03A');
    return [bagian(putar(bulat(.225, .19, .05, .012), (a, t) => campur(campur(tua, merah, t * 2), hijau, (t - .84) * 3.4 + .25 * derau(a * 2, 1, 0, 5) * (t > .8 ? 1 : 0)), { n: 25, lekuk: (a, t) => 1 - .075 * lonceng(kePalung(a, 5), .3) * t * t }), B.licin),
      ...kelopak(6, .15, .345, '#3F8A3A', { lebar: .022, turun: -.01 }), tangkai([[0, .32, 0], [.005, .4, 0], [.03, .45, .01]], .018, .014, '#5E9A3C')];
  },
  jagung() {
    const kuning = warna('#FFD23E'), muda = warna('#FFEFA0');
    return [bagian(putar((t) => [.118 * pangkat(Math.sin(Math.min(1, t * .62 + .4) * PI), .55), .06 + t * .5], (a, t) => campur(kuning, muda, (t - .8) * 3 + derau(a * 3, t * 9, 0, 7) * .3), { n: 16, m: 9, ulang: [2, 2.4] }), B.butir),
      ...[0, 1, 2, 3].map((i) => helai(i * PI / 2 + .5, (v) => [.06 + .1 * Math.sin(Math.min(1, v * 1.7) * PI / 2) + .13 * pangkat(v, 4), .01 + v * (.36 + (i % 2) * .07) - .05 * pangkat(v, 5)], (v) => .118 * pangkat(Math.sin(v * PI * .82 + .5), .8), i % 2 ? '#A9D67A' : '#8CC95A', '#5FA83F', { cekung: 1.3 })),
      ...[0, 1, 2, 3, 4].map((i) => tangkai([[0, .54, 0], [Math.cos(i * 1.3) * .03, .6, Math.sin(i * 1.3) * .03], [Math.cos(i * 1.3) * .08, .61 - (i % 2) * .03, Math.sin(i * 1.3) * .08]], .008, .004, '#C98A4A'))];
  },
  semangka() {
    const muda = warna('#7DBB55'), kuning = warna('#D9D28A');
    // sumbu putarnya direbahkan, jadi belangnya memanjang dari pangkal ke ujung
    return [bagian(putar(bulat(.255, .31, .015), (a, t) => campur(muda, kuning, (lonceng(kePalung(a - PI, 1), .5) * .8) * Math.sin(t * PI)), { n: 24, m: 12, ulang: [2, 1] }), B.belang, { x: .31, y: .25, r: [0, 0, PI / 2] }),
      tangkai([[-.29, .25, 0], [-.35, .27, .01], [-.38, .33, .03], [-.36, .37, .05]], .02, .01, '#7A8A3A')];
  },
  wortel() {
    const jingga = warna('#F5862A'), tua = warna('#D9661A'), hijau = warna('#9AA04A');
    const g = putar((t) => [.01 + .13 * pangkat(Math.sin(pangkat(t, .8) * PI * .5), .85) * (t > .93 ? Math.sqrt(Math.max(0, 1 - pangkat((t - .93) / .075, 2))) : 1), t * .5], (a, t) => campur(campur(tua, jingga, t * 1.5 + derau(1, t * 14, 0, 8) * .4 - .2), hijau, (t - .95) * 14), { n: 14, m: 14, lekuk: (a, t) => 1 + .05 * (derau(Math.cos(a) + 3, t * 11, Math.sin(a) + 3, 9) - .5), ulang: [2, 1] });
    // daun wortel: tangkai tipis dengan anak daun kecil di kiri dan kanannya
    const daun = [0, 1, 2, 3, 4].flatMap((i) => { const a = i * PI2 / 5, j = .16 + (i % 2) * .05, x = Math.cos(a), z = Math.sin(a), di = (v) => [x * v * j, .47 + v * .33 - v * v * .06, z * v * j]; return [tangkai([di(0), di(.5), di(1)], .011, .005, '#6FA84A'), ...[.4, .6, .8, 1].map((v) => { const [X, Y, Z] = di(v); return p(new THREE.OctahedronGeometry(.055 * (1.35 - v * .55)), v > .7 ? '#7CC95A' : '#5DAA45', X, Y, Z, { s: [.55, .3, 1.2], r: [0, -a, .5], m: B.daun }); })]; });
    return [bagian(g, B.cincin), ...daun];
  },
  ubi() {
    const ungu = warna('#A04A80'), tua = warna('#7A3462'), ujung = warna('#C98A9A');
    const profil = (t) => [.175 * pangkat(Math.sin(t * PI), .75) * (.75 + .45 * t) + .008, (t - .5) * .74];
    return [bagian(putar(profil, (a, t) => campur(campur(ungu, tua, derau(Math.cos(a) * 2 + 3, t * 7, Math.sin(a) * 2 + 3, 11) * 1.1 - .1), ujung, Math.abs(t - .5) * 5 - 2), { n: 16, m: 14, lekuk: (a, t) => .84 + .32 * derau(Math.cos(a) * 1.2 + 3, t * 4, Math.sin(a) * 1.2 + 3, 12), ulang: [2, 2] }), B.bintik, { y: .16, r: [0, .25, PI / 2 + .06] }),
      tangkai([[-.35, .15, 0], [-.42, .16, .02], [-.47, .13, .05]], .014, .004, '#8A4A6A')];
  },
  labu() {
    const jingga = warna('#F28A22'), tua = warna('#B9540F'), muda = warna('#FFB14A');
    return [bagian(putar(bulat(.33, .19, .055, .02), (a, t) => { const k = lonceng(kePalung(a, 9), .13); return campur(campur(jingga, muda, derau(a * 2, t * 3, 0, 13) * .5), tua, k * .75 + (t < .15 ? .3 : 0)); }, { n: 45, m: 8, lekuk: (a) => 1 - .13 * lonceng(kePalung(a, 9), .14), ulang: [3, 1] }), B.licin),
      tangkai([[0, .31, 0], [.005, .39, 0], [.03, .45, .01], [.08, .48, .02]], .05, .028, '#6E8A42')];
  },
  persik() {
    const kuning = warna('#FFC98A'), rona = warna('#E0506A');
    return [bagian(putar(bulat(.205, .2, .05), (a, t) => campur(kuning, rona, (derau(Math.cos(a) * 1.3 + 3, t * 2, Math.sin(a) * 1.3 + 3, 15) - .4) * 3.4 + .35 * lonceng(1 - t, .25)), { n: 24, lekuk: (a, t) => 1 - .17 * lonceng(kePalung(a - PI / 3, 1), .22) * Math.sin(t * PI * .9 + .3) }), B.bulu),
      tangkai([[0, .34, 0], [.005, .41, 0]], .016, .014, '#7A5230'), daunBuah(.38), daunBuah(.38, 2.9)];
  },
  apel() {
    const merah = warna('#D42A26'), kuning = warna('#F2C35A'), tua = warna('#A81A20');
    const bola = bulat(.215, .195, .075, .03, .3);
    return [bagian(putar((t) => { const [r, y] = bola(t); return [r * (.86 + .2 * Math.sin(t * PI * .62)), y]; }, (a, t) => { const garis = derau(a * 7, t * 1.2, 0, 16); return campur(campur(merah, tua, garis * .8 - .15), kuning, (garis - .62) * 1.6 + (t - .86) * 5 + (.1 - t) * 4); }, { n: 25, m: 11, lekuk: (a, t) => 1 + .035 * Math.cos(a * 5) * (1 - t) }), B.licin),
      tangkai([[0, .31, 0], [.008, .4, 0], [.03, .47, .01]], .012, .016, '#6B4A2A'), daunBuah(.42)];
  },
  kubis: () => kepala(.55),
};
// kepala kubis: bola daun rapat yang dibungkus daun luar bergelombang. k: ukuran
function kepala(k) {
  const muda = warna('#CFE88E'), hijau = warna('#86BC4E'), q = [bagian(putar(bulat(.3, .28, 0), (a, t) => campur(hijau, muda, t * 1.3 - .1 + .2 * derau(a * 2, t * 3, 0, 17)), { n: 16, m: 8, ulang: [3, 1] }), B.urat, { y: .05 })];
  const lapis = (n, R, H, buka, s, c1, c2) => { for (let i = 0; i < n; i++) q.push(helai(i * PI2 / n + s, (v) => [.05 + (R - .05) * Math.sin(Math.min(1, v * 1.35) * PI / 2) + buka * pangkat(v, 3), .02 + H * (1 - Math.cos(v * PI * .72)) / 1.64], (v) => .27 * pangkat(Math.sin(v * PI * .78 + .42), .7), c1, c2, { cekung: .55, ombak: .02, nu: 5, s: i * 2 + s })); };
  lapis(4, .3, .5, -.1, .4, '#B9DC78', '#7DB84C'); lapis(5, .35, .36, .12, 0, '#A6D06A', '#4E9A3E');
  return G.geser(q, 0, 0, 0, k);
}
// tiap model dihitung sekali lalu dipakai ulang (mk menyalin bentuknya), karena petak ladang sering digambar ulang
const jadi = {};
G.panen = (k) => jadi[k] || (jadi[k] = RESEP[k]());
}
