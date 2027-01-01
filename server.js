// Server LAN Desa Kali Bening. Butuh Node.js 22.13+ untuk menyimpan progres, tanpa npm install.
// Jalankan: node server.js   (port lain: node server.js 9000)
const zlib = require('zlib'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const simpanan = require('./simpanan.js');
const PILIHAN = Number(process.argv.slice(2).find((x) => /^\d+$/.test(x)) || process.env.PORT);
let PORT = PILIHAN || 8080;
const AKAR = path.join(__dirname, 'public');
const MAKS_PEMAIN = 12, MAKS_PESAN = 8192;
const TIPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

// Progres pemain. Tanpa SQLite (Node lama) game tetap jalan, progres disimpan di browser masing-masing.
const BERKAS_DB = process.env.DESA_DB || path.join(__dirname, 'data', 'desa.db');
let db = null;
try { db = simpanan.buka(BERKAS_DB); } catch (e) { console.error(`Progres tidak disimpan di server: ${e.code === 'ERR_UNKNOWN_BUILTIN_MODULE' ? 'butuh Node.js 22.13 atau lebih baru' : e.message}`); }

// Alamat WiFi/LAN diutamakan, kartu jaringan virtual ditaruh paling belakang
function alamat() {
  const a = [];
  for (const [nama, daftar] of Object.entries(os.networkInterfaces()))
    for (const i of daftar) if ((i.family === 'IPv4' || i.family === 4) && !i.internal && !i.address.startsWith('169.254.'))
      a.push({ ip: i.address, n: (/docker|veth|br-|virtual|vmware|vbox|hyper|wsl|tailscale|zerotier|wg|tun|utun/i.test(nama) ? 10 : 0) + (i.address.startsWith('192.168.') ? 0 : i.address.startsWith('10.') ? 1 : 2) });
  return a.sort((x, y) => x.n - y.n).map((x) => `http://${x.ip}:${PORT}`);
}

// Berkas web. Browser selalu bertanya dulu (no-cache), tetapi berkas yang belum berubah cukup dijawab 304 tanpa dikirim ulang.
// Teks dimampatkan sekali lalu diingat; suara, gambar, dan font sudah mampat dari asalnya.
const mampat = new Map();
function layaniBerkas(f, req, res) {
  const tidakAda = () => res.writeHead(404).end('Tidak ada'), jenis = path.extname(f);
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) return tidakAda();
    const gz = /^\.(html|js|css|json|svg|webmanifest)$/.test(jenis) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const tag = `W/"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, h = { 'Content-Type': TIPE[jenis], 'Cache-Control': 'no-cache', ETag: tag, Vary: 'Accept-Encoding' };
    if ((req.headers['if-none-match'] || '').split(/\s*,\s*/).includes(tag)) return res.writeHead(304, h).end();
    if (gz) h['Content-Encoding'] = 'gzip';
    const ada = gz && mampat.get(f); if (ada && ada.tag === tag) return res.writeHead(200, h).end(ada.isi);
    fs.readFile(f, (e, isi) => {
      if (e) return tidakAda(); if (!gz) return res.writeHead(200, h).end(isi);
      zlib.gzip(isi, (e, kecil) => { if (e) { delete h['Content-Encoding']; return res.writeHead(200, h).end(isi); } mampat.set(f, { tag, isi: kecil }); res.writeHead(200, h).end(kecil); });
    });
  });
}

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/info') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ alamat: alamat(), pemain: pemain.size })); return; }
  if (p === '/pemain' || p.startsWith('/pemain/')) { simpanan.layani(db, req, res, p); return; }
  // Alamat folder: /kenney/ membuka index.html di dalamnya; /kenney (tanpa garis miring) dialihkan ke /kenney/ supaya berkas di sebelahnya ketemu.
  if (p !== '/' && !path.extname(p)) {
    const d = path.join(AKAR, p);
    if (d.startsWith(AKAR + path.sep) && fs.existsSync(path.join(d, 'index.html'))) {
      if (!p.endsWith('/')) { res.writeHead(301, { Location: p + '/' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '') }).end(); return; }
      p += 'index.html';
    }
  }
  const f = path.join(AKAR, p === '/' ? 'index.html' : p);
  if (!f.startsWith(AKAR + path.sep) || !TIPE[path.extname(f)]) { res.writeHead(404).end('Tidak ada'); return; }
  layaniBerkas(f, req, res);
});

// ---- WebSocket sederhana: menerima keadaan tiap pemain lalu meneruskannya ke yang lain
const pemain = new Map();

// ---- Jam desa dan keadaan bersama. Server yang memegangnya, supaya sama di semua perangkat
// dan tetap ada setelah semua pemain keluar. Jam hanya berjalan selama ada yang bermain.
const HARI_MS = (Number(process.env.DESA_MENIT_HARI) || 12) * 60000, HARI_MUSIM = 8;
const PELUANG_HUJAN = [0.3, 0.2, 0.3, 0.25]; // semi, panas, gugur, dingin
const PROYEK = { airmancur: { kayu: 20, batu: 10, koin: 200 }, jembatan: { kayu: 30, batu: 15, koin: 300 } }; // gotong royong: bahan yang dibutuhkan (sama dengan data.js)
const cuacaUntuk = (hari) => (Math.random() < PELUANG_HUJAN[Math.floor(hari / HARI_MUSIM) % 4] ? 1 : 0);
let dunia = { hari: 0, lewat: 0, cuaca: 0, besok: 0, proyek: {} };
try { const x = db && db.dunia(); if (x && Number.isFinite(x.hari)) dunia = { ...dunia, ...x, proyek: x.proyek && typeof x.proyek === 'object' ? x.proyek : {} }; else dunia.besok = cuacaUntuk(1); } catch (e) { console.error('Keadaan desa tidak terbaca:', e.message); }
const simpanDunia = () => { try { if (db) db.simpanDunia(dunia); } catch (e) { console.error('Keadaan desa tidak tersimpan:', e.message); } };
const main = (a) => !!a.d.desa && typeof a.d.desa === 'object';
const tahap = (a) => (main(a) ? (a.d.desa.t ? 2 : 1) : 0); // 0 di layar awal, 1 bermain, 2 tidur
const adaYangMain = () => [...pemain.values()].some(main);
const kabar = () => ({ jam: { h: dunia.hari, l: Math.round(dunia.lewat), c: dunia.cuaca, b: dunia.besok, ms: HARI_MS, jalan: adaYangMain() ? 1 : 0 }, proyek: dunia.proyek });
function hariBaru() {
  dunia.hari++; dunia.lewat = 0; dunia.cuaca = dunia.besok; dunia.besok = cuacaUntuk(dunia.hari + 1);
  simpanDunia(); semua(kabar());
}
function sumbang([id, k, n]) {
  const butuh = Object.hasOwn(PROYEK, id) ? PROYEK[id] : null;
  if (!butuh || !Object.hasOwn(butuh, k) || !Number.isSafeInteger(n) || n < 1 || n > 9999) return;
  const p = dunia.proyek[id] = dunia.proyek[id] || { kayu: 0, batu: 0, koin: 0 };
  p[k] = Math.min(butuh[k], (p[k] || 0) + n);
  if (Object.keys(butuh).every((x) => p[x] >= butuh[x])) p.selesai = 1;
  simpanDunia(); semua({ proyek: dunia.proyek });
}
let detak = Date.now(), simpanT = 0;
setInterval(() => {
  const n = Date.now(), d = Math.min(n - detak, 2000); detak = n;
  const yang = [...pemain.values()].filter(main);
  if (!yang.length) return;
  dunia.lewat += d;
  // hari berganti saat waktunya habis, atau saat semua yang bermain sudah tidur
  if (dunia.lewat >= HARI_MS || (dunia.lewat > 4000 && yang.every((a) => a.d.desa.t))) return hariBaru();
  if (n - simpanT > 30000) { simpanT = n; simpanDunia(); }
}, 1000);
setInterval(() => { if (pemain.size) semua(kabar()); }, 10000); // menyelaraskan jam semua perangkat
function bingkai(isi, kode = 1) {
  const b = Buffer.from(isi), h = b.length < 126 ? Buffer.from([128 | kode, b.length]) : Buffer.from([128 | kode, 126, b.length >> 8, b.length & 255]);
  return Buffer.concat([h, b]);
}
const kirim = (a, o) => { if (a.s.writable && a.s.writableLength < 262144) a.s.write(bingkai(JSON.stringify(o))); };
const semua = (o, kecuali) => { for (const a of pemain.values()) if (a !== kecuali) kirim(a, o); };
function keluar(a) {
  if (!pemain.delete(a.id)) return;
  a.s.destroy(); semua({ p: a.id, bye: 1 }); semua(kabar()); simpanDunia(); console.log(`- pemain keluar (${pemain.size} tersambung)`);
}
server.on('upgrade', (req, s) => {
  const k = req.headers['sec-websocket-key'];
  if (!k || req.url !== '/ws' || pemain.size >= MAKS_PEMAIN) { s.destroy(); return; }
  s.setNoDelay(true);
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  const a = { id: crypto.randomBytes(5).toString('hex'), s, d: {}, hidup: Date.now() };
  let buf = Buffer.alloc(0);
  // dipasang sebelum didaftarkan; "semua" berisi pemain yang sudah ada
  kirim(a, { me: a.id, semua: [...pemain.values()].map((x) => [x.id, x.d]), ...kabar() });
  pemain.set(a.id, a); semua({ p: a.id, d: {} }, a);
  console.log(`+ pemain masuk dari ${String(s.remoteAddress).replace('::ffff:', '')} (${pemain.size} tersambung)`);
  s.on('data', (c) => {
    buf = Buffer.concat([buf, c]);
    while (buf.length >= 2) {
      const kode = buf[0] & 15, tutup = buf[1] & 128; let n = buf[1] & 127, i = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); i = 4; }
      if (n > MAKS_PESAN || !tutup) return keluar(a); // terlalu besar atau bukan dari browser
      if (buf.length < i + 4 + n) return;
      const m = buf.subarray(i, i + 4), isi = Buffer.from(buf.subarray(i + 4, i + 4 + n));
      for (let j = 0; j < n; j++) isi[j] ^= m[j & 3];
      buf = buf.subarray(i + 4 + n); a.hidup = Date.now();
      if (kode === 8) return keluar(a);
      if (kode === 9) { s.write(bingkai(isi, 10)); continue; }
      if (kode !== 1) continue;
      try {
        const o = JSON.parse(isi);
        if (o && typeof o.d === 'object' && o.d) {
          // kiriman boleh sebagian (hanya 'desa' atau hanya 'ladang'); null berarti dihapus
          const dulu = tahap(a), bagian = {};
          for (const k of ['desa', 'ladang']) if (k in o.d) { bagian[k] = o.d[k]; if (o.d[k] === null) delete a.d[k]; else a.d[k] = o.d[k]; }
          semua({ p: a.id, d: bagian, s: 1 }, a);
          if (tahap(a) !== dulu) semua(kabar());
        } else if (o && Array.isArray(o.sumbang)) sumbang(o.sumbang);
      } catch {}
    }
  });
  s.on('close', () => keluar(a)); s.on('error', () => keluar(a));
});
// HP yang layarnya mati atau keluar dari WiFi dilepas setelah 15 detik
setInterval(() => { for (const a of [...pemain.values()]) Date.now() - a.hidup > 15000 ? keluar(a) : a.s.writable && a.s.write(bingkai('', 9)); }, 5000);

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && !PILIHAN && PORT < 8100) { PORT++; server.listen(PORT, '0.0.0.0'); return; } // port dipakai aplikasi lain: coba berikutnya
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} sedang dipakai. Coba port lain.` : e.message); process.exit(1);
});
server.on('listening', () => {
  console.log('\nDesa Kali Bening sudah jalan.\n');
  console.log(`  Di komputer ini : http://localhost:${PORT}`);
  const a = alamat(); a.forEach((x, i) => console.log(`  ${i ? 'Atau           ' : 'Di HP / tablet '} : ${x}`));
  if (!a.length) console.log('  Komputer belum tersambung ke WiFi/LAN.');
  if (db) console.log(`\n  Progres pemain  : ${BERKAS_DB}`);
  console.log('\nSemua perangkat harus di WiFi yang sama. Tekan Ctrl+C untuk berhenti.\n');
  if (process.argv.includes('--buka')) {
    const [c, ...a] = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] || ['xdg-open'];
    require('child_process').spawn(c, [...a, `http://localhost:${PORT}`], { stdio: 'ignore' }).on('error', () => {});
  }
});
// Dihentikan dari luar (Ctrl+C, Docker saat dipasang ulang): simpan keadaan desa dulu, lalu berhenti
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { simpanDunia(); process.exit(0); });
server.listen(PORT, '0.0.0.0');
