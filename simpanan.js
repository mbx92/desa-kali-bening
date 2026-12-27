// Simpanan pemain: satu berkas SQLite (data/desa.db), memakai SQLite bawaan Node.js 22.13+.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MAKS_DATA = 16384, MAKS_PROFIL = 200, MAKS_NAMA = 14;

function buka(berkas) {
  // Node menandai modul ini "experimental"; peringatannya disembunyikan supaya terminal tetap jelas
  const asli = process.emitWarning; process.emitWarning = () => {};
  let db;
  try {
    const { DatabaseSync } = require('node:sqlite');
    fs.mkdirSync(path.dirname(berkas), { recursive: true });
    db = new DatabaseSync(berkas);
  } finally { process.emitWarning = asli; }
  // sesi: perangkat yang terakhir membuka profil ini. urut: nomor simpanan di dalam sesi itu.
  db.exec(`CREATE TABLE IF NOT EXISTS pemain(
    id TEXT PRIMARY KEY, nama TEXT NOT NULL UNIQUE COLLATE NOCASE, data TEXT NOT NULL,
    sesi TEXT NOT NULL DEFAULT '', urut INTEGER NOT NULL DEFAULT 0, dibuat INTEGER NOT NULL, diubah INTEGER NOT NULL) STRICT`);
  // keadaan desa bersama: tanggal, cuaca, dan proyek gotong royong
  db.exec('CREATE TABLE IF NOT EXISTS dunia(kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL) STRICT');
  const q = {
    dunia: db.prepare("SELECT nilai FROM dunia WHERE kunci = 'dunia'"),
    simpanDunia: db.prepare("INSERT INTO dunia(kunci, nilai) VALUES('dunia', ?) ON CONFLICT(kunci) DO UPDATE SET nilai = excluded.nilai"),
    daftar: db.prepare('SELECT id, nama, data FROM pemain ORDER BY diubah DESC'),
    satu: db.prepare('SELECT * FROM pemain WHERE id = ?'),
    nama: db.prepare('SELECT 1 FROM pemain WHERE nama = ?'),
    jumlah: db.prepare('SELECT count(*) n FROM pemain'),
    baru: db.prepare('INSERT INTO pemain(id, nama, data, dibuat, diubah) VALUES(?, ?, ?, ?, ?)'),
    ambil: db.prepare('UPDATE pemain SET sesi = ?, urut = 0, diubah = ? WHERE id = ?'),
    simpan: db.prepare('UPDATE pemain SET data = ?, urut = ?, diubah = ? WHERE id = ? AND sesi = ? AND urut <= ?'),
  };
  const gagal = (kode, pesan) => ({ kode, isi: { pesan } });
  const objek = (d) => d && typeof d === 'object' && !Array.isArray(d);
  return {
    daftar: () => ({ kode: 200, isi: q.daftar.all().map((r) => { let d = {}; try { d = JSON.parse(r.data); } catch {} return { id: r.id, nama: r.nama, gaya: d.gaya, koin: d.koin, exp: d.exp }; }) }),
    baru(b) {
      const nama = String(b.nama ?? '').normalize('NFC').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim();
      if (!nama) return gagal(400, 'Tulis namamu dulu, ya.');
      if ([...nama].length > MAKS_NAMA) return gagal(400, `Namanya terlalu panjang. Paling banyak ${MAKS_NAMA} huruf.`);
      if (q.nama.get(nama)) return gagal(409, 'Nama itu sudah dipakai. Coba nama lain.');
      if (q.jumlah.get().n >= MAKS_PROFIL) return gagal(409, 'Daftar pemain sudah penuh.');
      if (!objek(b.data)) return gagal(400, 'Data tidak sah.');
      const id = crypto.randomUUID(), t = Date.now();
      q.baru.run(id, nama, JSON.stringify(b.data), t, t);
      return { kode: 201, isi: { id, nama } };
    },
    // membuka profil mengambil alih dari perangkat lain yang masih memakainya
    ambil(id) {
      const r = q.satu.get(id); if (!r) return gagal(404, 'Pemain ini tidak ditemukan.');
      const sesi = crypto.randomUUID(); q.ambil.run(sesi, Date.now(), id);
      return { kode: 200, isi: { sesi, sesiLama: r.sesi, urutLama: r.urut, data: JSON.parse(r.data) } };
    },
    simpan(id, b) {
      if (!objek(b.data) || !Number.isSafeInteger(b.urut) || typeof b.sesi !== 'string') return gagal(400, 'Data tidak sah.');
      const r = q.satu.get(id); if (!r) return gagal(404, 'Pemain ini tidak ditemukan.');
      if (r.sesi !== b.sesi) return gagal(409, 'Pemain ini dibuka di perangkat lain.');
      q.simpan.run(JSON.stringify(b.data), b.urut, Date.now(), id, b.sesi, b.urut); // kiriman lama yang datang terlambat diabaikan
      return { kode: 200, isi: { urut: Math.max(r.urut, b.urut) } };
    },
    dunia: () => { const r = q.dunia.get(); try { return r ? JSON.parse(r.nilai) : null; } catch { return null; } },
    simpanDunia: (o) => { q.simpanDunia.run(JSON.stringify(o)); },
    tutup: () => db.close(),
  };
}

// Menangani /pemain, /pemain/ID/buka, dan /pemain/ID/simpan
function layani(db, req, res, p) {
  const jawab = ({ kode, isi }) => res.writeHead(kode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(isi));
  if (!db) return jawab({ kode: 501, isi: { pesan: 'Penyimpanan di server tidak aktif.' } });
  const aman = (f) => { try { jawab(f()); } catch (e) { console.error('Simpanan:', e.message); jawab({ kode: 500, isi: { pesan: 'Server gagal menyimpan.' } }); } };
  const m = p.match(/^\/pemain(?:\/([0-9a-f-]{36})\/(buka|simpan))?$/);
  if (!m) return jawab({ kode: 404, isi: { pesan: 'Tidak ada.' } });
  if (req.method === 'GET' && !m[1]) return aman(() => db.daftar());
  if (req.method !== 'POST') return jawab({ kode: 405, isi: { pesan: 'Tidak bisa.' } });
  // wajib JSON: situs lain di browser yang sama tidak bisa mengirim ini tanpa izin CORS
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return jawab({ kode: 415, isi: { pesan: 'Harus JSON.' } });
  const potong = []; let n = 0, lebih = false;
  req.on('data', (c) => { n += c.length; if (n > MAKS_DATA) lebih = true; else potong.push(c); });
  req.on('end', () => {
    if (lebih) return jawab({ kode: 413, isi: { pesan: 'Data terlalu besar.' } });
    let b; try { b = JSON.parse(Buffer.concat(potong).toString('utf8')); } catch {}
    if (!b || typeof b !== 'object') return jawab({ kode: 400, isi: { pesan: 'Data tidak sah.' } });
    aman(() => !m[1] ? db.baru(b) : m[2] === 'buka' ? db.ambil(m[1]) : db.simpan(m[1], b));
  });
}
module.exports = { buka, layani };
