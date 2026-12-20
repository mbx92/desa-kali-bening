// Server LAN Desa Nenek Lin. Butuh Node.js 22.13+ untuk menyimpan progres, tanpa npm install.
// Jalankan: node server.js   (port lain: node server.js 9000)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const simpanan = require('./simpanan.js');
const PILIHAN = Number(process.argv.slice(2).find((x) => /^\d+$/.test(x)) || process.env.PORT);
let PORT = PILIHAN || 8080;
const AKAR = path.join(__dirname, 'public');
const MAKS_PEMAIN = 12, MAKS_PESAN = 8192;
const TIPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };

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

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/info') { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify({ alamat: alamat(), pemain: pemain.size })); return; }
  if (p === '/pemain' || p.startsWith('/pemain/')) { simpanan.layani(db, req, res, p); return; }
  const f = path.join(AKAR, p === '/' ? 'index.html' : p);
  if (!f.startsWith(AKAR + path.sep) || !TIPE[path.extname(f)]) { res.writeHead(404).end('Tidak ada'); return; }
  fs.readFile(f, (e, isi) => e ? res.writeHead(404).end('Tidak ada') : res.writeHead(200, { 'Content-Type': TIPE[path.extname(f)], 'Cache-Control': 'no-cache' }).end(isi));
});

// ---- WebSocket sederhana: menerima keadaan tiap pemain lalu meneruskannya ke yang lain
const pemain = new Map();
function bingkai(isi, kode = 1) {
  const b = Buffer.from(isi), h = b.length < 126 ? Buffer.from([128 | kode, b.length]) : Buffer.from([128 | kode, 126, b.length >> 8, b.length & 255]);
  return Buffer.concat([h, b]);
}
const kirim = (a, o) => { if (a.s.writable && a.s.writableLength < 262144) a.s.write(bingkai(JSON.stringify(o))); };
const semua = (o, kecuali) => { for (const a of pemain.values()) if (a !== kecuali) kirim(a, o); };
function keluar(a) {
  if (!pemain.delete(a.id)) return;
  a.s.destroy(); semua({ p: a.id, bye: 1 }); console.log(`- pemain keluar (${pemain.size} tersambung)`);
}
server.on('upgrade', (req, s) => {
  const k = req.headers['sec-websocket-key'];
  if (!k || req.url !== '/ws' || pemain.size >= MAKS_PEMAIN) { s.destroy(); return; }
  s.setNoDelay(true);
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(k + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  const a = { id: crypto.randomBytes(5).toString('hex'), s, d: {}, hidup: Date.now() };
  let buf = Buffer.alloc(0);
  // dipasang sebelum didaftarkan; "semua" berisi pemain yang sudah ada
  kirim(a, { me: a.id, semua: [...pemain.values()].map((x) => [x.id, x.d]) });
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
      try { const o = JSON.parse(isi); if (o && typeof o.d === 'object' && o.d) { a.d = o.d; semua({ p: a.id, d: a.d }, a); } } catch {}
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
  console.log('\nDesa Nenek Lin sudah jalan.\n');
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
server.listen(PORT, '0.0.0.0');
