'use strict';
// Kendali: sentuhan, analog, tombol aksi, gerak tokoh, kamera, dan putaran utama.
{
const { K, $, PI, clamp, V, R, scene, cam, sun, TM, LAMP } = G, pl = G.pl;
G.tj = null; G.hold = null;   // tj: tujuan jalan (titik di tanah atau benda), hold: jari yang masih menekan
const semuaIT = () => (G.kini ? G.kini.IT.concat(G.IT_teman) : []);
const namaAksi = (i) => (i.a ? i.a() : '');

// ---- masukan
const ray = new THREE.Raycaster(), pln = new THREE.Plane(V(0, 1, 0), 0), nd = new THREE.Vector2(), tmp = V();
const tanah = (e) => { nd.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); ray.setFromCamera(nd, cam); const o = V(); if (!ray.ray.intersectPlane(pln, o) || o.distanceTo(pl.position) > 40) o.copy(ray.ray.direction).setY(0).normalize().multiplyScalar(12).add(pl.position); return o.setY(0); };
const layar = G.layar = (v, h = 0) => { tmp.set(v.x, v.y + h, v.z).project(cam); return { x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight, z: tmp.z }; };
function pilih(x, y) { let b = null, bd = 1; for (const i of semuaIT()) { if (!namaAksi(i)) continue; const s = layar(i.p, i.h || 0); if (s.z > 1) continue; const d = cam.position.distanceTo(i.p), rr = Math.max(34, i.s * innerHeight / (2 * Math.tan(cam.fov * PI / 360) * d)), k = Math.hypot(s.x - x, s.y - y) / rr; if (k < bd) { bd = k; b = i; } } return b; }
let pid = null; const cv = $('c');
const bebas = () => G.bermain && !G.masak && !G.panel && !G.terlelap;
// analog: hanya saat layar mendatar. Muncul di bawah jempol, di mana saja pada sisi kiri layar.
const mendatar = matchMedia('(orientation:landscape)'), AN = { x: 0, z: 0, id: null, cx: 0, cy: 0 }, JARI = 46; // JARI: jarak geser penuh (piksel)
function mulaiGerak() { const r = G.run; if (r && r.gerak == null) r.gerak = +r.t.toFixed(1); }
function geserAnalog(e) { let x = (e.clientX - AN.cx) / JARI, y = (e.clientY - AN.cy) / JARI; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } $('kenop').style.transform = `translate(${x * JARI}px,${y * JARI}px)`; const m = Math.min(1, n), v = m < .16 ? 0 : .35 + .65 * (m - .16) / .84; AN.x = v && x / m * v; AN.z = v && y / m * v; if (v) mulaiGerak(); }
function lepasAnalog() { AN.id = null; AN.x = AN.z = 0; $('kenop').style.transform = $('analog').style.transform = ''; $('analog').classList.remove('pegang'); }
function pegangAnalog(e) { lepasAnalog(); const b = $('analog').getBoundingClientRect(), r = b.width / 2; AN.id = e.pointerId; AN.cx = clamp(e.clientX, r + 6, innerWidth / 2); AN.cy = clamp(e.clientY, r + 6, innerHeight - r - 6); $('analog').style.transform = `translate(${AN.cx - b.left - r}px,${AN.cy - b.top - r}px)`; $('analog').classList.add('pegang'); geserAnalog(e); }
G.lepasAnalog = lepasAnalog;
mendatar.addEventListener('change', () => { lepasAnalog(); pid = null; G.tj = G.hold = null; });
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); cv.focus({ preventScroll: true }); if (!bebas()) return; G.bukaEmote(false);
  if (mendatar.matches) { if (AN.id == null && e.clientX < innerWidth / 2) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} pegangAnalog(e); } return; }
  if (pid != null) return; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) {}
  const i = G.taruh ? null : pilih(e.clientX, e.clientY); mulaiGerak();
  if (i) { G.tj = { it: i }; G.hold = null; cincin.position.set(i.p.x, .06, i.p.z); G.tone(440, .06, 'sine', .08); } else { G.hold = { e, t: 0 }; G.tj = { p: tanah(e) }; cincin.position.copy(G.tj.p).setY(.06); }
  cincin.k = 1;
});
cv.addEventListener('pointermove', (e) => { if (e.pointerId === AN.id) return geserAnalog(e); if (e.pointerId == pid && G.hold) G.hold.e = e; });
const lepas = (e) => { if (e.pointerId === AN.id) return lepasAnalog(); if (e.pointerId != pid) return; pid = null; if (G.hold && G.hold.t > .35) G.tj = null; G.hold = null; };
cv.addEventListener('pointerup', lepas); cv.addEventListener('pointercancel', lepas); addEventListener('contextmenu', (e) => e.preventDefault());
const KY = {};
G.lepasTombol = () => { for (const k in KY) delete KY[k]; };
addEventListener('keydown', (e) => { if (!bebas()) return; if (/^Arrow|^ $/.test(e.key)) e.preventDefault(); KY[e.key.toLowerCase()] = 1; if (e.key == ' ' && !e.repeat) lakukan(); });
addEventListener('keyup', (e) => delete KY[e.key.toLowerCase()]); addEventListener('blur', () => { G.lepasTombol(); lepasAnalog(); });
const cincin = new THREE.Mesh(new THREE.RingGeometry(.34, .5, 24), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, depthWrite: false })); cincin.rotation.x = -PI / 2; cincin.k = 0; scene.add(cincin);
function sentuh(i) { G.tj = null; pl.rotation.y = Math.atan2(i.p.x - pl.position.x, i.p.z - pl.position.z); G.catat(i.nm || i.k); i.f(); }

// ---- tombol aksi: mengikuti benda terdekat di depan pemain
const GB = {
  Petik: 'M4 11h16l-2 9H6zM7 11a5 6.500 0 0 1 10 0M9.500 14.500v2M14.500 14.500v2', Siram: 'M12 3q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11zM9.500 15q.5 2 2.500 2', 'Isi air': 'M12 3q6 7 6 11a6 6 0 0 1-12 0q0-4 6-11zM9.500 15q.5 2 2.500 2',
  Tanam: 'M12 20v-9M12 12q-7 0-7-6 7 0 7 6M12 14q0-6 7-6 0 6-7 6M6 20h12', Goyang: 'M12 21v-7M12 14a5.500 5.500 0 1 1 0-11 5.500 5.500 0 0 1 0 11M3 6q-2 3 0 6M21 6q2 3 0 6',
  Bicara: 'M4 5h16v11h-9l-4 4v-4H4zM8.500 10.500h.1M12 10.500h.1M15.500 10.500h.1', Elus: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',
  Ikut: 'M5 21V4M5 5h13l-3 4 3 4H5', Nyalakan: 'M12 3q5 5 5 10a5 5 0 0 1-10 0q0-3 2-5 1 2 2 2 2-3 1-7', Terbangkan: 'M12 2l6 7-6 8-6-8zM12 2v15M6 9h12M12 17q3 2 0 5',
  Gali: 'M12 3v11M9 3h6M8 13h8v3q-1 4-4 5-3-1-4-5z', Bangun: 'M3 20h18M5 20v-7l7-6 7 6v7M9 20v-5h6v5M15 4l5 5', Rakit: 'M3 9h18v4H3zM6 13v8M18 13v8M8 9l3-5 4 3',
  Palu: 'M7 4h10v5H7zM7 5Q4 5 3 8M12 9v12', Kapak: 'M6 21L15 7M12 5l7 3-3 6-7-3z', Tebang: 'M6 21L15 7M12 5l7 3-3 6-7-3z', Pungut: 'M4 11h16l-2 9H6zM7 11a5 6.500 0 0 1 10 0M9.500 14.500v2M14.500 14.500v2',
  Pancing: 'M5 20L17 4M17 4v8a3 3 0 0 1-6 0', Berendam: 'M3 16q3-3 6 0t6 0 6 0M3 20q3-3 6 0t6 0 6 0M9 11q-2-2 0-4t0-4M15 11q-2-2 0-4t0-4', Masuk: 'M5 21V9a7 7 0 0 1 14 0v12M5 21h14M12 13v4', Naik: 'M8 21V3M16 21V3M8 7h8M8 12h8M8 17h8M12 1l-2 2M12 1l2 2', Turun: 'M8 21V3M16 21V3M8 7h8M8 12h8M8 17h8', Tarik: 'M12 20V5M6 11l6-6 6 6', Tunggu: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 8v4l3 2', Cangkul: 'M6 21L16 6M12 4q7-1 9 5-6 0-9-5', Sabit: 'M5 21l5-7M10 14Q5 5 18 4q-4 4-2 10',
  Keluar: 'M13 4H5v16h8M10 12h10M16 8l4 4-4 4', Tidur: 'M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 9a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3',
  Kirim: 'M4 9h16v11H4zM4 9l3-5h10l3 5M12 12v5M9.500 14.500l2.500 2.500 2.500-2.500', Taruh: 'M12 3v10M8 9.500l4 4 4-4M4 16v4h16v-4', Angkat: 'M12 14V4M8 7.500l4-4 4 4M4 16v4h16v-4',
  Pakan: 'M12 21V9M12 9q-3-2 0-6 3 4 0 6M12 14q-5 0-5-5 5 0 5 5M12 14q5 0 5-5-5 0-5 5M12 19q-5 0-5-5 5 0 5 5M12 19q5 0 5-5-5 0-5 5',
  Rumah: 'M3 12l9-8 9 8M6 10v10h12V10M10 20v-6h4v6', Lihat: 'M2 12q10-13 20 0-10 13-20 0zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4',
  Tos: 'M8 13V5.500a1.500 1.500 0 0 1 3 0V11M11 4.500a1.500 1.500 0 0 1 3 0V11M14 6.500a1.500 1.500 0 0 1 3 0V15a6 6 0 0 1-6 6c-3 0-4-1.500-6.500-5.500a1.500 1.500 0 0 1 2.500-1.500L8 15',
};
let sasaran = null, cekAksi = 0, aksiKini = null;
const bidik = new THREE.Mesh(new THREE.RingGeometry(.62, .74, 32), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .95, depthWrite: false })); bidik.rotation.x = -PI / 2; bidik.visible = false; scene.add(bidik);
function cariSasaran() {
  let b = null, bs = 1e9;
  for (const i of semuaIT()) {
    const x = i.p.x - pl.position.x, z = i.p.z - pl.position.z, n = Math.hypot(x, z); if (n > i.r + .45 || !namaAksi(i)) continue;
    let a = Math.atan2(x, z) - pl.rotation.y; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    // yang di depan didahulukan; teman paling akhir; sasaran lama sedikit diutamakan supaya tidak berkedip
    const s = n + a * .45 + (i.k.startsWith('teman-') ? 1.2 : 0) - (i === sasaran ? .25 : 0); if (s < bs) { bs = s; b = i; }
  }
  return b;
}
function segarAksi(d) {
  cekAksi -= d;
  if (cekAksi < 0) {
    cekAksi = .08; const boleh = G.bermain && !G.panel && !G.terlelap; sasaran = boleh && !G.taruh ? cariSasaran() : null;
    const n = !boleh ? null : G.taruh ? (G.taruh.j < 0 ? 'Angkat' : 'Taruh') : sasaran ? namaAksi(sasaran) : '';
    if (n !== aksiKini && n != null) { aksiKini = n; const b = $('aksi'); b.classList.toggle('kosong', !n); b.setAttribute('aria-label', n || 'Belum ada yang bisa disentuh'); b.firstElementChild.firstElementChild.setAttribute('d', GB[n] || 'M12 11a1 1 0 1 1 0 2 1 1 0 0 1 0-2'); b.lastElementChild.textContent = n; }
  }
  bidik.visible = !!sasaran && G.bermain;
  if (sasaran) { const s = sasaran.k == 'rumahku' ? 1.3 : sasaran.k == 'sumur' ? 2.6 : 1; bidik.position.set(sasaran.p.x, sasaran.petak ? .16 : .07, sasaran.p.z); bidik.scale.setScalar(s * (1 + Math.sin(G.t * 5) * .05)); }
}
function lakukan() { if (!bebas()) return; if (G.taruh) return G.taruhSini(); const i = cariSasaran(); if (!i) { G.tone(200, .1, 'triangle', .08); return; } G.tj = G.hold = null; sentuh(i); cekAksi = 0; }
// pointerdown, bukan click: jempol kanan harus jalan walau jempol kiri masih memegang analog
const tekan = G.tekan = (b, f) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); f(); }); b.addEventListener('click', (e) => { if (!e.detail) f(); }); };
tekan($('aksi'), lakukan); tekan($('senyum'), () => G.bukaEmote(!$('emo').classList.contains('buka')));

// ---- putaran utama
// Tingkat mutu, dari paling bagus ke paling ringan: [G.mutu, ketajaman layar]. Tekstur dan bentuk benda sama di semua tingkat.
const TINGKAT = [[2, 1.5], [1, 1.5], [1, 1.15], [0, 1]], LANCAR = 1 / 45; // LANCAR: rata-rata lama bingkai yang masih dianggap lancar (detik)
const simpanTingkat = (v) => G.tulisL('desa-mutu', { v, kapan: Date.now() });
// tingkat yang cocok diingat seminggu, supaya permainan berikutnya langsung lancar; setelah itu dicoba lagi dari atas
const ingat = G.baca('desa-mutu'); let tingkat = ingat && Date.now() - ingat.kapan < 7 * 864e5 ? G.bul(ingat.v, 0, TINGKAT.length - 1) : 0;
function pakaiTingkat(v) {
  tingkat = v; G.mutu = TINGKAT[v][0]; const b = G.mutu > 0;
  if (R.shadowMap.enabled != b) { R.shadowMap.enabled = b; TM.needsUpdate = LAMP.needsUpdate = true; }
  size();
}
// Tiap 2 detik bermain, rata-rata lama bingkai dinilai. Kalau dua kali berturut-turut berat, mutu turun satu tingkat.
// Kalau sudah paling ringan tetapi tidak lebih cepat, berarti layarnya yang dibatasi (mode hemat baterai): mutu dikembalikan.
const UK = { n: 0, t: 0, berat: 0, awal: 0, dari: 0, kunci: false };
function nilaiLancar(raw) {
  if (UK.kunci || !G.bermain || G.panel || G.terlelap || G.sedangPindah() || raw > .25) { UK.n = UK.t = 0; return; }
  UK.n++; UK.t += raw; if (UK.t < 2) return;
  const r = UK.t / UK.n; UK.n = UK.t = 0; if (r < LANCAR) { UK.berat = 0; return; }
  if (++UK.berat < 2) return; UK.berat = 0;
  if (tingkat == TINGKAT.length - 1) { UK.kunci = true; if (UK.awal && r > UK.awal * .9) { pakaiTingkat(UK.dari); simpanTingkat(UK.dari); } return; }
  if (!UK.awal) { UK.awal = r; UK.dari = tingkat; }
  pakaiTingkat(tingkat + 1); simpanTingkat(tingkat);
}
const size = () => { const pr = Math.min(devicePixelRatio || 1, TINGKAT[tingkat][1]); R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 56 : 44; cam.updateProjectionMatrix(); };
addEventListener('resize', size); pakaiTingkat(tingkat);
const look = V(0, 1, 0), cp = V(), cl = V(); let last = performance.now(), macet = 0;
function langkah(d) {
  G.t += d; let sx = 0, sz = 0; const JALAN = K.JALAN * (G.naik ? K.LAJU_KUDA : 1), run = G.run;
  const kx = (KY.arrowright || KY.d ? 1 : 0) - (KY.arrowleft || KY.a ? 1 : 0), kz = (KY.arrowdown || KY.s ? 1 : 0) - (KY.arrowup || KY.w ? 1 : 0);
  if (G.bermain && run) run.t += d;
  if (G.bermain && !G.terlelap && !G.sedangPindah()) {
    if (G.hold) { G.hold.t += d; if (G.hold.t > .2) G.tj = { p: tanah(G.hold.e) }; }
    if (kx || kz) { G.tj = null; const n = Math.hypot(kx, kz); sx = kx / n; sz = kz / n; mulaiGerak(); }
    else if (AN.x || AN.z) { G.tj = null; sx = AN.x; sz = AN.z; }
    else if (G.tj) { const tj = G.tj, g = tj.it ? tj.it.p : tj.p, x = g.x - pl.position.x, z = g.z - pl.position.z, n = Math.hypot(x, z); if (tj.it && n < tj.it.r) sentuh(tj.it); else if (!tj.it && n < .15) G.tj = null; else { sx = x / n; sz = z / n; const k = Math.min(1, n / .5); sx *= k; sz *= k; } }
  }
  const px = pl.position.x, pz = pl.position.z;
  if (sx || sz) {
    pl.position.x += sx * JALAN * d; pl.position.z += sz * JALAN * d; G.dorong(pl.position, .4);
    // menggeser ke samping kalau menabrak lurus
    const mv = Math.hypot(pl.position.x - px, pl.position.z - pz);
    if (mv < JALAN * d * .35 * Math.hypot(sx, sz)) { macet += d; const s = macet > 1.2 ? -1 : 1; pl.position.x += -sz * s * JALAN * d * .8; pl.position.z += sx * s * JALAN * d * .8; G.dorong(pl.position, .4); if (macet > 2.6 && G.tj) { const i = G.tj.it; G.tj = null; macet = 0; if (i && Math.hypot(i.p.x - pl.position.x, i.p.z - pl.position.z) < i.r + 1.4) sentuh(i); } }
    else macet = Math.max(0, macet - d * .5);
    const a = Math.atan2(sx, sz); let da = a - pl.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); pl.rotation.y += da * Math.min(1, d * 12); if (run) run.j += mv;
  }
  G.gerak(G.badan, JALAN * Math.hypot(sx, sz), d); G.tikKuda(JALAN * Math.hypot(sx, sz)); segarAksi(d);
  G.gerakTeman(d); G.tikArea(d); G.tikJatuh(d); G.tikPartikel(d); G.tikWaktu(d); G.tikHarapan(d); G.tikHUD(d);
  cincin.k = Math.max(0, cincin.k - d * 1.6); cincin.material.opacity = cincin.k; cincin.scale.setScalar(1.6 - cincin.k * .6);
  G.musik(d);
}
G.kamera = function (d, j) {
  const po = cam.aspect < 1;
  if (!G.bermain) { pl.rotation.y = Math.sin(G.t * .7) * .45; if (po) { cp.set(pl.position.x, 2.1, pl.position.z + 6.6); cl.set(pl.position.x, .05, pl.position.z); } else { const x = pl.position.x + 1.75 * Math.min(1.4, cam.aspect / 1.9); cp.set(x, 1.7, pl.position.z + 5.2); cl.set(x, 1.1, pl.position.z); } }
  else { const k = po ? 1.18 : 1; cp.set(pl.position.x, K.KAMERA.y * k, pl.position.z + K.KAMERA.z * k); cl.set(pl.position.x, 1.1, pl.position.z - 1.6); }
  const a = j ? 1 : 1 - Math.exp(-d * (G.bermain ? 4.5 : 6)); cam.position.lerp(cp, a); look.lerp(cl, a); cam.lookAt(look); sun.position.copy(G.arahSurya).add(look).setY(G.arahSurya.y); sun.target.position.copy(look);
};
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000;
  if (raw < .0095) return; // layar 120 Hz: cukup 60 gambar per detik, supaya HP tidak panas dan baterai awet
  last = now; G.kirim(); if (G.masak) return;
  const n = window.CEPAT || 1, d = clamp(raw, 0, .05); for (let k = 0; k < n; k++) langkah(d); G.kamera(d);
  const sp = G.sp;
  if (sp) { sp.t -= d; const s = layar(sp.o.position, sp.o === pl ? 2.35 : sp.o.userData.tinggi || 1.3); $('sapa').style.left = clamp(s.x, 120, innerWidth - 120) + 'px'; $('sapa').style.top = clamp(s.y, 120, innerHeight) + 'px'; if (sp.t < 0) { G.sp = null; $('sapa').hidden = true; } }
  G.gambar(d * n);
  nilaiLancar(raw);
}
G.mulaiPutaran = () => requestAnimationFrame(frame);
G.lihatUji = () => ({ sasaran: sasaran && sasaran.k, aksi: aksiKini, an: { ...AN }, tj: !!G.tj, tingkat });
}
