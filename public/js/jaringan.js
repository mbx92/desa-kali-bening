'use strict';
// Main bersama. Tiap perangkat menyiarkan posisi tokohnya ('desa') dan ringkasan ladangnya ('ladang').
// Jam desa dan proyek gotong royong datang dari server. Teman hanya terlihat kalau berada di area yang sama.
{
const { K, $, PI, rnd, V, scene, buang, S, JB, BARANG, num, bul, larik } = G, pl = G.pl;
let room = null, seq = 0, ek = [0, 0, ''], kirimT = 0, kirimS = '', ladangS = null;
const teman = G.teman = new Map(); G.IT_teman = []; G.room = null;
G.aku = () => { const p = room && room.peers().find((p) => p.sameTab); return p ? p.peer : 'a'; };
G.kirim = function (paksa) {
  if (!room) return; const n = performance.now(); if (!paksa && n - kirimT < 90) return; const r2 = (v) => Math.round(v * 100) / 100, g = G.gaya;
  const d = G.bermain ? { a: G.areaKu(), x: r2(pl.position.x), z: r2(pl.position.z), r: r2(pl.rotation.y), g: [g.rambut, g.kulit, g.baju, g.topi, ...Object.keys(G.TEMPAT).map((t) => g[t])], nm: (G.P && G.P.nama) || '', v: G.level(), k: G.isiKeranjang(), b: G.kini && G.kini.id == 'ladang' ? 1 : 0, m: G.masak ? 1 : 0, t: G.terlelap ? 1 : 0, q: G.naik ? 1 : 0, e: ek } : null, s = JSON.stringify(d);
  if (s === kirimS) return; kirimS = s; kirimT = n; room.presence({ desa: d && JSON.parse(s) }).catch(() => {});
};
// ringkasan ladang hanya dikirim kalau berubah
G.kirimLadang = function () { if (!room) return; const o = G.bermain ? G.ringkasLadang() : null, s = JSON.stringify(o); if (s === ladangS) return; ladangS = s; room.presence({ ladang: o }).catch(() => {}); };
// 1 lambai, 2 joget, 3 hati, 4 tos dengan teman, 5 menyentuh benda, 6 bantu siram, 7 bantu elus, 8 memberi barang
G.aksi = (k, arg = '') => { ek = [++seq, k, arg]; G.kirim(true); };
function tampil(o, k) {
  const u = o.userData, at = o.parent.position.clone();
  if (k == 1) { u.lambai = 1.8; G.tone(660, .12, 'triangle', .12, 880); }
  if (k == 2) { u.joget = 2.6; [392, 494, 587, 494].forEach((f, i) => setTimeout(() => G.tone(f, .16, 'triangle', .12), i * 150)); }
  if (k == 3) { G.puff(at.add(V(0, 2.2, 0)), 10, '#FF6F91', 1); G.tone(784, .25, 'sine', .14); }
  if (k == 4) { u.lompat = 1; u.lambai = .7; G.puff(at.add(V(0, 1.8, 0)), 14, '#FFC94A'); G.nyanyi(); }
}
G.tampil = tampil;
function perbarui(ps) {
  const ada = new Set(), sini = G.areaKu();
  for (const p of ps) {
    const d = p.presence && p.presence.desa; if (p.sameTab || p.kind != 'viewer' || !d || typeof d != 'object') continue;
    if (teman.size >= 7 && !teman.has(p.peer)) continue; ada.add(p.peer); let a = teman.get(p.peer);
    const g = Array.isArray(d.g) ? d.g : [], gy = { rambut: num(g[0], 0, 3) | 0, kulit: num(g[1], 0, 3) | 0, baju: num(g[2], 0, 4) | 0, topi: num(g[3], 0, 3) | 0, ...Object.fromEntries(Object.keys(G.TEMPAT).map((t, i) => [t, G.kosmetik(t, g[4 + i]) ? g[4 + i] : ''])) }, gs = JSON.stringify(gy), area = String(d.a || '').slice(0, 40);
    if (!a) {
      a = { peer: p.peer, o: new THREE.Group(), b: new THREE.Group(), k: 0, e: null, sp: 0, area: '' }; a.o.add(a.b); scene.add(a.o);
      a.it = { k: 'teman-' + p.peer, nm: 'tos teman', p: a.o.position, h: 1, r: 1.5, s: 1.1, a: () => (a.tampak ? 'Tos' : ''), f() { tampil(G.badan, 4); tampil(a.bd, 4); G.aksi(4, p.peer); } }; G.IT_teman.push(a.it);
      a.ic = document.createElement('div'); a.ic.className = 'tm'; a.ic.hidden = true; document.body.append(a.ic); teman.set(p.peer, a);
      if (G.bermain) G.nyanyi();
    }
    if (a.gs != gs) { a.gs = gs; a.gy = gy; if (a.bd) { a.o.remove(a.bd); buang(a.bd); } a.bd = G.rupa(gy); a.o.add(a.bd); a.ic.style.background = G.BAJU[gy.baju]; a.k = null; }
    a.nama = String(d.nm || '').slice(0, 14); a.x = num(d.x, -40, 40); a.z = num(d.z, -40, 40); a.r = num(d.r, -50, 50); a.m = !!d.m; a.tidur = !!d.t; a.level = bul(d.v, 0, G.MAKS_LEVEL);
    if (area !== a.area) { a.area = area; a.o.position.set(a.x, 0, a.z); if (G.bermain && area === sini && area) setTimeout(() => teman.has(p.peer) && G.bermain && !G.masak && G.sapa(G.badan, `${a.nama || 'Temanku'} datang!`), 300); }
    a.tampak = !!area && area === sini;
    if (!!d.q !== !!a.kuda) { if (a.kuda) { a.o.remove(a.kuda); buang(a.kuda); a.kuda = null; } else { a.kuda = G.kuda(); a.kuda.scale.setScalar(1.3); a.o.add(a.kuda); } }
    a.bd.userData.naik = a.kuda ? 1 : 0;
    const ls = JSON.stringify(p.presence.ladang || null); if (ls !== a.ls) { a.ls = ls; a.ladang = G.bacaLadang(p.presence.ladang); if (G.pemilik === p.peer) { G.segarLadang(); if (G.kini.def.ruang && G.kini.def.segar) G.kini.def.segar(); } }
    const isi = larik(d.k, 3).map((v) => bul(v, 0, JB.length - 1)), k = isi.join() + (d.b ? 'b' : ''); if (k != a.k) { a.k = k; G.muat(a.b, a.bd, isi, d.b ? 1 : 0); }
    const e = Array.isArray(d.e) ? d.e : [0, 0, ''];
    if (a.e != null && e[0] != a.e && G.bermain && !G.masak) {
      const kk = e[1], arg = String(e[2] || ''), [ke, isi2] = arg.split(':');
      if (kk == 5) { if (a.tampak && G.kini) { const i = G.kini.IT.find((i) => i.k === arg); if (i && i.ef) i.ef(); } }
      else if (kk == 6 || kk == 7) { if (ke === G.aku()) G.bantuan(kk, +isi2); }
      else if (kk == 8) { if (ke === G.aku() && BARANG[isi2]) { G.dapat(isi2); G.ubah(); G.nyanyi(); G.lompat(); G.sapa(G.badan, `Dapat ${BARANG[isi2].n.toLowerCase()} dari ${a.nama || 'teman'}!`); } }
      else if (a.tampak) { tampil(a.bd, kk); if (kk == 4 && arg === G.aku()) tampil(G.badan, 4); }
    }
    a.e = e[0];
  }
  for (const [k, a] of teman) if (!ada.has(k)) { scene.remove(a.o); buang(a.o); a.ic.remove(); G.IT_teman.splice(G.IT_teman.indexOf(a.it), 1); teman.delete(k); }
  // pemilik ladang yang sedang dikunjungi sudah keluar: kembali ke desa
  if (G.bermain && G.pemilik && !(teman.get(G.pemilik) || {}).ladang) G.pindah('desa', -25.5, 0, { ry: PI / 2, pesan: 'Temanku sudah pulang, jadi aku kembali ke desa.' });
  if (G.terlelap) $('tidurInfo').textContent = teman.size ? 'Menunggu semua teman tidur atau pagi tiba.' : 'Selamat tidur…';
  status(); if (G.bermain) G.segarHUD();
}
G.gerakTeman = function (d) {
  const sini = G.areaKu();
  for (const a of teman.values()) {
    a.tampak = !!a.area && a.area === sini;
    const o = a.o.position, x = a.x - o.x, z = a.z - o.z, n = Math.hypot(x, z); a.sp += ((n > .06 ? K.JALAN : 0) - a.sp) * Math.min(1, d * 10);
    if (n > 5) { o.x = a.x; o.z = a.z; } else { const k = Math.min(1, d * 9); o.x += x * k; o.z += z * k; }
    let da = a.r - a.o.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); a.o.rotation.y += da * Math.min(1, d * 10); G.gerak(a.bd, a.sp, d);
    o.y += ((a.tampak ? G.tinggi(o.x, o.z) : 0) - o.y) * Math.min(1, d * 14);   // naik ke atas jembatan atau dermaga
    a.o.visible = G.bermain && a.tampak;
    if (a.o.visible && (a.m || a.tidur) && Math.random() < d * 3) G.part(o.x, 2.3, o.z, rnd(-.2, .2), .8, 0, 1, '#FFFFFF', 1, -.3);
    // teman di luar layar ditandai bulatan di tepi layar
    const s = a.o.visible && !G.masak ? G.layar(o, 1) : null, m = 30, luar = s && (s.x < 0 || s.x > innerWidth || s.y < 0 || s.y > innerHeight || s.z > 1); a.ic.hidden = !luar;
    if (luar) { const r = Math.atan2(o.z - pl.position.z, o.x - pl.position.x), k = Math.min((innerWidth / 2 - m) / Math.abs(Math.cos(r) || .01), (innerHeight / 2 - m - 44) / Math.abs(Math.sin(r) || .01)); a.ic.style.transform = `translate(${innerWidth / 2 + Math.cos(r) * k - 22}px,${innerHeight / 2 + Math.sin(r) * k - 22}px)`; }
  }
  cincinku.visible = G.bermain && [...teman.values()].some((a) => a.tampak); cincinku.position.set(pl.position.x, .05, pl.position.z);
  const run = G.run; if (run && teman.size) { run.bersama = (run.bersama || 0) + d; run.maks = Math.max(run.maks || 0, teman.size); }
};
const cincinku = new THREE.Mesh(new THREE.RingGeometry(.5, .62, 28), new THREE.MeshBasicMaterial({ color: '#FFC94A', depthWrite: false })); cincinku.rotation.x = -PI / 2; scene.add(cincinku);
// teman terdekat yang bisa diberi barang
G.temanDekat = () => { let b = null, bd = 3.5; for (const a of teman.values()) { if (!a.tampak) continue; const n = Math.hypot(a.o.position.x - pl.position.x, a.o.position.z - pl.position.z); if (n < bd) { bd = n; b = a; } } return b; };
G.beri = function (a, k) { if (!teman.has(a.peer) || !a.tampak || S.tas[k] < 1 || Math.hypot(a.o.position.x - pl.position.x, a.o.position.z - pl.position.z) > 6) return false; S.tas[k]--; G.aksi(8, a.peer + ':' + k); G.tone(660, .15, 'triangle', .14, 880); G.catat('memberi barang'); G.ubah(); return true; };

let hub = 'tunggu';
function status() { const n = teman.size; $('stat').textContent = hub == 'ya' ? (n ? `${n} teman sedang bermain. Ayo menyusul!` : 'Main bersama siap. Menunggu teman.') : hub == 'tunggu' ? 'Menyambungkan main bersama…' : 'Main bersama tidak tersambung. Kamu tetap bisa main sendiri.'; $('stat').className = hub == 'ya' ? 'ok' : ''; }
document.querySelectorAll('[data-e]').forEach((b) => G.tekan(b, () => { const k = +b.dataset.e; G.bukaEmote(false); tampil(G.badan, k); G.aksi(k); G.catat(['', 'melambai', 'joget', 'kirim hati'][k]); }));
status();
(async () => {
  let r = null; try { r = window.claude && window.claude.use ? await window.claude.use('room') : null; } catch (e) {}
  if (!r) { hub = 'tidak'; G.jamMandiri(); return status(); }
  room = G.room = r;
  r.onDunia((m) => { if (m.jam) G.terimaJam(m.jam); if (m.proyek) G.terimaProyek(m.proyek); });
  r.onPeers((c) => perbarui(c.peers));
  // kalau server tidak mengirim jam (versi lama), jam berjalan di perangkat ini
  let tm; r.onConnection((y) => { clearTimeout(tm); if (y) { hub = 'ya'; kirimS = ''; ladangS = null; G.kirim(true); G.kirimLadang(); status(); setTimeout(() => { if (!G.jam.tahu) G.jamMandiri(); }, 3000); } else tm = setTimeout(() => { hub = 'tidak'; perbarui([]); status(); G.jamMandiri(); }, 2500); });
})();
}
