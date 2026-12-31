'use strict';
// Mengubah model 3D (.glb) dari Kenney Furniture Kit menjadi public/js/perabot-data.js.
// Hasilnya hanya bentuk dan nama bahannya; warna dan seratnya dipilih di public/js/perabot.js.
// Jalankan: node alat/ubah-perabot.js "FOLDER/kenney_furniture-kit/Models/GLTF format"
// Menambah perabot: tulis nama berkasnya di AMBIL, jalankan lagi, lalu pasang di dalam.js.
const fs = require('fs'), path = require('path');
const AMBIL = ['kitchenCabinet', 'kitchenSink', 'kitchenStove', 'kitchenFridgeSmall', 'cabinetTelevision', 'televisionVintage', 'lampRoundFloor'];
const SKALA = 10000; // sama dengan di perabot.js

function baca(berkas) {
  const b = fs.readFileSync(berkas), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), isi = b.subarray(28 + n), bagian = {};
  const larik = (i) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], k = { SCALAR: 1, VEC3: 3 }[a.type], [u, f] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[a.componentType];
    const awal = (v.byteOffset || 0) + (a.byteOffset || 0), langkah = v.byteStride || u * k;
    return Array.from({ length: a.count * k }, (_, q) => isi[f](awal + Math.floor(q / k) * langkah + (q % k) * u));
  };
  const jalan = (i, induk) => {
    const s = j.nodes[i], t = (s.translation || [0, 0, 0]).map((v, q) => v + induk[q]);
    if (s.matrix || (s.rotation && s.rotation.some((v, q) => Math.abs(v - (q == 3 ? 1 : 0)) > 1e-5)) || (s.scale && s.scale.some((v) => Math.abs(v - 1) > 1e-5))) throw new Error(`${berkas}: putaran dan skala belum didukung`);
    if (s.mesh != null) for (const q of j.meshes[s.mesh].primitives) {
      const P = larik(q.attributes.POSITION), nama = j.materials[q.material].name; (bagian[nama] = bagian[nama] || []).push(...larik(q.indices).flatMap((v) => [0, 1, 2].map((c) => P[v * 3 + c] + t[c])));
    }
    (s.children || []).forEach((a) => jalan(a, t));
  };
  j.scenes[j.scene || 0].nodes.forEach((i) => jalan(i, [0, 0, 0]));
  return bagian;
}

const folder = process.argv[2]; if (!folder) { console.error('Sebutkan folder berkas .glb'); process.exit(1); }
const baris = AMBIL.map((nama) => {
  const b = baca(path.join(folder, nama + '.glb')), semua = Object.values(b).flat(), tepi = (c) => { let lo = 1e9, hi = -1e9; for (let i = c; i < semua.length; i += 3) { lo = Math.min(lo, semua[i]); hi = Math.max(hi, semua[i]); } return [lo, hi]; };
  const g = [0, 2].map((c) => { const [lo, hi] = tepi(c); return (lo + hi) / 2; }); // titik nol di tengah alasnya
  const isi = Object.entries(b).map(([m, P]) => `${JSON.stringify(m)}: '${Buffer.from(Int16Array.from(P, (v, i) => Math.round((v - (i % 3 == 0 ? g[0] : i % 3 == 2 ? g[1] : 0)) * SKALA)).buffer).toString('base64')}'`);
  console.log(nama, semua.length / 9, 'segitiga'); return `  ${nama}: { ${isi.join(', ')} },`;
});
fs.writeFileSync(path.join(__dirname, '../public/js/perabot-data.js'), `// Dibuat oleh alat/ubah-perabot.js, jangan disunting. Model: Kenney Furniture Kit 2.0 (www.kenney.nl), lisensi CC0.\nG.PERABOT = {\n${baris.join('\n')}\n};\n`);
