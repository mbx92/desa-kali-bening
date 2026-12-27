'use strict';
// Ikan dan cumi: badan, sirip, sisik, dan coraknya dihitung dari rumus supaya mirip aslinya. Dipakai BARANG di model.js.
// Kepala ke arah +x. t: letak di sepanjang badan (0 pangkal ekor, 1 moncong), s: tinggi di badan (-1 perut, 1 punggung)
{
const { PI, p, sph, derau, batang, BAHAN: B } = G, { kulit, warna, campur, lonceng, bagian, putar } = G.BENTUK;
const pangkat = (x, k) => Math.pow(Math.max(0, x), k); // tidak pernah NaN walau x sedikit di bawah nol
const X = (t) => -.33 + t * .69, Y0 = .2, halus = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// nilai di antara titik-titik kendali yang jaraknya sama, disambung melengkung
const lengkung = (q, t) => { const n = q.length - 1, x = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(x), f = x - i, a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(n, i + 2)];
  return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };

// r: atas, bawah, tebal (setengah ukuran badan), warnai(t, s, a), kulit: bahan, ulang, tumpul: makin besar makin tumpul moncongnya
function badan(r) {
  const ujung = (t) => Math.sqrt(Math.max(0, 1 - pangkat(t, r.tumpul || 12)));
  const A = (t) => lengkung(r.atas, t) * ujung(t), Z = (t) => lengkung(r.bawah, t) * ujung(t), W = (t) => lengkung(r.tebal, t) * ujung(t);
  const T = (v) => 1 - pangkat(1 - v, 1.35), di = (t, s, sisi = 1, luar = 0) => [X(t), Y0 + (s > 0 ? A(t) : Z(t)) * s, sisi * (W(t) * Math.sqrt(1 - s * s) + luar)];
  const q = [bagian(kulit(28, 36, (u, v) => { const a = u * PI * 2, t = T(v), s = Math.sin(a); return [X(t), Y0 + (s > 0 ? A(t) : Z(t)) * s, Math.cos(a) * W(t)]; }, (u, v) => r.warnai(T(v), Math.sin(u * PI * 2), u * PI * 2), r.ulang || [3, 3]), r.kulit || B.sisik)];
  const garis = (titik, tebal, c) => [1, -1].forEach((k) => q.push(p(batang(titik.map(([t, s]) => di(t, s, k, -.001)), titik.map((_, i) => tebal * (i && i < titik.length - 1 ? 1 : .4)), 4), c, 0, 0, 0, { m: B.licin })));
  // tutup insang, mulut, dan mata
  const g = r.insang || .73; garis([.72, .5, .25, 0, -.25, -.5, -.72, -.88].map((s) => [g - .02 + .07 * s * s, s]), .0032, r.garis);
  const [m, n] = r.mulut || [.93, -.3]; garis([[.994, n + .1], [(m + 1) / 2 + .01, n + .03], [m, n - .08]], .0034, r.garis);
  const [mt, ms, mr] = r.mata; [1, -1].forEach((k) => { const [x, y, z] = di(mt, ms, k); q.push(p(sph(mr, 12, 8), r.iris || '#F2E3B0', x, y, z, { s: [1, 1, .45], m: B.licin }), p(sph(mr * .6, 10, 8), '#15100F', x + mr * .05, y, z + k * mr * .25, { s: [1, 1, .5], m: B.licin })); });
  // sirip di punggung (arah 1) atau perut (arah -1), dari t0 ke t1. tinggi(u): u 0 di depan, 1 di belakang. duri: jumlah jari-jari yang menonjol
  const sirip = (arah, t0, t1, tinggi, c1, c2, { sapu = .5, duri = 0 } = {}) => { const a = warna(c1), b = warna(c2);
    q.push(bagian(kulit(duri ? duri * 2 : 14, 3, (u, v) => { const t = t1 + (t0 - t1) * u, h = tinggi(1 - u) * (duri ? .86 + .14 * Math.cos(u * duri * PI * 2) : 1); return [X(t) - sapu * v * h, Y0 + arah * ((arah > 0 ? A(t) : Z(t)) - .008 + v * h), 0]; }, (u, v) => campur(a, b, v), [Math.max(1, Math.round((t1 - t0) * -4)) || 1, 1]), B.sirip)); };
  // ekor. panjang: di tengah, cagak: tambahan panjang di kedua ujung, lebar: setengah tinggi, runcing: seberapa runcing ujungnya
  const ekor = (panjang, cagak, lebar, c1, c2, runcing = 1.6) => { const a = warna(c1), b = warna(c2), k = A(0);
    q.push(bagian(kulit(18, 5, (u, v) => { const e = u * 2 - 1, l = panjang + cagak * pangkat(Math.abs(e), runcing); return [X(0) + .02 - v * l, Y0 + e * (k + (lebar - k) * pangkat(v, .85)), 0]; }, (u, v) => campur(a, b, v), [2, 1]), B.sirip)); };
  // sirip dada: sepasang, menjuntai ke belakang dan membuka ke samping
  const dada = (t, s, panjang, lebar, c1, c2, buka = .35) => [1, -1].forEach((k) => { const a = warna(c1), b = warna(c2), [x, y, z] = di(t, s, k);
    q.push(bagian(kulit(6, 5, (u, v) => { const e = u * 2 - 1, w = lebar * Math.sin(pangkat(v, .7) * PI * .8 + .25); return [x - v * panjang * (1 - .25 * e * e), y - v * panjang * .35 + e * w, z + k * (v * panjang * buka - .004)]; }, (u, v) => campur(a, b, v), [1, 1]), B.sirip)); });
  // sirip kecil berderet di dekat ekor (kembung, tuna)
  const jumbai = (n, t0, t1, c, h = .022) => { for (let i = 0; i < n; i++) for (const k of [1, -1]) { const t = t0 + (t1 - t0) * i / (n - 1), y = k > 0 ? A(t) : Z(t); q.push(bagian(kulit(2, 1, (u, v) => [X(t) + .012 - u * .012 - v * .03, Y0 + k * (y - .004 + v * h * (1 - u * .5)), 0], () => warna(c)), B.sirip)); } };
  const kumis = (t, s, arah, pjg, c) => [1, -1].forEach((k) => { const [x, y, z] = di(t, s, k); q.push(p(batang([[x, y, z], [x + arah[0] * pjg * .5, y + arah[1] * pjg * .5 + pjg * .06, z + k * pjg * .35], [x + arah[0] * pjg, y + arah[1] * pjg, z + k * pjg * .6]], [.007, .005, .002], 4), c, 0, 0, 0, { m: B.licin })); });
  return { q, sirip, ekor, dada, jumbai, kumis, di };
}
// warna dasar ikan: punggung gelap, sisi terang, perut paling terang
const tiga = (a, b, c, x = .15, y = .75) => { const A = warna(a), S = warna(b), Z = warna(c); return (s) => (s > x ? campur(S, A, halus(x, y, s)) : campur(S, Z, halus(-.1, -.8, s))); };
const busur = (h, k = .5) => (u) => h * pangkat(Math.max(0, Math.sin(pangkat(u, k) * PI * .9 + .12)), .7);

const RESEP = {
  // wader: kecil keperakan dengan dua bintik gelap
  wader() {
    const w = tiga('#77876A', '#D5DDDD', '#F6F6F0'), gelap = warna('#2F3636');
    const o = badan({ atas: [.032, .055, .098, .125, .118, .085, .045], bawah: [.032, .055, .092, .112, .105, .078, .045], tebal: [.012, .03, .052, .064, .066, .054, .03], garis: '#8C9690', mata: [.87, .12, .03], ulang: [2, 2],
      warnai: (t, s) => campur(w(s), gelap, .85 * lonceng(Math.hypot((t - .07) * 1.2, s * .1), .045) + .8 * lonceng(Math.hypot((t - .56) * 1.2, (s - .62) * .12), .045)) });
    o.sirip(1, .6, .42, busur(.11), '#B9B98A', '#E3DDB0', { sapu: .7 }); o.sirip(-1, .3, .18, busur(.075), '#D9C98A', '#EFE3B8', { sapu: .7 }); o.sirip(-1, .54, .46, busur(.07), '#D9C98A', '#EFE3B8', { sapu: .9 });
    o.dada(.71, -.5, .1, .022, '#D9D3A8', '#F2EDD0'); o.ekor(.1, .12, .15, '#C9C08A', '#EDE2B0'); return o.q;
  },
  // mujair: tinggi pipih, belang samar, sirip punggung panjang berduri dengan tepi kemerahan
  mujair() {
    const w = tiga('#4F5F58', '#8D9F94', '#D3D3BA'), gelap = warna('#3A4844');
    const o = badan({ atas: [.05, .075, .14, .185, .19, .14, .055], bawah: [.05, .07, .125, .155, .155, .115, .055], tebal: [.014, .035, .06, .075, .078, .064, .036], garis: '#3F4D48', iris: '#E0B04A', mata: [.86, .3, .032], ulang: [3, 2],
      warnai: (t, s) => campur(w(s), gelap, .5 * pangkat(Math.max(0, Math.sin(t * 44)), 2) * halus(-.6, .1, s) * (t < .72 ? 1 : 0) + .8 * lonceng(Math.hypot(t - .735, (s - .12) * .16), .03)) });
    o.sirip(1, .72, .1, (u) => .075 + .055 * Math.sin(u * PI * .85), '#5E6E66', '#B8584A', { sapu: .55, duri: 15 }); o.sirip(-1, .34, .1, (u) => .06 + .06 * u, '#6E7E74', '#A85E50', { sapu: .8, duri: 7 }); o.sirip(-1, .64, .54, busur(.11), '#6E7E74', '#4A5852', { sapu: .9 });
    o.dada(.7, -.25, .17, .034, '#9DA898', '#C9CDB4'); o.ekor(.17, .02, .15, '#6E7E74', '#B8584A'); return o.q;
  },
  // ikan mas: gemuk jingga keemasan, sisik besar, kumis pendek
  ikanmas() {
    const w = tiga('#D9481C', '#F58A2A', '#FFDFA0'), emas = warna('#FFC04A');
    const o = badan({ atas: [.052, .078, .135, .175, .168, .122, .055], bawah: [.052, .07, .115, .145, .142, .108, .055], tebal: [.016, .045, .08, .1, .102, .082, .045], garis: '#C9541F', iris: '#FFE08A', mata: [.87, .25, .028], ulang: [2, 2], mulut: [.95, -.35],
      warnai: (t, s, a) => campur(w(s), emas, .45 * derau(a * 1.5, t * 9, 0, 21) + (t > .74 ? .2 : 0)) });
    o.sirip(1, .66, .22, (u) => .125 - .06 * halus(0, .5, u), '#E8642A', '#FFA94A', { sapu: .6, duri: 12 }); o.sirip(-1, .26, .15, busur(.09), '#F07A2A', '#FFC36A', { sapu: .7 }); o.sirip(-1, .54, .45, busur(.1), '#F07A2A', '#FFC36A', { sapu: .8 });
    o.dada(.71, -.55, .15, .036, '#F07A2A', '#FFC36A', .5); o.ekor(.14, .13, .19, '#E8642A', '#FFB45A'); o.kumis(.965, -.4, [.2, -.8], .06, '#F2A24A'); return o.q;
  },
  // lele: tanpa sisik, kepala gepeng lebar, empat pasang kumis, sirip panjang sampai ekor
  lele() {
    const w = tiga('#33343C', '#55565C', '#CFC9BE', .0, .6), bercak = warna('#23242B');
    const o = badan({ atas: [.045, .072, .088, .098, .1, .085, .045], bawah: [.045, .068, .085, .098, .098, .08, .05], tebal: [.014, .038, .062, .084, .108, .122, .1], tumpul: 7, garis: '#24252B', iris: '#B9A878', mata: [.88, .45, .014], mulut: [.95, -.15], insang: .74, kulit: B.licin, ulang: [2, 2],
      warnai: (t, s, a) => campur(w(s), bercak, 1.7 * (derau(Math.cos(a) * 2 + 5, t * 13, s * 2 + 5, 22) - .5) * halus(-.6, 0, s)) });
    o.sirip(1, .68, .03, (u) => .055 * Math.min(1, u * 9 + .3) * (1.05 - .3 * u), '#44454D', '#6E6A6A', { sapu: .5 }); o.sirip(-1, .46, .03, (u) => .05 * Math.min(1, u * 9 + .3), '#6A6668', '#8A8480', { sapu: .5 }); o.sirip(-1, .55, .49, busur(.05), '#6A6668', '#8A8480', { sapu: .8 });
    o.dada(.72, -.5, .11, .026, '#4A4B53', '#76716F', .8); o.ekor(.17, -.075, .09, '#44454D', '#6E6A6A', 2);
    o.kumis(.965, .3, [.5, .45], .2, '#3A3B43'); o.kumis(.95, 0, [-.2, -.25], .27, '#3A3B43'); o.kumis(.96, -.45, [.45, -.4], .16, '#6A6668'); o.kumis(.94, -.6, [.1, -.6], .15, '#6A6668'); return o.q;
  },
  // gabus: bulat panjang, kepala seperti ular, corak gelap bersudut di sisi, perut krem
  gabus() {
    const w = tiga('#3F3A2A', '#7A7048', '#F0E6CC', .0, .6), gelap = warna('#262218');
    const o = badan({ atas: [.055, .078, .09, .096, .096, .084, .04], bawah: [.055, .072, .084, .092, .092, .08, .045], tebal: [.018, .052, .072, .084, .09, .088, .06], tumpul: 9, garis: '#2A2519', iris: '#D98A3A', mata: [.9, .42, .02], mulut: [.88, -.12], insang: .72, ulang: [3, 4],
      warnai: (t, s, a) => campur(w(s), gelap, .85 * halus(.15, .75, Math.sin(t * 52 - Math.abs(s + .1) * 3.4) * .7 + derau(s * 3 + 4, t * 9, 0, 23) * .5) * halus(-.75, -.3, s) * (t < .74 ? 1 : .35)) });
    o.sirip(1, .66, .05, (u) => .06 * Math.min(1, u * 8 + .4), '#4A4430', '#7A7252', { sapu: .5 }); o.sirip(-1, .44, .05, (u) => .045 * Math.min(1, u * 8 + .4), '#6A6244', '#A39A74', { sapu: .5 }); o.sirip(-1, .6, .54, busur(.05), '#8A8260', '#C9BE98', { sapu: .8 });
    o.dada(.7, -.3, .13, .036, '#7A7252', '#B0A67E', .5); o.ekor(.2, -.09, .1, '#4A4430', '#7A7252', 2); return o.q;
  },
  // ikan pelangi: badan pipih, depan biru baja, belakang jingga menyala
  pelangi() {
    const biru = warna('#3568B8'), tua = warna('#2A4A86'), jingga = warna('#FF8420'), muda = warna('#FFC24A'), perak = warna('#A9D3E6');
    const o = badan({ atas: [.045, .08, .145, .18, .165, .1, .04], bawah: [.045, .09, .15, .17, .145, .09, .042], tebal: [.013, .032, .052, .064, .066, .052, .028], garis: '#2A4A86', iris: '#F2E9C8', mata: [.88, .1, .034], ulang: [3, 2],
      warnai: (t, s) => { const k = halus(.36, .6, t + .05 * Math.sin(t * 70)); return campur(campur(campur(jingga, muda, .5 * lonceng(s + .2, .5)), campur(biru, tua, halus(.2, .9, s)), k), perak, .5 * k * lonceng(s, .16) + (t > .74 ? .3 * halus(.1, -.7, s) : 0)); } });
    o.sirip(1, .62, .53, busur(.085), '#5E86C0', '#F2E9C8', { sapu: .8 }); o.sirip(1, .5, .12, (u) => .085 + .02 * u, '#FF8420', '#FFE08A', { sapu: .7, duri: 11 }); o.sirip(-1, .52, .1, (u) => .08 + .02 * u, '#FF8420', '#FFE08A', { sapu: .7, duri: 13 });
    o.sirip(-1, .63, .57, busur(.07), '#8FB4D8', '#F2E9C8', { sapu: .9 }); o.dada(.7, -.1, .1, .022, '#B9D3E6', '#EAF3F7'); o.ekor(.12, .1, .14, '#FF8420', '#FFC24A'); return o.q;
  },
  // kembung: ramping keperakan, punggung biru kehijauan bergaris, ekor bercagak
  kembung() {
    const w = tiga('#1F7886', '#CBD8DC', '#FBFBF6', .1, .45), gelap = warna('#123E52'), emas = warna('#E3C65A');
    const o = badan({ atas: [.018, .048, .088, .112, .108, .082, .035], bawah: [.018, .05, .092, .118, .112, .082, .036], tebal: [.012, .03, .054, .07, .072, .058, .03], garis: '#7C97A0', iris: '#E8E4C8', mata: [.88, .1, .032], kulit: B.licin, ulang: [3, 3],
      warnai: (t, s) => campur(campur(w(s), emas, .55 * lonceng(s - .2, .1) * (t < .74 ? 1 : 0)), gelap, .85 * halus(.4, .9, Math.sin(s * 15 + Math.sin(t * 34) * .8)) * halus(.32, .45, s) * (t < .78 ? 1 : 0)) });
    o.sirip(1, .66, .5, (u) => .1 * pangkat(1 - u, .7) + .012, '#8FA9A8', '#C9D3CF', { sapu: .5, duri: 8 }); o.sirip(1, .36, .25, (u) => .055 * (1 - u * .7), '#9AA88A', '#D9D3A0', { sapu: .5 }); o.sirip(-1, .36, .25, (u) => .05 * (1 - u * .7), '#C9CFC0', '#EDE9CF', { sapu: .5 });
    o.jumbai(5, .22, .05, '#C9BE6A', .02); o.dada(.7, 0, .1, .02, '#B9C9C9', '#E3EAE6'); o.ekor(.06, .2, .16, '#B9B04A', '#E3D67A', 1.2); return o.q;
  },
  // kakap merah: dahi curam, merah dengan perut merah muda, sirip punggung berduri
  kakap() {
    const w = tiga('#B8261C', '#E2503A', '#FBC9B4'), muda = warna('#F48A6A');
    const o = badan({ atas: [.048, .075, .13, .17, .185, .145, .05], bawah: [.048, .065, .105, .13, .135, .11, .062], tebal: [.015, .038, .066, .084, .088, .074, .042], garis: '#A82A1E', iris: '#F2C04A', mata: [.86, .35, .032], mulut: [.9, -.35], ulang: [3, 3],
      warnai: (t, s, a) => campur(w(s), muda, .3 * halus(.2, .9, Math.sin(s * 16 + t * 5)) * halus(-.7, 0, s) + .2 * derau(a, t * 6, 0, 24)) });
    o.sirip(1, .7, .14, (u) => .06 + .055 * Math.sin(Math.min(1, u * 1.5) * PI * .8), '#D9402E', '#F28A6A', { sapu: .55, duri: 14 }); o.sirip(-1, .32, .16, busur(.1, .7), '#E2503A', '#F9A88A', { sapu: .7, duri: 5 }); o.sirip(-1, .64, .55, busur(.11), '#E2503A', '#F9A88A', { sapu: .9 });
    o.dada(.71, -.3, .19, .03, '#F07A5E', '#FBC0A4'); o.ekor(.15, .06, .17, '#CF3A2A', '#EE7A5E', 1.5); return o.q;
  },
  // tuna: seperti torpedo, punggung biru tua, sirip kecil kuning, ekor sabit
  tuna() {
    const w = tiga('#14264E', '#8FA6BC', '#EEF2F4', .1, .4), kilat = warna('#3E78B8');
    const o = badan({ atas: [.012, .045, .105, .145, .145, .105, .035], bawah: [.012, .045, .1, .138, .138, .1, .04], tebal: [.022, .036, .078, .108, .112, .086, .035], garis: '#6E8496', iris: '#D9DEE0', mata: [.89, .12, .024], kulit: B.licin, ulang: [3, 3],
      warnai: (t, s) => campur(w(s), kilat, .6 * lonceng(s - .3, .13)) });
    o.sirip(1, .64, .46, (u) => .095 * pangkat(1 - u, .8) + .014, '#2A3F66', '#5A7496', { sapu: .6, duri: 9 }); o.sirip(1, .43, .35, (u) => .15 * (1 - u * .85), '#C99A2A', '#FFD23E', { sapu: 1 }); o.sirip(-1, .4, .32, (u) => .14 * (1 - u * .85), '#C99A2A', '#FFD23E', { sapu: 1 });
    o.jumbai(7, .31, .06, '#FFCF2E', .024); o.dada(.7, .05, .23, .02, '#22365E', '#4A6488', .25); o.ekor(.035, .19, .21, '#22365E', '#4A6488', 1.5); return o.q;
  },
  // ikan bakar: bentuk kakap yang matang kecokelatan dengan bekas panggangan
  bakar() {
    const w = tiga('#8A4A1A', '#C97A30', '#E2A85A'), arang = warna('#2E170C');
    const o = badan({ atas: [.045, .068, .115, .145, .15, .118, .05], bawah: [.045, .062, .1, .122, .125, .1, .055], tebal: [.015, .036, .062, .078, .082, .068, .04], garis: '#4A2510', iris: '#F2E6CC', mata: [.87, .3, .026], ulang: [3, 3],
      warnai: (t, s, a) => campur(w(s), arang, .85 * halus(.45, .85, Math.sin(t * 42 + s * 2.4)) * (1 - halus(.6, .95, Math.abs(s))) * (t > .12 && t < .72 ? 1 : 0) + .5 * halus(.5, .9, derau(a * 1.5, t * 8, 0, 25))) });
    o.sirip(1, .66, .16, busur(.06), '#6E3A14', '#2E170C', { duri: 10 }); o.sirip(-1, .34, .18, busur(.055), '#6E3A14', '#2E170C'); o.dada(.7, -.3, .12, .024, '#8A4A1A', '#4A2510'); o.ekor(.13, .06, .13, '#7A4218', '#2E170C'); return o.q;
  },
  // cumi: mantel berbintik ungu kemerahan, sirip segitiga di ujung, delapan lengan dan dua tentakel
  cumi() {
    const dasar = warna('#F6DCD2'), bintik = warna('#A84A5E'), ungu = warna('#D98A94');
    const totol = (a, y) => { const k = halus(.6, .74, derau(Math.cos(a) * 7 + 9, y * 46, Math.sin(a) * 7 + 9, 26)); return campur(campur(dasar, ungu, halus(.2, .62, y) * .6 + .25 * Math.cos(a - PI / 2)), bintik, k * .75); };
    const q = [bagian(putar((t) => [.004 + .118 * pangkat(Math.max(0, Math.cos(t * PI / 2)), .62), .2 + t * .46], (a, t) => totol(a, .2 + t * .46), { n: 32, m: 26, ulang: [2, 2] }), B.licin),
      bagian(putar((t) => [.075 * pangkat(Math.sin(Math.min(1, t * .75 + .25) * PI), .5) + .008, .1 + t * .14], (a, t) => totol(a, .1 + t * .14), { n: 18, m: 8 }), B.licin)];
    for (const k of [1, -1]) { // sirip di ujung mantel dan mata besar di kepala
      q.push(bagian(kulit(8, 6, (u, v) => { const y = .43 + u * .23; return [k * (.02 + v * (.02 + .1 * pangkat(Math.sin(pangkat(u, .8) * PI), .8))), y + v * .02, -.02 - v * .02]; }, (u, v) => campur(ungu, dasar, v * .8)), B.licin));
      q.push(p(sph(.036, 14, 10), '#F4F1E6', k * .062, .15, .035, { m: B.licin }), p(sph(.024, 12, 8), '#141018', k * .074, .15, .054, { m: B.licin }));
    }
    for (let i = 0; i < 10; i++) { const panjang = i == 2 || i == 7, a = i / 10 * PI * 2 + .3, x = Math.cos(a), z = Math.sin(a), l = panjang ? .34 : .17 + (i % 3) * .02, g = Math.sin(i * 2.3) * .05;
      q.push(p(batang([[x * .035, .13, z * .035], [x * .075, .06, z * .075], [x * (.075 + l * .45) - z * g, .018, z * (.075 + l * .45) + x * g], [x * (.06 + l * .85), .03, z * (.06 + l * .85)], [x * (.05 + l) + z * g, .055, z * (.05 + l) - x * g]], [.022, .02, .014, panjang ? .016 : .009, .003], 6), i % 2 ? '#EDB8B0' : '#E3A2A2', 0, 0, 0, { m: B.licin })); }
    return q;
  },
};
// k: ukuran. Bentuknya dihitung sekali lalu dipakai ulang
const jadi = {};
G.ikan = (j, k = 1) => jadi[j] || (jadi[j] = G.geser(RESEP[j](), 0, 0, 0, k));
}
