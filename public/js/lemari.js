'use strict';
// Lemari gaya: mencoba, membeli, dan memakai kosmetik (daftarnya di kosmetik.js), juga mengganti rambut, kulit, baju, dan topi.
{
const { $, S, KOSMETIK, TEMPAT, MISI } = G, gaya = G.gaya;
const kunci = (a) => a.t + '-' + a.id;   // nama unik tiap kosmetik di simpanan
const punya = (a) => (a.misi ? S.misi.selesai.includes(a.misi) : S.kosmetik.includes(kunci(a)));
const alasan = (a) => (a.misi ? `Hadiah misi "${(MISI.find((m) => m.id == a.misi) || {}).n}".` : a.fest != null ? `Hadiah ${G.FESTIVAL[a.fest].n}, di akhir ${G.MUSIM[a.fest]}.` : G.level() < a.lv ? `Terbuka di level ${a.lv}.` : S.koin < a.b ? `Koinnya kurang ${a.b - S.koin}.` : '');
// melepas kosmetik yang bukan milik pemain ini
G.rapikanGaya = () => { let ubah = false; for (const t in TEMPAT) { const a = G.kosmetik(t, gaya[t]); if (gaya[t] && !(a && punya(a))) { gaya[t] = ''; ubah = true; } } return ubah; };
G.hadiahGaya = (misi) => KOSMETIK.filter((a) => a.misi == misi).map((a) => ['k-' + kunci(a), a.n]);
G.gayaTerbuka = (dari, sampai) => KOSMETIK.filter((a) => a.lv > dari && a.lv <= sampai).length;
function pakai() { G.dandan(); G.isiBawa(); G.ubah(); }

let coba = null;   // kosmetik yang sedang dicoba tetapi belum dimiliki
G.bukaLemari = function (pesan = 'Sentuh untuk mencoba. Yang sudah kamu punya langsung dipakai.') {
  const y = $('panel').hidden ? 0 : $('panel').scrollTop, rupa = coba ? { ...gaya, [coba.t]: coba.id } : gaya, [depan, belakang] = G.ikonBadan(rupa);
  const sentuh = (a) => () => {
    G.tone(520, .1, 'triangle');
    if (punya(a)) { coba = null; gaya[a.t] = gaya[a.t] == a.id ? '' : a.id; if (gaya[a.t]) G.catat('ganti gaya'); pakai(); return G.bukaLemari(gaya[a.t] ? `${a.n} dipakai.` : `${a.n} dilepas.`); }
    coba = coba === a ? null : a; G.bukaLemari(coba ? `Mencoba ${a.n.toLowerCase()}.` : undefined);
  };
  const kartu = (a) => { const p = punya(a); return { i: 'k-' + kunci(a), n: a.n, x: p ? (gaya[a.t] == a.id ? 'Dipakai' : 'Punyaku') : a.misi ? 'Hadiah misi' : a.fest != null ? 'Hadiah festival' : G.level() < a.lv ? `Level ${a.lv}` : `${a.b} koin`, pilih: coba ? coba === a : p && gaya[a.t] == a.id, redup: !p && !!(a.misi || a.fest != null || G.level() < a.lv), f: sentuh(a) }; };
  G.buka('Lemari gaya', pesan, Object.keys(TEMPAT).map((t) => [TEMPAT[t], KOSMETIK.filter((a) => a.t == t).map(kartu)]));
  const c = document.createElement('div'), k = document.createElement('div'), isi = document.createElement('div'); c.id = 'cermin'; k.className = 'kaca';
  for (const s of [depan, belakang]) { const m = document.createElement('img'); m.src = s; m.alt = ''; k.append(m); }
  const tombol = (n, f, kls = '') => { const b = document.createElement('button'); b.textContent = n; b.className = kls; b.onclick = f; isi.append(b); };
  if (coba) {
    const a = coba, x = alasan(a), t = document.createElement('b'), s = document.createElement('span'); t.textContent = a.n; s.textContent = x || `Harganya ${a.b} koin.`; isi.append(t, s);
    if (!x) tombol('Beli dan pakai', () => { S.koin -= a.b; S.kosmetik.push(kunci(a)); gaya[a.t] = a.id; coba = null; G.bunyiKoin(); G.lompat(); G.catat('beli kosmetik'); pakai(); G.bukaLemari(`${a.n} sekarang milikmu!`); });
    tombol('Batal', () => { coba = null; G.bukaLemari(); }, 'sec');
  } else for (const [d, n, m] of [['rambut', 'Rambut', 4], ['kulit', 'Kulit', 4], ['baju', 'Warna baju', 5], ['topi', 'Topi', 4]]) tombol(n, () => { gaya[d] = (gaya[d] + 1) % m; if (d == 'topi') gaya.kepala = ''; G.tone(440, .1, 'triangle', .16, 660); pakai(); G.bukaLemari(pesan); }, 'sec');
  isi.className = coba ? 'isi beli' : 'isi'; c.append(k, isi); $('kartu').prepend(c); $('panel').scrollTop = y;
};
// pintu masuk ke lemari dari panel lain
G.kartuLemari = () => ({ i: 'lemari', n: 'Lemari gaya', x: 'Ganti penampilan', f() { coba = null; G.tutup(); G.bukaLemari(); } });
}
