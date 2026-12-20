// Potong rekaman narator per kalimat memakai waktu tiap kata dari ElevenLabs, lalu tulis satu berkas AAC per kalimat.
// node potong-narator.js <status.json> <kalimat.json> <folder-kerja> <folder-keluaran>
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [, , fStatus, fKalimat, kerja, keluar] = process.argv;
const batch = JSON.parse(fs.readFileSync(fKalimat, 'utf8')), st = JSON.parse(fs.readFileSync(fStatus, 'utf8'));
const kunci = (x) => x.toLowerCase().replace(/\s+/g, ' ').trim();
const hash = (x) => { let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
const bersih = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, '');
fs.mkdirSync(kerja, { recursive: true }); fs.mkdirSync(keluar, { recursive: true });
function bacaWav(f) { const b = fs.readFileSync(f); let o = 12, sr = 44100, ch = 1; while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), n = b.readUInt32LE(o + 4); if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); sr = b.readUInt32LE(o + 12); } if (id === 'data') { const N = Math.floor(Math.min(n, b.length - o - 8) / 2 / ch), x = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (let c = 0; c < ch; c++) s += b.readInt16LE(o + 8 + (i * ch + c) * 2); x[i] = s / ch / 32768; } return { x, sr }; } o += 8 + n + (n & 1); } throw new Error('wav rusak ' + f); }
function tulisWav(f, x, sr) { const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(x[i] * 32767))), 44 + i * 2); fs.writeFileSync(f, b); }
const daftar = [], catatan = [], masalah = [];
batch.forEach((kal, bi) => {
  const teks = kal.map((e) => e.baca).join('\n'), m = (st.media || []).find((m) => m.prompt === teks);
  if (!m) { masalah.push(`batch ${bi + 1}: rekaman tidak ditemukan`); return; }
  const mp3 = path.join(kerja, `b${bi + 1}.mp3`), wav = path.join(kerja, `b${bi + 1}.wav`);
  if (!fs.existsSync(mp3)) execFileSync('curl', ['-sL', '--fail', '-o', mp3, m.master_url || m.url]);
  execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '1', mp3, wav]);
  const { x, sr } = bacaWav(wav), W = (m.words || []).filter((w) => w.type === 'word');
  const token = kal.flatMap((e, i) => e.baca.split(/\s+/).map((t) => [t, i]));
  if (W.length !== token.length) { masalah.push(`batch ${bi + 1}: ${W.length} kata terekam, ${token.length} kata di naskah`); return; }
  const beda = token.filter(([t], i) => bersih(t) !== bersih(W[i].text)).length; if (beda) masalah.push(`batch ${bi + 1}: ${beda} kata berbeda tulisannya`);
  const rentang = kal.map((e, i) => { const idx = token.map(([, k], j) => (k === i ? j : -1)).filter((j) => j >= 0); return [W[idx[0]].start, W[idx[idx.length - 1]].end]; });
  kal.forEach((e, i) => {
    const tengahKiri = i ? (rentang[i - 1][1] + rentang[i][0]) / 2 : 0, tengahKanan = i < kal.length - 1 ? (rentang[i][1] + rentang[i + 1][0]) / 2 : x.length / sr;
    let a = Math.floor(Math.max(tengahKiri, rentang[i][0] - .12) * sr), b = Math.ceil(Math.min(tengahKanan, rentang[i][1] + .3) * sr);
    let puncak = 0; for (let k = a; k < b; k++) puncak = Math.max(puncak, Math.abs(x[k]));
    const amb = puncak * .03; let s = a, t = b; while (s < b && Math.abs(x[s]) < amb) s++; while (t > s && Math.abs(x[t - 1]) < amb) t--;
    s = Math.max(a, s - Math.floor(.02 * sr)); t = Math.min(b, t + Math.floor(.09 * sr));
    const y = Float32Array.from(x.subarray(s, t)), g = Math.min(6, .7 / (puncak || 1)), fi = Math.floor(.006 * sr), fo = Math.floor(.05 * sr);
    for (let k = 0; k < y.length; k++) y[k] *= g * Math.min(1, k / fi, (y.length - 1 - k) / fo);
    const h = hash(kunci(e.kunci)), w1 = path.join(kerja, h + '.wav'); tulisWav(w1, y, sr);
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', w1, path.join(keluar, h + '.m4a')]); fs.unlinkSync(w1);
    daftar.push(h); catatan.push({ kalimat: e.kunci, ...(e.baca !== e.kunci ? { dibaca: e.baca } : {}), berkas: h + '.m4a', detik: +(y.length / sr).toFixed(2), jedaKeBerikut: i < kal.length - 1 ? +(rentang[i + 1][0] - rentang[i][1]).toFixed(2) : null });
  });
});
fs.writeFileSync(path.join(keluar, 'daftar.json'), JSON.stringify([...new Set(daftar)].sort()));
fs.writeFileSync(path.join(keluar, 'kalimat.json'), JSON.stringify(catatan.map(({ jedaKeBerikut, ...c }) => c), null, 1));
const dur = catatan.map((c) => c.detik), jeda = catatan.map((c) => c.jedaKeBerikut).filter((j) => j !== null);
console.log(`kalimat ${catatan.length}, total ${dur.reduce((a, b) => a + b, 0).toFixed(0)} dtk, terpendek ${Math.min(...dur)} terpanjang ${Math.max(...dur)}, jeda antar-kalimat terkecil ${Math.min(...jeda)} dtk`);
console.log('jeda < 0,15 dtk:', catatan.filter((c) => c.jedaKeBerikut !== null && c.jedaKeBerikut < .15).map((c) => `"${c.kalimat}" ${c.jedaKeBerikut}`).join('; ') || 'tidak ada');
console.log('terpendek:', catatan.slice().sort((a, b) => a.detik - b.detik).slice(0, 6).map((c) => `"${c.kalimat}" ${c.detik}`).join('; '));
console.log('masalah:', masalah.join('; ') || 'tidak ada');
