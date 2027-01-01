'use strict';
// Ruang dalam bangunan yang bisa dimasuki. Lantai, dinding, dan perabotnya dari Furniture Kit Kenney; bahannya (papan, plester, batu susun) dari game lama.
// Tiap ruang dibangun saat pertama dimasuki, di tempat yang jauh dari pulau, dan punya aturan jalan sendiri (bolehDi, geser, y, cari) seperti peta.
const D = window.D = {};
{
const { PI } = Math, BH = G.BAHAN, FS = 1.3, OX = -400, OZ = 40, hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const kayu = (c) => (P.rupa(c) === 'coklat' ? [c[0] * .84, c[1] * .78, c[2] * .7] : null), kaca = (c) => c[2] > c[0] + 25 && c[2] > 150;
const simpan = {}, BINGKAI = new THREE.MeshBasicMaterial({ color: '#FFF8EA' }), LANGIT = new THREE.MeshBasicMaterial({ color: '#9BD9F0' });

// Aturan jalan di dalam ruang berukuran L x T: kotak = perabot [x1, z1, x2, z2] (hitungan ruang), bulat = orang [x, z, jari-jari] (hitungan dunia)
function aturan(L, T, kotak, bulat) {
  const bolehDi = (x, z, r = .2) => { x -= OX; z -= OZ; if (x < r || x > L - r || z < r + .08 || z > T - .04) return false; const q = r * .8; for (const k of kotak) if (x > k[0] - q && x < k[2] + q && z > k[1] - q && z < k[3] + q) return false; return true; };
  const geser = (x, z, r = .16) => { for (const [a, c, q] of bulat) { const d = Math.hypot(x - a, z - c), m = q + r; if (d < m && d > 1e-4) { x = a + (x - a) / d * m; z = c + (z - c) / d * m; } } return [x, z]; };
  // mencari jalan di antara perabot, di kisi seperempat kepingan
  const K = .25, nx = Math.ceil(L / K), nz = Math.ceil(T / K), bebas = new Uint8Array(nx * nz); let siap = false;
  const cari = (x1, z1, x2, z2) => {
    if (!siap) { siap = true; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = OX + (i + .5) * K, z = OZ + (j + .5) * K; bebas[j * nx + i] = bolehDi(x, z, .17) && !bulat.some(([a, c, q]) => Math.hypot(x - a, z - c) < q + .1) ? 1 : 0; } }
    const sel = (x, z) => { let i = Math.max(0, Math.min(nx - 1, Math.floor((x - OX) / K))), j = Math.max(0, Math.min(nz - 1, Math.floor((z - OZ) / K))); if (bebas[j * nx + i]) return j * nx + i; let m = 1e9, c = -1; for (let v = 0; v < nz; v++) for (let u = 0; u < nx; u++) if (bebas[v * nx + u]) { const d = (u - i) ** 2 + (v - j) ** 2; if (d < m) { m = d; c = v * nx + u; } } return c; };
    const a = sel(x1, z1), t = sel(x2, z2); if (a < 0 || t < 0) return null; const dari = new Int32Array(nx * nz).fill(-2); dari[a] = -1; const q = [a];
    for (let h = 0; h < q.length; h++) { const i = q[h]; if (i === t) break; const x = i % nx, z = i / nx | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + u, Z = z + v, n = Z * nx + X; if (X < 0 || Z < 0 || X >= nx || Z >= nz || !bebas[n] || dari[n] !== -2 || (u && v && (!bebas[z * nx + X] || !bebas[Z * nx + x]))) continue; dari[n] = i; q.push(n); } }
    if (dari[t] === -2) return null; const o = []; for (let k = t; k !== a; k = dari[k]) o.push([OX + (k % nx + .5) * K, OZ + ((k / nx | 0) + .5) * K]); o.reverse(); if (bolehDi(x2, z2, .17)) o.push([x2, z2]); return o;
  };
  return { bolehDi, geser, cari, segar: () => { siap = false; } }; // segar: hitung ulang peta jalan setelah daftar kotak berubah (batu pecah)
}
D.aturan = aturan; D.OX = OX; D.OZ = OZ; D.khusus = {}; // khusus: ruang yang dibangun berkas lain (tambang.js)

function bangun(jenis, nama) {
  if (D.khusus[jenis]) return D.khusus[jenis](nama);
  const W = new N.Wadah(), kotak = [], bulat = [], warga = [], kaca2 = [];
  let L = 6, T = 5, kompor = null;
  const taruh = (n, x, z, o = {}) => W.taruh(n, OX + x, o.y || 0, OZ + z, o);
  // lantai dan tiga dinding; sisi selatan terbuka supaya kamera bisa melihat ke dalam
  const ruang = (l, t, o) => {
    L = l; T = t; const wl = hex(o.lantai[1]), wd = hex(o.dinding[1]), tinggi = [1, o.tinggi || 1.3, 1];
    const lantai = { m: o.lantai[0], w: () => wl, u: o.lantai[2] || 1 }, dinding = { s: tinggi, m: (c) => (kaca(c) ? 0 : o.dinding[0]), w: (c) => (kaca(c) ? [150, 205, 235] : wd), u: o.dinding[2] || 1 };
    for (let x = 0; x < l; x++) for (let z = 0; z < t; z++) taruh('perabot/floorFull', x, z + 1, lantai);
    for (let x = 0; x < l; x++) { const j = (o.jendela || []).includes(x); taruh('perabot/' + (j ? 'wallWindow' : 'wall'), x, 0, dinding); if (j) kaca2.push([x + .5, .8 * tinggi[1]]); }
    for (let z = 0; z < t; z++) { taruh('perabot/wall', 0, z + 1, { ...dinding, r: PI / 2 }); taruh('perabot/wall', l, z, { ...dinding, r: -PI / 2 }); }
    taruh('perabot/rugDoormat', l / 2 - .43, t - .08, { y: .05, s: 2, w: () => [200, 70, 60] });
  };
  // benda ditaruh menurut titik tengah tapaknya. r: 0 menghadap selatan (ke kamera), PI/2 menghadap timur, -PI/2 barat, PI utara
  const b = (n, cx, cz, r = 0, o = {}) => {
    if (!n.includes('/')) n = 'perabot/' + n; const s = (o.s || 1) * (n.startsWith('perabot/') ? FS : 1), k = N.kotak(n), mx = (k[0] + k[3]) / 2 * s, mz = (k[2] + k[5]) / 2 * s, cr = Math.cos(r), sr = Math.sin(r);
    let hx = (k[3] - k[0]) / 2 * s, hz = (k[5] - k[2]) / 2 * s; if (Math.abs(sr) > .5) [hx, hz] = [hz, hx];
    if (o.sisi === 'u') cz = hz + .07; if (o.sisi === 'b') cx = hx + .07; if (o.sisi === 't') cx = L - hx - .07;
    taruh(n, cx - (mx * cr + mz * sr), cz - (-mx * sr + mz * cr), { r, s, y: (o.y || 0) + .05, w: o.w || (n.startsWith('perabot/') || n.startsWith('laut/') ? kayu : undefined) });
    if (!o.lewat && !o.y) kotak.push([cx - hx + .03, cz - hz + .03, cx + hx - .03, cz + hz - .03]);
    if (n === 'perabot/kitchenStove' && (jenis === 'rumah' || jenis === 'apartemen')) kompor = [OX + cx, OZ + cz, hx, hz, k[4] * s + .05]; // tempat memasak: letak, setengah tapak, tinggi permukaan
    return [cx, cz, hx, hz, k[4] * s];
  };
  const U = (n, x, o) => b(n, x, 0, 0, { ...o, sisi: 'u' }), B = (n, z, o) => b(n, 0, z, PI / 2, { ...o, sisi: 'b' }), Ti = (n, z, o) => b(n, 0, z, -PI / 2, { ...o, sisi: 't' });
  const deret = (x, daftar) => { for (const n of daftar) { const k = N.kotak('perabot/' + n), l = (k[3] - k[0]) * FS; U(n, x + l / 2); x += l + .02; } return x; };
  const atas = (n, t, o = {}) => b(n, t[0] + (o.gx || 0), t[1] + (o.gz || 0), o.r || 0, { ...o, y: t[4] + (o.y || 0), lewat: true }); // di atas meja t
  // meja dengan kursi di sisi utara dan selatannya
  const meja = (x, z, n = 'tableCloth', hidangan) => { const t = b(n, x, z); b('chair', x - .28, z - t[3] - .17, 0); b('chair', x + .28, z + t[3] + .17, PI); if (hidangan) atas(hidangan, t, { s: .55 }); return t; };
  const orang = (n, x, z, r = 0, klip = 'idle', y = 0) => { warga.push([n, OX + x, OZ + z, r, klip, y]); bulat.push([OX + x, OZ + z, .2]); };
  const TABIR = { m: () => 0 };

  if (jenis === 'rumah') {
    ruang(6, 5, { lantai: [BH.papan, '#C79A6B'], dinding: [BH.plester, '#F4E7CF'], jendela: [2] });
    const tp = B('bedDouble', .78), lc = B('cabinetBedDrawer', 1.72); atas('lampRoundTable', lc);
    deret(3.05, ['kitchenFridge', 'kitchenStove', 'kitchenSink', 'kitchenCabinet']); U('bookcaseOpen', 1.9);
    b('rugRectangle', 3.6, 2.9, 0, { lewat: true, s: 1.15, w: () => [196, 92, 74] }); meja(3.6, 2.9, 'tableCloth', 'makan/loaf-round');
    Ti('bookcaseClosedWide', 2.2); const s = B('loungeSofa', 3.6); atas('pillowBlue', s, { y: -.25, gx: -.1 });
    b('pottedPlant', 5.6, 4.55); b('pottedPlant', .4, 4.55); const mk = Ti('sideTable', 3.7); atas('radio', mk, { r: -PI / 2 });
    orang('female-b', 2.1, 2.2, .5);
  } else if (jenis === 'pondok') {
    ruang(5, 4, { lantai: [BH.papan, '#9C6B45'], dinding: [BH.papan, '#C08A5C', .7], jendela: [3], tinggi: 1.2 });
    B('bedSingle', .7); const m = B('sideTable', 1.75); atas('lampRoundTable', m); atas('books', m, { gz: .25 });
    U('bookcaseOpen', 1.85); U('bookcaseOpen', 2.4); b('cardboardBoxClosed', 4.55, .45, .3); b('cardboardBoxClosed', 4.15, .4, -.2, { s: .8 }); b('cardboardBoxClosed', 4.5, .45, .9, { s: .8, y: .36, lewat: true });
    b('rugRound', 2.6, 2.3, 0, { lewat: true, w: () => [112, 150, 110] }); Ti('loungeChair', 2.1); b('alam/log_stack', 4.35, 3.4, .4, { s: .6 }); b('alat/bucket', .45, 3.5, 0, { s: 1.1 });
    b('alat/workbench-anvil', .9, 2.75, PI / 2, { s: 1.2 }); orang('male-d', 3.1, 1.5, -.4);
  } else if (jenis === 'apartemen') {
    ruang(7, 5, { lantai: [BH.papan, '#D9B88E'], dinding: [BH.plester, '#DCE8F2'], jendela: [3, 4] });
    U('bedDouble', .78); const lc = U('cabinetBedDrawer', 1.72); atas('lampRoundTable', lc);
    const mj = U('desk', 2.8); atas('computerScreen', mj, { gz: -.08 }); b('chairDesk', 2.8, mj[1] + mj[3] + .32, PI); U('bookcaseClosedWide', 4.1);
    deret(5.05, ['kitchenFridge', 'kitchenStove', 'kitchenSink']);
    b('rugSquare', 5.1, 3.3, 0, { lewat: true, w: () => [92, 132, 176] }); b('loungeSofa', 4.2, 3.3, PI / 2); b('tableCoffee', 5.25, 3.3, PI / 2);
    const tv = Ti('cabinetTelevision', 3.3); atas('televisionModern', tv, { r: -PI / 2 });
    const br = b('kitchenBar', 1.3, 3.1), br2 = b('kitchenBar', 1.3 + br[2] * 2, 3.1); atas('laptop', br); atas('makan/orange', br2, { s: 1.2 }); b('stoolBar', 1.3, 3.65); b('stoolBar', 1.3 + br[2] * 2, 3.65);
    b('lampRoundFloor', .35, 4.6); b('pottedPlant', 6.6, 4.6); b('pottedPlant', .4, 2.2); orang('male-f', 3.2, 2.2, .3);
  } else if (jenis === 'kafe') {
    ruang(7, 5, { lantai: [BH.susun, '#E9D9BE', .8], dinding: [BH.plester, '#F7D5B5'], jendela: [4, 5, 6] });
    deret(.2, ['kitchenFridge', 'kitchenCabinet', 'kitchenSink', 'kitchenStove']);
    let x = .75; const bar = []; for (let i = 0; i < 4; i++) { const t = b('kitchenBar', x, 1.62); bar.push(t); b('stoolBar', x, 2.2, PI); x += t[2] * 2; }
    atas('makan/loaf-round', bar[0], { s: .5 }); atas('makan/orange', bar[2], { s: 1.1 }); atas('plantSmall1', bar[3]);
    meja(5.3, 1.35, 'tableCloth', 'makan/loaf-round'); meja(5.3, 3.25, 'tableCloth'); meja(2.1, 3.75, 'tableCloth', 'makan/orange');
    b('pottedPlant', 6.6, 4.6); b('pottedPlant', .4, 4.6); b('pottedPlant', 3.75, .35); b('coatRackStanding', 6.6, .4);
    orang('female-d', 1.6, 1.02, 0); orang('male-c', 4.3, 2.4, 1.2); orang('female-f', 5.58, 3.25 + .62, PI, 'sit', .12);
  } else if (jenis === 'kedai') {
    ruang(6, 5, { lantai: [BH.susun, '#EDE3CF', .8], dinding: [BH.plester, '#FFFBF2'], jendela: [0, 5] });
    deret(1.5, ['kitchenStove', 'kitchenSink', 'kitchenCabinet', 'kitchenCabinet']); b('laut/barrel', .5, .5, 0, { s: .3 }); b('laut/barrel', 1.05, .45, 0, { s: .26 }); b('laut/crate', 5.5, .5, .2, { s: .34 });
    for (const [x, z, h] of [[1.5, 2.4, 'makan/fish'], [4.5, 2.4, 'makan/watermelon'], [1.4, 4, 'makan/fish']]) { const t = b('table', x, z); atas(h, t, { s: .5 }); b('benchCushion', x, z - t[3] - .2, 0); b('benchCushion', x, z + t[3] + .2, PI); }
    b('rugRound', 3, 2.2, 0, { lewat: true, w: () => [74, 140, 200] }); b('pottedPlant', 5.6, 4.6); b('pottedPlant', .4, 4.6); const m = Ti('sideTable', 1.6); atas('radio', m, { r: -PI / 2 });
    orang('male-e', 2.6, 1.15, 0); orang('female-c', 4.8, 3.7, -1);
  } else {
    // aula kastel: batu susun, karpet merah menuju kursi raja, dua meja panjang
    const batu = '#D8CDB9';
    ruang(9, 6, { lantai: [BH.susun, '#BFB8AB', .8], dinding: [BH.susun, batu], jendela: [1, 7], tinggi: 1.5 });
    b('rugRectangle', 4.5, 3.25, PI / 2, { lewat: true, s: 1.9, w: () => [176, 52, 56] });
    U('loungeChair', 4.5, { s: 1.5, w: (c) => (P.rupa(c) === 'coklat' ? [214, 170, 80] : [170, 48, 60]) });
    for (const x of [3.2, 5.8]) taruh('kastel/flag-banner-long', x, .09, { y: .75, s: .7, r: PI / 2 });
    for (const x of [1.9, 7.1]) { for (const z of [2.3, 3.72]) { const t = b('table', x, z, PI / 2); atas(z < 3 ? 'makan/loaf-round' : 'makan/fish', t, { s: .5 }); } for (const z of [1.95, 2.65, 3.4, 4.1]) { b('chair', x - .55, z, PI / 2); b('chair', x + .55, z, -PI / 2); } }
    U('bookcaseClosedWide', .75); U('bookcaseClosedWide', 8.25); b('laut/chest', 5.75, .5, 0, { s: .38 }); b('laut/barrel', .45, 5.5, 0, { s: .3 }); b('laut/barrel', 8.55, 5.5, 0, { s: .3 });
    orang('male-b', 3.5, 1.3, .3); orang('female-e', 5.6, 1.5, -.5);
  }

  const g = new THREE.Group(); g.add(W.jadi(true)); g.visible = false;
  // kaca jendela: langit cerah di balik kusen putih
  for (const [x, y] of kaca2) { const k = new THREE.Mesh(new THREE.PlaneGeometry(.66, .6), BINGKAI), c = new THREE.Mesh(new THREE.PlaneGeometry(.56, .5), LANGIT); k.position.set(OX + x, y, OZ + .012); c.position.set(OX + x, y, OZ + .02); const p = new THREE.Mesh(new THREE.PlaneGeometry(.04, .5), BINGKAI); p.position.set(OX + x, y, OZ + .026); g.add(k, c, p); }
  const { bolehDi, geser, cari } = aturan(L, T, kotak, bulat);
  if (!bolehDi(OX + L / 2, OZ + T - .95)) console.warn('Pintu masuk ruang tertutup perabot:', jenis);
  return { g, nama, jenis, keluarLewat: 'keset merah', l: L, t: T, warga, orang: null, bolehDi, geser, cari, y: () => .05, masuk: [OX + L / 2, OZ + T - .95], keset: [OX + L / 2, OZ + T - .22], diKeset: (x, z) => z > OZ + T - .4 && Math.abs(x - OX - L / 2) < .8, tengah: [OX + L / 2, OZ + T / 2], kompor, petunjuk: kompor ? 'Dekati kompor, lalu tekan tombol kuning untuk memasak' : '' };
}
D.ruang = (pintu) => simpan[pintu.ruang] || (simpan[pintu.ruang] = bangun(pintu.ruang, pintu.nama));
}
