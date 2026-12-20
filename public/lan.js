// Penghubung LAN: menyediakan "room" lewat WebSocket ke server.js.
// room.presence(x) menyiarkan keadaan pemain ini, room.onDunia(f) menerima jam dan proyek desa.
{
let ws, aku = '', siap = false, saya = {}, coba = 0, snap = [];
const P = new Map(), fp = [], fc = [], fd = [];
const buat = () => { snap = [...P].map(([p, d]) => ({ peer: p, kind: 'viewer', sameTab: p === aku, presence: d })); for (const f of fp) f({ peers: snap }); };
const ganti = (y) => { siap = y; for (const f of fc) f(y); };
// kiriman sebagian: hanya kunci yang berubah, null berarti dihapus
const gabung = (a, b) => { const o = { ...a }; for (const k in b) if (b[k] === null) delete o[k]; else o[k] = b[k]; return o; };
function sambung() {
  ws = new WebSocket((location.protocol == 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.jam || m.proyek) for (const f of fd) f(m);
    if (m.me) { P.clear(); aku = m.me; P.set(aku, saya); for (const [p, d] of m.semua) P.set(p, d); coba = 0; buat(); ws.send(JSON.stringify({ d: saya })); ganti(true); return; }
    if (m.bye) P.delete(m.p); else if (m.p) P.set(m.p, m.s ? gabung(P.get(m.p) || {}, m.d) : m.d); else return;
    buat();
  };
  ws.onclose = () => { if (siap) { P.clear(); P.set(aku, saya); buat(); ganti(false); } setTimeout(sambung, Math.min(5000, 500 * 2 ** coba++)); };
}
const room = {
  peers: () => snap,
  async presence(x) { saya = gabung(saya, x); if (aku) P.set(aku, saya); if (siap && ws.readyState == 1) ws.send(JSON.stringify({ d: x })); },
  kirim(o) { if (siap && ws.readyState == 1) { ws.send(JSON.stringify(o)); return true; } return false; },
  onPeers(f) { fp.push(f); queueMicrotask(() => f({ peers: snap })); },
  onConnection(f) { fc.push(f); queueMicrotask(() => f(siap)); },
  onDunia(f) { fd.push(f); },
};
window.claude = { use: async (n) => (n == 'room' ? room : null) }; sambung();
// Di komputer server: tampilkan alamat dan kode QR untuk HP
addEventListener('load', async () => {
  if (!/^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
  try {
    const { alamat } = await (await fetch('/info')).json(), a = alamat[0], k = document.getElementById('lan');
    if (!a) { k.hidden = false; k.textContent = 'Sambungkan komputer ini ke WiFi supaya HP bisa ikut.'; return; }
    const q = qrcode(0, 'M'); q.addData(a); q.make(); const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    k.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Kode QR alamat game"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path fill="#3A1715" d="${d}"/></svg><span>Pindai dengan HP di WiFi yang sama, atau buka<b></b></span>`;
    k.querySelector('b').textContent = a; k.hidden = false;
  } catch (e) {}
});
}
