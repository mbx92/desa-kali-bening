// Susun daftar kalimat narator: { kunci: teks di game (satu kalimat), baca: teks yang direkam }. Tulis kalimat.json dan batch-NN.txt.
const fs = require('fs'), out = process.argv[2];
const BARANG = 'Lobak|Kentang|Stroberi|Tomat|Jagung|Semangka|Wortel|Ubi|Labu|Kubis|Persik|Apel|Telur|Wol|Susu|Kayu|Batu|Jiaozi|Nasi kepal|Sup hangat|Jamur|Beri hutan|Bunga liar|Kenari|Telur bebek|Ikan wader|Ikan mujair|Ikan mas|Ikan lele|Ikan gabus|Ikan pelangi|Ikan kembung|Ikan kakap|Cumi-cumi|Ikan tuna|Tembaga|Perak|Emas|Permata|Kerang|Bintang laut|Mutiara|Es kelapa|Ikan bakar'.split('|');
const MUSIM = ['Musim Semi', 'Musim Panas', 'Musim Gugur', 'Musim Dingin'], TERNAK = ['Ayam', 'Domba', 'Sapi', 'Bebek'];
const KE = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima', 'keenam', 'ketujuh', 'kedelapan'], ANGKA = ['satu', 'dua', 'tiga'];
const L = []; const t = (kunci, baca) => L.push({ kunci, baca: baca || kunci });
// kalimat tetap, dipecah per kalimat seperti yang dilakukan game saat membacakan
`Aku belum punya pancing.|Beli di Pondok Pemancing dekat danau, yuk!|Yah, ikannya lepas.|Coba lagi!|Koinnya kurang.|Kirim hasil panen lewat kotak kirim dulu, yuk!
Aku lelah.|Makan atau tidur dulu, yuk.|Air mancur alun-alun sudah jadi!|Jembatan ke peternakan sudah jadi!|Ambil hadiahnya di Balai Desa.|Padang rumputmu sudah penuh.
Bahannya belum cukup.|Carilah di tambang gunung.|Kubis tumbuh di Musim Dingin.|Jiaozinya matang!|Kamu belum punya kayu.|Kamu belum punya batu.|Kamu belum punya koin.|Penyiramku penuh!
Halo!|Tanaman perlu disiram tiap hari, kecuali kalau hujan.|Masukkan hasil panen ke kotak kirim.|Koinnya datang besok pagi.|Lelah?|Makan di kedai Nenek Lin, atau tidur di rumah.
Tiap musim punya benih sendiri.|Lihat di toko Bibi Mei.|Kalau semua pemain tidur, pagi datang lebih cepat.|Goyang pohon di ladangmu sekali sehari untuk dapat kayu.
Selamat datang di Desa Kali Bening!|Selamat pagi!|Hoahm, sudah pagi!|Aku ketiduran.|Ada koin dari kotak kirim!|Hari ini hujan.|Aku bangun lagi.
Jembatan ke peternakan rusak.|Bantu perbaiki lewat gotong royong di Balai Desa!|Batu berbintik berisi bijih!|Di sini ada emas dan permata!|Di sini ada perak!
Temanku sudah pulang, jadi aku kembali ke desa.|Ini ladang temanku!|Ini rumah temanku!|Temanku datang!
Matahari terbit dari sini indah sekali!|Lampu-lampu desa terlihat dari sini!|Dari puncak, seluruh desa terlihat kecil!
Di tambang, batu berbintik berisi bijih.|Yang polos hanya batu biasa.|Pak Darma si pandai besi butuh bijih untuk memperbagus alatmu.|Batu di tambang kembali lagi tiap pagi.|Memalu itu melelahkan.|Bawa bekal makanan!
Tok!|Dak!|Tok tok!|Kayunya kurang.|Tebang pohon di hutan ini.|Pohon ini sudah ratusan tahun umurnya.|Teduh sekali di bawahnya!
Penyiramku kosong.|Isi dulu di kolam.|Benihnya habis.|Jangan lupa disiram, ya!|Benih ini habis.|Beli di Toko Serba Ada.|Tutup ini, lalu sentuh rumahnya untuk memalu.
Goyang pohon atau belah tunggul untuk dapat kayu.|Ayo palu rumahnya!|Sentuh rumahnya.|Warna baru!|Halamanmu sudah penuh hiasan.|Wah, rumahku makin besar!
Dekati hiasan yang mau diangkat.|Jalan ke tempat yang kamu suka.|Belum ada hiasan di dekatku.|Di sini tidak bisa.|Coba tempat lain.|Cantik sekali halamanku!
Makan yang banyak, ya!|Besok ada hasilnya.|Ayo rawat ladangku!|Cangkul tanahnya, tanam benih, lalu siram.|Ayo!
Hangatnya api unggun di malam hari!|Di sini nanti ada festival musim panas.|Wah, ada mutiaranya!
Aku sudah cukup berendam hari ini.|Besok lagi, ya.|Tenagaku masih penuh.|Nanti saja berendamnya.|Aaah, hangatnya!|Lihat, kunang-kunangnya menari!|Kata orang, kalau malam di sini banyak kunang-kunang.
Padang rumputmu penuh.|Pak Wira di hutan bisa memperluasnya.|Halo, teman kudaku!|Kuda yang gagah!|Aku ingin punya satu.
Ingat urutan resepnya!|Geser isinya ke adonan!|Sentuh mangkuknya!|Hampir!|Lihat resepnya lagi.|Mulai dari kiri, satu per satu.|Cubit lipatannya dari kiri ke kanan!|Sentuh semua titiknya!
Tunggu hijau, lalu buka tutupnya!|Belum matang, sabar ya.|Tepuk-tepuk adonannya!|Giling sampai lebar!|Lipat adonannya ke atas!`.split(/[|\n]/).forEach((x) => t(x.trim()));
// kalimat berangka: yang direkam ditulis dengan kata
t('Ada 3 di tasku.', 'Ada tiga di tasku.');
t('Lantai 1 ada tembaga, lantai 2 ada perak, lantai 3 ada emas dan permata.', 'Lantai satu ada tembaga, lantai dua ada perak, lantai tiga ada emas dan permata.');
ANGKA.forEach((a, i) => { t(`Lantai ${i + 1}.`, `Lantai ${a}.`); t(`${i + 1} kali lagi.`, `${a[0].toUpperCase() + a.slice(1)} kali lagi.`); });
// kalimat berpola
for (const m of MUSIM) { t(`${m} tiba!`); t(`Benih ini hanya tumbuh di ${m}.`); KE.forEach((k, i) => t(`${m} hari ke-${i + 1}.`, `${m}, hari ${k}.`)); }
for (const n of TERNAK) { t(`${n} yang lucu!`); t(`${n}ku senang.`); t(`${n}ku sayang!`); }
for (const b of BARANG) t(`Dapat ${b.toLowerCase()}!`);
const kunci = (x) => x.toLowerCase().replace(/\s+/g, ' ').trim(), lihat = new Set(), unik = L.filter((e) => e.kunci && !lihat.has(kunci(e.kunci)) && lihat.add(kunci(e.kunci)));
for (const e of unik) if (/\d/.test(e.baca)) throw new Error('masih ada angka: ' + e.baca);
// kelompokkan: tiap batch sekitar 520 huruf, kalimat pendek dan panjang bercampur apa adanya
const batch = []; let b = [], n = 0;
for (const e of unik) { if (n + e.baca.length > 520 && b.length) { batch.push(b); b = []; n = 0; } b.push(e); n += e.baca.length + 1; }
if (b.length) batch.push(b);
fs.writeFileSync(out + '/kalimat.json', JSON.stringify(batch, null, 1));
batch.forEach((b, i) => fs.writeFileSync(`${out}/batch-${String(i + 1).padStart(2, '0')}.txt`, b.map((e) => e.baca).join('\n')));
console.log(`kalimat ${unik.length}, huruf ${unik.reduce((s, e) => s + e.baca.length, 0)}, batch ${batch.length}: ${batch.map((b) => b.length + '/' + b.reduce((s, e) => s + e.baca.length + 1, 0)).join(' ')}`);
