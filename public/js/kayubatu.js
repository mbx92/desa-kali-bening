'use strict';
// Kayu gelondongan, tunggul, bongkah bijih, dan kristal: bentuknya dihitung dari rumus supaya mirip aslinya.
// Dipakai BARANG di model.js, tunggul di ladang dan hutan, tumpukan kayu, serta batu tambang.
{
const { PI, p, box, geser, derau, acakan, bongkah, batang, BAHAN: B } = G, { warna, campur, bagian, putar, kulit } = G.BENTUK;
const KULIT = ['#7A5638', '#6B4A30', '#86613F'];

// kayu gelondongan rebah sepanjang sumbu x, berpusat di (0, 0, 0): kulit kasar yang sedikit benjol, kedua ujungnya berlingkar tahun
function gelondong(R, L, s) {
  const r = acakan(s), c = KULIT[s % KULIT.length], f = r(0, 30), n = Math.max(14, Math.min(22, Math.round(R * 60)));
  const jari = (a, t) => R * (.93 + .16 * derau(Math.cos(a) * 1.6 + f, t * L * 1.5, Math.sin(a) * 1.6 + 9, s)), A = warna('#FFFFFF'), Z = warna('#C9BBAA');
  const g = putar((t) => [1, (t - .5) * L], (a, t) => campur(A, Z, derau(a, t * 5, 3, s)), { lekuk: jari, n, m: Math.max(3, Math.round(L * 3)), ulang: [Math.max(2, Math.round(R * 11)), Math.max(1, Math.round(L * .9))] });
  const q = [p(g, c, 0, 0, 0, { r: [0, 0, PI / 2], m: B.kulitkayu })];
  for (const k of [1, -1]) q.push(p(penampang(R, (a) => jari(a, k > 0 ? 1 : 0) / R, n), '#E2B982', -k * L / 2, 0, 0, { r: [0, 0, k * PI / 2], m: B.ujung }));
  return q;
}
// irisan melintang kayu menghadap ke atas. lekuk(a): pengali jari-jarinya di sudut a
function penampang(R, lekuk, n = 16) {
  return kulit(n, 1, (u, v) => { const a = u * PI * 2, k = R * lekuk(a) * (1 - v); return [Math.cos(a) * k, 0, Math.sin(a) * k]; }, () => warna('#FFFFFF'), [0, 0]).setAttribute('uvB', new THREE.Float32BufferAttribute(cakramUV(n), 2));
}
// letak tekstur irisan: pusat lingkar tahun tepat di tengah tekstur
function cakramUV(n) { const U = [], t = (i, v) => { const a = i / n * PI * 2; return [.5 + Math.cos(a) * .5 * (1 - v), .5 + Math.sin(a) * .5 * (1 - v)]; }; for (let i = 0; i < n; i++) for (const [a, b] of [[i, 0], [i + 1, 1], [i + 1, 0], [i, 0], [i, 1], [i + 1, 1]]) U.push(...t(a, b)); return U; }

// tumpukan kayu untuk tas: tiga gelondong, satu di antaranya punya bekas dahan
const tumpuk = () => [...geser(gelondong(.115, .56, 3), .01, .115, -.12), ...geser(gelondong(.108, .52, 4), -.02, .11, .115), ...geser(gelondong(.1, .54, 5), .01, .3, 0), p(batang([[.08, .36, .03], [.1, .43, .06]], [.03, .022], 7), KULIT[1], 0, 0, 0, { m: B.kulitkayu })];
const tunggul = () => {
  const lekuk = (a) => 1 + .05 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5);
  return [p(putar((t) => [.4 + .14 * Math.pow(1 - t, 3), t * .5], (a, t) => campur(warna('#B9A68E'), warna('#FFFFFF'), t * 1.6), { lekuk: (a, t) => lekuk(a) + .16 * Math.pow(1 - t, 2) * Math.max(0, Math.sin(a * 5)), n: 24, m: 5, ulang: [4, 1] }), KULIT[0], 0, 0, 0, { m: B.kulitkayu }),
    p(penampang(.4, lekuk, 24), '#E2B982', 0, .5, 0, { m: B.ujung }),
    ...[.3, 1.7, 3.1, 4.6].map((a, i) => { const x = Math.cos(a), z = Math.sin(a), j = .72 + (i % 2) * .1; return p(batang([[x * .34, .2, z * .34], [x * .55, .08, z * .55], [x * j, -.03, z * j]], [.13, .09, .03], 7), KULIT[i % 2], 0, 0, 0, { m: B.kulitkayu }); })];
};
const batu = () => [p(bongkah(.2, 21, undefined, .78, 3), '#FFFFFF', -.06, .14, 0, { m: B.batu, u: 2.6 }), p(bongkah(.125, 34, ['#8A8278', '#A39A8C', '#BDB4A4'], .8, 2), '#FFFFFF', .17, .085, .1, { m: B.batu, u: 2.6 })];

// ===== BIJIH DAN KRISTAL =====
// warna gumpalan logam: [sisi bawah, sisi tegak, sisi atas]
const LOGAM = { tembaga: ['#8A4A22', '#C9763A', '#E09A5A'], perak: ['#9AA2AE', '#D3DAE3', '#F4F7FB'], emas: ['#C98A1A', '#FFC030', '#FFE07A'] };
const gumpal = (j, k, s, x, y, z) => p(bongkah(k, s, LOGAM[j], .85, 1), '#FFFFFF', x, y, z, { m: B.logam, u: 2 });
// kristal bersegi enam yang tumbuh dari (x, y, z) ke arah miring (rx, rz)
function kristal(R, H, x, y, z, rx, rz, s) {
  const r = acakan(s), P = [], C = [], bawah = warna('#2F9FC4'), atas = warna('#C9F4FF'), k = Array.from({ length: 6 }, () => r(.84, 1.08)), puncak = [R * r(-.25, .25), H, R * r(-.25, .25)], b = H * r(.6, .72);
  const t = (i, h, m) => { const a = i % 6 / 6 * PI * 2; return [Math.cos(a) * R * k[i % 6] * m, h + (h > .01 ? k[i % 6] * H * .08 : 0), Math.sin(a) * R * k[i % 6] * m]; };
  for (let i = 0; i < 6; i++) { const a = t(i, 0, .8), c = t(i + 1, 0, .8), d = t(i, b, 1), e = t(i + 1, b, 1), g = r(.8, 1.12); for (const v of [a, d, e, a, e, c, d, puncak, e]) { P.push(...v); const w = campur(bawah, atas, v[1] / H); C.push(w.r * g, w.g * g, w.b * g); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  return p(g, '#FFFFFF', x, y, z, { r: [rx, 0, rz], m: B.licin });
}
const permata = () => [p(bongkah(.19, 52, ['#6E675E', '#857D72', '#9C9488'], .55, 2), '#FFFFFF', 0, .08, 0, { m: B.batu, u: 2.6 }), kristal(.085, .44, 0, .08, 0, .05, -.05, 1), kristal(.062, .32, .1, .08, .03, .15, -.5, 2), kristal(.058, .29, -.1, .08, .03, .2, .5, 3), kristal(.05, .24, .02, .08, .12, .65, -.1, 4), kristal(.05, .26, -.03, .08, -.1, -.5, .2, 5)];
const bijih = (j) => () => (j == 'permata' ? permata() : [p(bongkah(.2, 47, ['#5E574F', '#7C746A', '#968E82'], .8, 3), '#FFFFFF', 0, .15, 0, { m: B.batu, u: 2.6 }),
  ...[[.075, -.1, .22, .1], [.06, .1, .24, .02], [.065, .04, .15, .17], [.045, -.17, .13, .08], [.05, .19, .14, .07], [.04, -.02, .3, -.02]].map(([k, x, y, z], i) => gumpal(j, k, 60 + i, x, y, z))]);
// isi yang menyembul dari batu tambang (lihat batuBesar): supaya terlihat batu itu berisi apa
G.isiBijih = (j) => (j == 'permata' ? [0, 1, 2, 3, 4].map((n) => { const a = n * 1.3 + .2; return kristal(.1, .4 + (n % 2) * .12, Math.cos(a) * .34, .42 + (n % 2) * .12, Math.sin(a) * .3 + .12, Math.sin(a) * .7, -Math.cos(a) * .7, 70 + n); })
  : Array.from({ length: 8 }, (_, n) => { const a = n * 1.25; return gumpal(j, .15 + (n % 3) * .03, 80 + n, Math.cos(a) * .47, .3 + (n % 3) * .2, Math.sin(a) * .42 + .12); }));

// tiap model dihitung sekali lalu dipakai ulang
const RESEP = { kayu: tumpuk, batu, tunggul, tembaga: bijih('tembaga'), perak: bijih('perak'), emas: bijih('emas'), permata: bijih('permata') }, jadi = {};
G.kayuBatu = (k) => jadi[k] || (jadi[k] = RESEP[k]());
G.gelondong = gelondong;
}
