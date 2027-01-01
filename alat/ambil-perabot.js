'use strict';
// Mengambil model Kenney pilihan dari paket aset game Kenney (cabang kenney) menjadi public/js/perabot-data.js.
// Warna palet Kenney diringkas menjadi golongan (kayu, logam, merah, ...); warna sebenarnya dipilih di public/js/perabot.js.
// Jalankan: git show origin/kenney:public/kenney/aset.js > /tmp/aset.js && node alat/ambil-perabot.js /tmp/aset.js
// Menambah benda: tulis namanya di AMBIL, lalu jalankan lagi.
const fs = require('fs'), path = require('path');
const AMBIL = {
  lemariDapur: 'perabot/kitchenCabinet', bakCuci: 'perabot/kitchenSink', kompor: 'perabot/kitchenStove', kulkas: 'perabot/kitchenFridge', mejaTV: 'perabot/cabinetTelevision', tv: 'perabot/televisionVintage',
  lampuLantai: 'perabot/lampRoundFloor', lampuMeja: 'perabot/lampRoundTable', nakas: 'perabot/cabinetBedDrawer', kursiMalas: 'perabot/loungeChair', gantungan: 'perabot/coatRackStanding', mejaTamu: 'perabot/tableCoffee',
  mejaSamping: 'perabot/sideTable', radio: 'perabot/radio', buku: 'perabot/books', tanaman: 'perabot/plantSmall1',
  tong: 'alat/barrel', peti: 'alat/chest', kotak: 'alat/box', jerami: 'makam/hay-bale-bundled', apiUnggun: 'alat/campfire-pit', bendera: 'kastel/flag-pennant', semak: 'desa/hedge', gerobak: 'desa/cart', airMancur: 'desa/fountain-round-detail',
  lapakMerah: 'desa/stall-red', lapakHijau: 'desa/stall-green',
};
const SKALA = 5000; // sama dengan di perabot.js
function golongan(r, g, b, jenis) {
  if (jenis == 'air') return 'air';
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), s = hi ? (hi - lo) / hi : 0, v = hi / 255, d = hi - lo || 1;
  const h = ((hi == r ? (g - b) / d + 6 : hi == g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) * 60;
  if (s < .1) return v > .9 ? 'putih' : 'logam';
  if (s < .4 && h > 130 && h < 260) return h < 170 && v > .7 ? 'kaca' : v > .58 ? 'logam' : 'logamTua';
  if (h < 11 || h > 330) return 'merah';
  if (h < 42) return s < .3 ? 'krem' : v > .8 ? 'kayu' : 'kayuTua';
  if (h < 70) return 'kuning'; if (h < 185) return v > .6 ? 'hijau' : 'hijauTua'; return 'biru';
}
if (!process.argv[2]) { console.error('Sebutkan letak aset.js'); process.exit(1); }
const w = {}; new Function('window', fs.readFileSync(process.argv[2], 'utf8'))(w);
const isi = Buffer.from(w.ASET.data, 'base64');
const baris = Object.entries(AMBIL).map(([nama, asal]) => {
  const g = {}, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; if (!w.ASET.model[asal]) throw new Error('Tidak ada: ' + asal);
  for (const b of w.ASET.model[asal]) for (let t = 0; t < b.ni; t += 3) {
    const v = [0, 1, 2].map((k) => isi.readUInt16LE(b.i + (t + k) * 2)), c = [0, 1, 2].map((k) => v.reduce((n, i) => n + isi[b.c + i * 4 + k], 0) / 3), m = golongan(...c, b.k);
    for (const i of v) for (let k = 0; k < 3; k++) { const x = isi.readInt16LE(b.p + (i * 3 + k) * 2) / 2000; lo[k] = Math.min(lo[k], x); hi[k] = Math.max(hi[k], x); (g[m] = g[m] || []).push(x); }
  }
  const nol = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]; // titik nol di tengah alasnya
  console.log(nama.padEnd(12), hi.map((x, k) => (x - lo[k]).toFixed(2)).join(' x '), Object.entries(g).map(([m, P]) => `${m} ${P.length / 9}`).join(', '));
  return `  ${nama}: { ${Object.entries(g).map(([m, P]) => `${m}: '${Buffer.from(Int16Array.from(P, (x, i) => Math.round((x - nol[i % 3]) * SKALA)).buffer).toString('base64')}'`).join(', ')} },`;
});
fs.writeFileSync(path.join(__dirname, '../public/js/perabot-data.js'), `// Dibuat oleh alat/ambil-perabot.js, jangan disunting. Model dari www.kenney.nl (Furniture, Survival, Fantasy Town, Graveyard, dan Castle Kit), lisensi CC0.\nG.PERABOT = {\n${baris.join('\n')}\n};\n`);
