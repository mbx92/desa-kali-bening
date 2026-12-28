'use strict';
// Alur: pilih pemain, layar awal, mulai dan berhenti bermain, catatan untuk orang tua.
{
const { $, S, bul, baca, tulisL } = G, pl = G.pl, gaya = G.gaya;
const AWAL = { x: -18, z: -9.5 };   // di depan rumah

function bersih() { G.naikKuda(false); G.tutup(); G.selesaiTaruh(); G.bersihJatuh(); G.bukaEmote(false); G.tj = G.hold = null; G.lepasAnalog(); }
function begin() {
  if (G.rapikanGaya()) G.dandan();
  G.bermain = true; G.baruMasuk = true; setTimeout(() => { G.baruMasuk = false; }, 8000);
  bersih(); G.pindah('ladang', AWAL.x, AWAL.z, { cepat: true }); G.tampilHUD(true);
  G.run = { at: Date.now(), t: 0, j: 0, gerak: null, s: {} }; G.runs.push(G.run);
  $('start').hidden = true; $('home').hidden = $('snd').hidden = false;
  G.ubah(); G.tone(520, .1, 'triangle');
  setTimeout(() => G.bermain && S.hari === G.jam.hari && G.sapa(G.badan, S.petak.some((a) => a[1] >= 0) ? 'Ayo rawat ladangku!' : S.bangun && S.bangun.t == 1 ? 'Ini tendaku. Tanam benih, lalu kumpulkan batu dan kayu untuk membangun rumah!' : 'Cangkul tanahnya, tanam benih, lalu siram. Ayo!'), 900);
}
function home() {
  if (G.run) G.simpanRun(); if (G.P) G.kirimSimpan(G.P); $('luring').hidden = true;
  G.bangun(true); G.bermain = false; bersih(); G.tampilHUD(false); G.run = null;
  G.pindah('ladang', AWAL.x, AWAL.z, { cepat: true, ry: 0 }); G.kirim(true); G.kirimLadang();
  $('start').hidden = false; $('home').hidden = $('snd').hidden = true;
  G.ucap('');
}
setInterval(() => G.run && G.simpanRun(), 5000);

// ---- pilih pemain
const info = (x) => { $('pinfo').textContent = x; $('pinfo').hidden = !x; };
function tampilAwal(pilih) { $('pilih').hidden = !pilih; $('siap').hidden = pilih; $('ganti').hidden = G.lokal || pilih; }
let gayaUbah = false;
function pakaiPemain(a) { G.P = { id: a.id, nama: a.nama, sesi: null, urut: 0, kotor: false }; gayaUbah = false; if (a.gaya) Object.assign(gaya, G.bacaGaya(a.gaya)); G.dandan(); G.isiBawa(); tulisL('desa-pemain', a.id); $('halo').textContent = `Halo, ${a.nama}! Dandani tokohmu, lalu main.`; info(''); tampilAwal(false); }
async function daftarPemain(otomatis) {
  try {
    const xs = await G.api('/pemain'), ini = otomatis && xs.find((a) => a.id === baca('desa-pemain')); if (ini) return pakaiPemain(ini);
    tampilAwal(true);
    const kartu = (gb, n, x, f) => { const b = document.createElement('button'), i = document.createElement(gb ? 'img' : 'i'), t = document.createElement('b'), k = document.createElement('span'); if (gb) { i.src = gb; i.alt = ''; } else i.textContent = '+'; t.textContent = n; k.textContent = x; b.append(i, t, k); b.onclick = f; return b; };
    $('daftar').replaceChildren(...xs.map((a) => kartu(G.IKON[G.ikonWajah(G.bacaGaya(a.gaya))], a.nama, `Level ${G.levelDari(bul(a.exp, 0, 999999)).l} · ${bul(a.koin, 0, 999999, 30)} koin`, () => pakaiPemain(a))), kartu('', 'Pemain baru', '', () => { $('baru').hidden = false; $('nama').focus(); }));
    $('baru').hidden = xs.length > 0; info('');
  } catch (e) {
    if (e.kode == 501 || e.kode == 404) { G.lokal = true; $('halo').textContent = 'Dandani tokohmu, lalu mulai bertani di desa.'; return tampilAwal(false); }
    tampilAwal(true); info(e.message); clearTimeout(daftarPemain.t); daftarPemain.t = setTimeout(() => !G.bermain && !G.P && daftarPemain(otomatis), 4000);
  }
}
$('baru').onsubmit = async (e) => {
  e.preventDefault(); const b = $('baru').querySelector('button'); if (b.disabled) return; b.disabled = true;
  try {
    // progres lama di perangkat ini (sebelum ada database) ikut pindah ke pemain pertama yang dibuat
    const lama = baca('desa-lahan'); G.muatS(lama); G.rapikanGaya(); const a = await G.api('/pemain', { nama: $('nama').value, data: { ...S, gaya } });
    if (lama) { tulisL('desa-lahan-lama', lama); tulisL('desa-lahan', null); } $('nama').value = ''; $('nama').blur(); pakaiPemain({ ...a, gaya });
  } catch (e) { info(e.message); }
  b.disabled = false;
};
$('ganti').onclick = () => { G.P = null; daftarPemain(false); };
G.terambil = function (x) { if (G.masak) $('mhome').click(); home(); G.P = null; daftarPemain(false).then(() => info(x)); };
let membuka = false;
$('mulai').onclick = async () => {
  if (G.lokal) return begin(); if (membuka || !G.P) return; membuka = true; info(''); const p = G.P;
  try {
    const r = await G.api(`/pemain/${p.id}/buka`, {}), c = baca('desa-salinan-' + p.id), d = c && c.sesi === r.sesiLama && c.urut > r.urutLama ? c.data : r.data; if (G.P !== p) return;
    G.muatS(d); if (!gayaUbah && d.gaya) Object.assign(gaya, G.bacaGaya(d.gaya)); gayaUbah = false; G.dandan(); p.sesi = r.sesi; p.urut = 0; begin();
  } catch (e) { info(e.message); if (e.kode == 404) { G.P = null; daftarPemain(false).then(() => info(e.message)); } }
  finally { membuka = false; }
};
document.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { const k = b.dataset.d; gaya[k] = (gaya[k] + 1) % { rambut: 4, kulit: 4, baju: 5, topi: 4 }[k]; if (k == 'topi') gaya.kepala = ''; gayaUbah = true; G.dandan(); G.isiBawa(); G.lompat(); G.kirim(true); G.tone(440, .1, 'triangle', .16, 660); });
$('home').onclick = home;
$('snd').onclick = () => { window.SUARA = !window.SUARA; $('wav').setAttribute('d', window.SUARA ? 'M17 9q3 3 0 6' : 'M17 9l5 6M22 9l-5 6'); if (!window.SUARA) G.ucap(''); };

// ---- catatan untuk orang tua
const ringkas = () => { const runs = G.runs; if (!runs.length) return null; const r = runs.reduce((x, y) => (y.t >= x.t ? y : x)), mn = (s) => Math.floor(s / 60) + ' mnt ' + Math.round(s % 60) + ' dtk', top = Object.entries(r.s).sort((x, y) => y[1] - x[1]); return { n: runs.length, b: [['Main terlama', mn(r.t)], ['Mulai bergerak setelah', r.gerak == null ? 'belum' : r.gerak + ' dtk'], ['Hal berbeda yang dicoba', top.length], ['Jarak jalan', Math.round(r.j) + ' m'], ['Paling disukai', top.slice(0, 3).map((x) => x[0] + ' ' + x[1] + 'x').join(', ') || 'belum ada'], ...(r.bersama ? [['Main bersama', mn(r.bersama) + ', ' + (r.maks || 1) + ' teman']] : [])] }; };
$('toNote').onclick = () => { const x = ringkas(); $('log').innerHTML = x ? `<h3>Main ${x.n} kali</h3><table>${x.b.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` : '<p>Belum ada permainan. Catatan muncul setelah anak bermain di HP ini.</p>'; $('copy').textContent = 'Salin catatan'; $('note').hidden = false; };
$('close').onclick = () => { $('note').hidden = true; };
$('copy').onclick = () => { const c = ringkas(), x = c ? `Main ${c.n}x\n` + c.b.map((r) => `- ${r[0]}: ${r[1]}`).join('\n') : 'Belum ada permainan'; Promise.resolve().then(() => { if (navigator.clipboard) return navigator.clipboard.writeText(x); const a = document.createElement('textarea'); a.value = x; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw 0; }).then(() => { $('copy').textContent = 'Tersalin'; }, () => { $('copy').textContent = 'Gagal menyalin'; }); };

// ---- mulai
G.bermain = false; G.pindah('ladang', AWAL.x, AWAL.z, { cepat: true, ry: 0 }); G.kamera(0, true); G.mulaiPutaran();
daftarPemain(true);
// ---- pasang sebagai aplikasi. Browser hanya menawarkannya lewat HTTPS atau localhost; di iPhone lewat Bagikan > Tambah ke Layar Utama.
let pasangEv = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pasangEv = e; $('pasang').hidden = false; });
addEventListener('appinstalled', () => { pasangEv = null; $('pasang').hidden = true; });
$('pasang').onclick = () => { if (!pasangEv) return; pasangEv.prompt(); pasangEv = null; $('pasang').hidden = true; };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
// hanya untuk uji
window.__desa = { G, lihat: () => ({ bermain: G.bermain, area: G.areaKu(), x: pl.position.x, z: pl.position.z, jam: { ...G.jam, pukul: G.pukul() }, S, P: G.P, lokal: G.lokal, panel: G.panel, tidur: G.terlelap, teman: [...G.teman.values()].map((a) => ({ nama: a.nama, area: a.area, x: a.x, z: a.z, ladang: !!a.ladang })), ...G.lihatUji() }), titik: (k) => { const i = G.kini.IT.find((i) => i.k == k), s = G.layar(i.p, i.h || 0); return [s.x, s.y]; } };
}
