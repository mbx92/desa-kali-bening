'use strict';
// Cerita: warga desa (nama, tempat, wajah, sapaan) dan misi menolong mereka. Ubah kalimat dan hadiah di sini.
{
const { TANAMAN, IKAN, IKAN_TERJUN, IKAN_LAUT } = G;

// ===== WARGA =====
// n: nama, p: siapa dia, di: tempatnya, c: warna latar fotonya, o: rupa tokohnya, sapa: kalimat saat disapa (bergantian)
G.WARGA = {
  mei: { n: 'Bibi Mei', p: 'Penjual di Toko Serba Ada', di: 'Desa', c: '#BFE6C8', o: { sk: '#F0BE95', hair: '#2A1512', kind: 'cepol', baju: '#3FA86A', rok: true, k: 1.1 }, sapa: ['Selamat datang! Mau beli apa hari ini?', 'Tiap musim, benih yang kujual berganti.'] },
  darma: { n: 'Pak Darma', p: 'Pandai besi', di: 'Desa', c: '#E6CDB4', o: { sk: '#B97A50', hair: '#3B1F14', kind: 'jenggot', baju: '#6B5A4A', k: 1.3, celana: '#3A3A4A' }, sapa: ['Alat yang bagus membuat kerja lebih ringan.', 'Besi yang keras pun bisa dibentuk, asal sabar.'] },
  lin: { n: 'Nenek Lin', p: 'Juru masak kedai', di: 'Desa', c: '#DCCBEB', o: { sk: '#F6CDA9', hair: '#D9DCE3', kind: 'nenek', baju: '#7A4B9E', rok: true, k: 1.12 }, sapa: ['Nǐ hǎo! Lapar? Makan dulu supaya kuat bekerja.', 'Masakan enak itu dimasak pelan-pelan.'] },
  lurah: { n: 'Bu Lurah', p: 'Pemimpin desa', di: 'Desa', c: '#C3D9F0', o: { sk: '#E0A679', hair: '#2A1512', kind: 'kuncir', baju: '#2F6FB0', rok: true, k: 1.15 }, sapa: ['Halo! Ada yang bisa Ibu bantu?', 'Pekerjaan berat jadi ringan kalau dikerjakan bersama.'] },
  chen: { n: 'Pak Chen', p: 'Tetua yang ramah', di: 'Desa', c: '#F3CFC2', o: { sk: '#E0A679', hair: '#2A1512', kind: 'pak', baju: '#C9523A', k: 1.28, celana: '#3A3A4A' }, sapa: ['Halo! Tanaman perlu disiram tiap hari, kecuali kalau hujan.', 'Masukkan hasil panen ke kotak kirim. Koinnya datang besok pagi.', 'Lelah? Makan di kedai Nenek Lin, atau tidur di rumah.', 'Tiap musim punya benih sendiri. Lihat di toko Bibi Mei.', 'Kalau semua pemain tidur, pagi datang lebih cepat.', 'Goyang pohon di ladangmu sekali sehari untuk dapat kayu.'] },
  wira: { n: 'Pak Wira', p: 'Tukang kayu', di: 'Hutan', c: '#CBE3B8', o: { sk: '#B97A50', hair: '#4A2A18', kind: 'jenggot', baju: '#3F8F5A', k: 1.28, celana: '#5A4A40', hat: 'petani' }, sapa: ['Halo! Aku bisa memperluas padang rumput di ladangmu.', 'Pohon yang ditebang hari ini tumbuh lagi besok.'] },
  bayu: { n: 'Pak Bayu', p: 'Pemancing', di: 'Danau', c: '#BFE3F2', o: { sk: '#E0A679', hair: '#2A1512', kind: 'pendek', baju: '#2F8FD0', k: 1.25, celana: '#3A3A4A', hat: 'petani' }, sapa: ['Mau memancing? Lempar pancing, tunggu pelampungnya bergerak, lalu tarik!', 'Memancing itu belajar menunggu.'] },
  rini: { n: 'Bu Rini', p: 'Peternak', di: 'Peternakan', c: '#FBE0AE', o: { sk: '#E0A679', hair: '#3B1F14', kind: 'kuncir', baju: '#F2A82C', rok: true, k: 1.12, hat: 'petani' }, sapa: ['Selamat datang di peternakan! Ternak yang disayang memberi hasil lebih banyak.'] },
  karta: { n: 'Pak Karta', p: 'Penambang', di: 'Gunung', c: '#DAD3C6', o: { sk: '#B97A50', hair: '#2A1512', kind: 'pak', baju: '#8A7A6A', k: 1.28, celana: '#3A3A4A', hat: 'koki' }, sapa: ['Di tambang, batu berbintik berisi bijih. Yang polos hanya batu biasa.', 'Lantai 1 ada tembaga, lantai 2 ada perak, lantai 3 ada emas dan permata.', 'Pak Darma si pandai besi butuh bijih untuk memperbagus alatmu.', 'Batu di tambang kembali lagi tiap pagi.', 'Memalu itu melelahkan. Bawa bekal makanan!'] },
  sinta: { n: 'Kak Sinta', p: 'Penjaga warung pantai', di: 'Pantai', c: '#BDE8E4', o: { sk: '#E0A679', hair: '#3B1F14', kind: 'cepol', baju: '#2F8FD0', rok: true, k: 1.12 }, sapa: ['Halo! Mau yang segar-segar?', 'Ikan laut paling enak dipancing dari dermaga.'] },
};

// ===== LEVEL =====
// exp untuk naik dari level l ke l + 1, dan exp kecil dari kegiatan sehari-hari (awal nama kegiatan di G.catat: exp)
G.MAKS_LEVEL = 20;
G.expNaik = (l) => 40 + 20 * (l - 1);
G.koinLevel = (l) => 25 * l;   // hadiah koin saat mencapai level l
G.EXP_KEGIATAN = { 'tanam ': 1, 'panen ': 2, 'dapat ': 2, 'menebang pohon': 2, 'menambang ': 2, 'memberi makan': 1, 'bantu siram': 2, 'gotong royong': 2, 'bangun tahap ': 8, 'menggali ': 1, 'ikut festival': 2, 'festival selesai': 60, 'jiaozi matang': 5 };

// kelompok barang yang boleh dipilih bebas dalam misi
const ikan = [...new Set([...IKAN, ...IKAN_TERJUN, ...IKAN_LAUT].map((a) => a.j))];
G.KELOMPOK = { panen: { n: 'Hasil panen', i: 'tomat', j: TANAMAN.map((a) => a.j) }, ikan: { n: 'Ikan', i: 'mujair', j: ikan }, hutan: { n: 'Hasil hutan', i: 'jamur', j: ['jamur', 'beri', 'kenari'] } };

// ===== MISI =====
// w: yang minta tolong, lv: level minimal, tujuan: untuk apa, panggil: kalimat pembuka, minta: ceritanya, terima: jawaban saat dibantu,
// L: langkah berurutan, pelajaran: yang dipelajari, hadiah: exp, koin, b: barang. bekal: modal saat mulai ('benih' = 3 benih musim ini).
// Langkah: x: yang dilakukan, c: caranya, lalu salah satu dari
//   k + n   : mengerjakan sesuatu n kali (k = awal nama kegiatan di G.catat). hujan: 1 = langsung selesai kalau hari ini hujan
//   j + n   : mengumpulkan barang atau kelompok barang di tas
//   ke + kata: bicara dengan warga itu, sambil menyerahkan b [[barang, jumlah]] dan menerima beri [[barang, jumlah]]
G.MISI = [
  { id: 'chen1', w: 'chen', lv: 1, n: 'Undangan makan malam', tujuan: 'Semua teman Pak Chen tahu ada makan malam bersama.', panggil: 'Ah, kebetulan kamu datang! Kakiku sedang pegal.',
    minta: ['Aku mau mengajak teman-teman makan malam bersama.', 'Tapi aku tidak kuat berjalan ke rumah mereka satu per satu.', 'Maukah kamu menyampaikan undanganku?'], terima: 'Terima kasih! Datangi mereka satu per satu, ya. Tidak perlu terburu-buru.',
    L: [{ ke: 'mei', x: 'Undang Bibi Mei', c: 'Bibi Mei ada di Toko Serba Ada, di Desa sebelah kiri atas.', kata: ['Makan malam di tempat Pak Chen? Wah, aku pasti datang!', 'Terima kasih sudah repot-repot menyampaikan.'] },
      { ke: 'darma', x: 'Undang Pak Darma', c: 'Pak Darma ada di bengkel besi, di Desa sebelah kanan atas.', kata: ['Undangan dari Pak Chen? Baik, nanti kututup bengkelku lebih awal.'] },
      { ke: 'lin', x: 'Undang Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Tentu Nenek datang. Nenek bawakan sup, ya!'] },
      { ke: 'chen', x: 'Kabari Pak Chen', c: 'Kembali ke Pak Chen di dekat alun-alun Desa.', kata: ['Semuanya bisa datang? Senang sekali hatiku!', 'Kamu mendatangi mereka satu per satu sampai selesai. Hebat!'] }],
    pelajaran: 'Pekerjaan yang banyak bisa selesai kalau dikerjakan satu per satu.', hadiah: { exp: 30, koin: 20 } },
  { id: 'mei1', w: 'mei', lv: 1, n: 'Lapak yang kosong', tujuan: 'Lapak Bibi Mei terisi sayur dan buah segar lagi.', panggil: 'Aduh, lapakku hampir kosong. Bibi bingung.',
    minta: ['Banyak warga mencari hasil panen segar, tapi persediaan Bibi habis.', 'Maukah kamu menanamnya untuk Bibi?', 'Tanaman butuh waktu untuk tumbuh, jadi rawat pelan-pelan, ya.'], terima: 'Ini benih untukmu. Kalau rajin disiram, nanti pasti berbuah!', bekal: 'benih',
    L: [{ k: 'tanam ', n: 3, x: 'Tanam 3 benih', c: 'Di Ladangku: cangkul tanahnya, lalu tanam benihnya.' },
      { k: 'siram', n: 3, hujan: 1, x: 'Siram 3 kali', c: 'Dekati tanaman, lalu tekan Siram. Air diisi di kolam.' },
      { k: 'panen ', n: 3, x: 'Panen 3 kali', c: 'Siram tiap hari, lalu tidur di rumah. Petik kalau sudah besar.' },
      { ke: 'mei', b: [['panen', 3]], x: 'Antar panennya ke Bibi Mei', c: 'Bibi Mei ada di Toko Serba Ada di Desa. Simpan dulu 3 hasil panen, jangan dikirim semua.', kata: ['Wah, segar sekali! Lapak Bibi penuh lagi.', 'Dari benih kecil sampai jadi panen, semuanya kamu rawat sendiri.'] }],
    pelajaran: 'Hasil yang baik butuh waktu: ditanam, dirawat, lalu dipanen.', hadiah: { exp: 35, koin: 60 } },
  { id: 'lin1', w: 'lin', lv: 1, n: 'Tungku Nenek padam', tujuan: 'Nenek Lin bisa memasak dan tidak kedinginan.', panggil: 'Brrr, dingin. Kayu bakar Nenek habis.',
    minta: ['Tanpa kayu, tungku Nenek tidak bisa menyala.', 'Nenek sudah tidak kuat mencari kayu sendiri.', 'Bisakah kamu carikan 5 kayu?'], terima: 'Terima kasih, Nak. Sedikit demi sedikit saja, nanti juga cukup.',
    L: [{ j: 'kayu', n: 5, x: 'Kumpulkan 5 kayu', c: 'Goyang pohon di Ladangku, atau tebang pohon di Hutan.' },
      { ke: 'lin', b: [['kayu', 5]], x: 'Antar kayunya ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Lihat, apinya menyala! Hangat sekali.', 'Ini sup pertama dari tungku itu, untukmu.'] }],
    pelajaran: 'Menolong orang yang lebih tua membuat semua merasa hangat.', hadiah: { exp: 30, koin: 20, b: [['sup', 2]] } },
  { id: 'wira1', w: 'wira', lv: 2, n: 'Bekal yang tertinggal', tujuan: 'Pak Wira bisa makan siang dan kuat bekerja lagi.', panggil: 'Kruyuk… Perutku berbunyi. Bekalku tertinggal!',
    minta: ['Bekalku tertinggal di kedai Nenek Lin.', 'Kalau aku pulang, pekerjaanku tidak selesai.', 'Maukah kamu mengambilkannya?'], terima: 'Terima kasih! Titip salam untuk Nenek Lin, ya.',
    L: [{ ke: 'lin', x: 'Ambil bekal di Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Oh, bekal Pak Wira! Ini nasi kepalnya, masih hangat.', 'Hati-hati di jalan. Jangan dimakan sendiri, ya!'], beri: [['nasi', 1]] },
      { ke: 'wira', b: [['nasi', 1]], x: 'Antar bekalnya ke Pak Wira', c: 'Pak Wira ada di Hutan, di utara Ladangku.', kata: ['Nyam! Sekarang aku kuat lagi.', 'Kamu bisa dipercaya. Titipannya sampai dengan selamat.'] }],
    pelajaran: 'Titipan orang harus dijaga sampai ke tujuannya.', hadiah: { exp: 35, koin: 30, b: [['kayu', 4]] } },
  { id: 'bayu1', w: 'bayu', lv: 2, n: 'Papan dermaga lapuk', tujuan: 'Dermaga danau aman dipakai semua orang.', panggil: 'Hati-hati! Ada papan dermaga yang lapuk.',
    minta: ['Kalau ada yang menginjaknya, bisa jatuh ke air.', 'Aku bisa memperbaikinya, tapi kayunya belum ada.', 'Maukah kamu membantu mencari 6 kayu?'], terima: 'Bagus! Hutan ada di sebelah kiri danau ini.',
    L: [{ j: 'kayu', n: 6, x: 'Kumpulkan 6 kayu', c: 'Tebang pohon di Hutan. Tiga kali kapak untuk satu pohon.' },
      { ke: 'bayu', b: [['kayu', 6]], x: 'Antar kayunya ke Pak Bayu', c: 'Pak Bayu ada di pondoknya, di Danau sebelah kanan bawah.', kata: ['Tok, tok, tok! Nah, dermaganya kuat lagi.', 'Sekarang semua orang bisa lewat dengan aman.'] }],
    pelajaran: 'Memperbaiki sesuatu untuk bersama berarti menjaga semua orang.', hadiah: { exp: 35, koin: 20, pancing: 1 } },
  { id: 'sinta1', w: 'sinta', lv: 2, n: 'Kalung untuk adik', tujuan: 'Adik Kak Sinta mendapat kalung kerang buatan sendiri.', panggil: 'Hai! Adikku sedang sedih hari ini.',
    minta: ['Kalung kerang kesayangannya putus dan hilang di laut.', 'Aku ingin membuatkan yang baru.', 'Maukah kamu mencari 3 kerang di pasir?'], terima: 'Terima kasih! Kerang baru terdampar tiap pagi. Kalau kurang, cari lagi besok.',
    L: [{ j: 'kerang', n: 3, x: 'Kumpulkan 3 kerang', c: 'Cari di pasir Pantai. Tiap pagi ada kerang baru.' },
      { ke: 'sinta', b: [['kerang', 3]], x: 'Berikan kerangnya ke Kak Sinta', c: 'Kak Sinta ada di warungnya, di Pantai sebelah kiri atas.', kata: ['Cantik sekali! Kurangkai dulu, ya… Selesai!', 'Adikku pasti tersenyum lagi. Terima kasih!'] }],
    pelajaran: 'Hadiah yang dibuat dengan sabar terasa lebih berharga.', hadiah: { exp: 35, koin: 30, b: [['eskelapa', 2]] } },
  { id: 'lurah1', w: 'lurah', lv: 2, n: 'Bangku untuk alun-alun', tujuan: 'Warga yang lelah punya tempat duduk di alun-alun.', panggil: 'Kasihan, banyak warga berdiri karena bangkunya kurang.',
    minta: ['Ibu ingin menambah bangku di alun-alun.', 'Kita butuh 5 kayu dan 3 batu.', 'Maukah kamu membantu mengumpulkannya?'], terima: 'Terima kasih! Kumpulkan kayunya dulu, lalu batunya.',
    L: [{ j: 'kayu', n: 5, x: 'Kumpulkan 5 kayu', c: 'Goyang pohon di Ladangku, atau tebang pohon di Hutan.' }, { j: 'batu', n: 3, x: 'Kumpulkan 3 batu', c: 'Palu batu di Ladangku atau di Gunung.' },
      { ke: 'lurah', b: [['kayu', 5], ['batu', 3]], x: 'Serahkan bahannya ke Bu Lurah', c: 'Bu Lurah ada di Balai Desa, di Desa sebelah kanan bawah.', kata: ['Bahannya lengkap! Bangkunya akan segera dibuat.', 'Kamu membantu orang yang bahkan belum kamu kenal.'] }],
    pelajaran: 'Desa jadi nyaman kalau semua ikut membantu.', hadiah: { exp: 35, koin: 60 } },
  { id: 'lin2', w: 'lin', lv: 3, n: 'Sup untuk Pak Chen', tujuan: 'Pak Chen cepat sembuh dari pileknya.', panggil: 'Kamu sudah dengar? Pak Chen sedang pilek.',
    minta: ['Nenek mau memasak sup yang hangat untuknya.', 'Bahannya ada di hutan: jamur, beri, atau kenari.', 'Kalau kamu carikan 3, Nenek yang memasak.'], terima: 'Kita bagi tugas, ya. Kamu mencari, Nenek memasak.',
    L: [{ j: 'hutan', n: 3, x: 'Kumpulkan 3 hasil hutan', c: 'Pungut jamur, beri, atau kenari di Hutan. Kalau habis, datang lagi besok.' },
      { ke: 'lin', b: [['hutan', 3]], x: 'Bawa bahannya ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Bagus! Nenek masak dulu… Hmm, harumnya!', 'Nah, sudah jadi. Antarkan selagi hangat, ya.'], beri: [['sup', 1]] },
      { ke: 'chen', b: [['sup', 1]], x: 'Antar supnya ke Pak Chen', c: 'Pak Chen ada di dekat alun-alun Desa.', kata: ['Hatsyi! Eh, ada sup? Untukku?', 'Badanku langsung hangat. Terima kasih, kalian baik sekali.'] }],
    pelajaran: 'Kalau berbagi tugas, pertolongan besar jadi ringan.', hadiah: { exp: 45, koin: 50, b: [['sup', 1]] } },
  { id: 'karta1', w: 'karta', lv: 3, n: 'Makan siang di gunung', tujuan: 'Pak Karta punya makanan hangat di gunung yang dingin.', panggil: 'Huh, di atas sini dingin, dan aku belum makan.',
    minta: ['Kedai Nenek Lin jauh sekali dari sini.', 'Bisakah kamu bilang ke Nenek Lin, aku rindu supnya?', 'Nenek pasti perlu 2 hasil panen untuk memasaknya.'], terima: 'Terima kasih! Aku tunggu di sini sambil memecah batu.',
    L: [{ j: 'panen', n: 2, x: 'Siapkan 2 hasil panen', c: 'Petik tanaman yang sudah besar di Ladangku.' },
      { ke: 'lin', b: [['panen', 2]], x: 'Minta Nenek Lin memasak sup', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Untuk Pak Karta? Sebentar, Nenek masakkan.', 'Ini supnya. Pegang yang erat, ya!'], beri: [['sup', 1]] },
      { ke: 'karta', b: [['sup', 1]], x: 'Antar supnya ke Pak Karta', c: 'Pak Karta ada di Gunung, di utara Danau.', kata: ['Supnya masih hangat! Kamu pasti berjalan jauh.', 'Sekarang aku kuat bekerja lagi.'] }],
    pelajaran: 'Perjalanan jauh terasa ringan kalau ada yang ditolong.', hadiah: { exp: 45, koin: 40, b: [['tembaga', 2]] } },
  { id: 'darma1', w: 'darma', lv: 3, n: 'Lonceng desa', tujuan: 'Desa punya lonceng untuk mengabari semua warga.', panggil: 'Hmm, lonceng balai desa retak. Bunyinya jadi sumbang.',
    minta: ['Lonceng itu dipakai untuk memanggil warga saat ada kabar penting.', 'Aku bisa membuat yang baru dari tembaga.', 'Maukah kamu mencari 3 tembaga?'], terima: 'Bagus! Tembaga ada di tambang, lantai 1. Jangan lupa bawa bekal.',
    L: [{ j: 'tembaga', n: 3, x: 'Kumpulkan 3 tembaga', c: 'Masuk tambang di Gunung. Palu batu yang berbintik cokelat.' },
      { ke: 'darma', b: [['tembaga', 3]], x: 'Bawa tembaganya ke Pak Darma', c: 'Pak Darma ada di bengkel besi, di Desa sebelah kanan atas.', kata: ['Tembaganya kupanaskan, lalu kutempa. Teng, teng!', 'Loncengnya jadi. Tolong kabari Bu Lurah, ya.'] },
      { ke: 'lurah', x: 'Kabari Bu Lurah', c: 'Bu Lurah ada di Balai Desa, di Desa sebelah kanan bawah.', kata: ['Teng! Teng! Bunyinya merdu sekali.', 'Sekarang semua warga bisa mendengar kabar penting.'] }],
    pelajaran: 'Benda yang berguna dibuat lewat banyak tahap.', hadiah: { exp: 45, koin: 80 } },
  { id: 'chen2', w: 'chen', lv: 4, n: 'Ikan untuk tetangga', tujuan: 'Pak Chen dan tetangganya bisa makan ikan bersama.', panggil: 'Dulu aku suka memancing. Sekarang tanganku gemetar.',
    minta: ['Tetangga baruku belum pernah makan ikan dari sini.', 'Aku ingin menjamu mereka, tapi tidak bisa memancing lagi.', 'Maukah kamu memancing 3 ikan untuk kami?'], terima: 'Terima kasih! Kalau ikannya lepas, coba lagi. Itu biasa.',
    L: [{ k: 'dapat ', n: 3, x: 'Pancing 3 ikan', c: 'Pakai pancing di Danau, kolam Air Terjun, atau dermaga Pantai. Pancing dijual Pak Bayu.' },
      { ke: 'chen', b: [['ikan', 3]], x: 'Berikan ikannya ke Pak Chen', c: 'Pak Chen ada di dekat alun-alun Desa.', kata: ['Tiga ekor! Pasti kamu menunggu dengan sabar.', 'Malam ini kami makan bersama tetangga baru.'] }],
    pelajaran: 'Gagal itu biasa. Yang sabar mencoba lagi akan berhasil.', hadiah: { exp: 55, koin: 90 } },
  { id: 'mei2', w: 'mei', lv: 4, n: 'Kue ulang tahun', tujuan: 'Anak tetangga merayakan ulang tahun dengan kue.', panggil: 'Ssst! Bibi sedang menyiapkan kejutan.',
    minta: ['Besok ada anak yang berulang tahun, tapi ayahnya sedang jauh.', 'Bibi mau membuatkan kue supaya dia gembira.', 'Bibi butuh 2 telur dan 2 hasil panen. Bisa bantu?'], terima: 'Asyik! Ingat, ini rahasia kita, ya.',
    L: [{ j: 'telur', n: 2, x: 'Kumpulkan 2 telur ayam', c: 'Beri makan ayammu hari ini, besok ambil telurnya. Ayam dijual di Toko Serba Ada.' }, { j: 'panen', n: 2, x: 'Siapkan 2 hasil panen', c: 'Petik tanaman yang sudah besar di Ladangku.' },
      { ke: 'mei', b: [['telur', 2], ['panen', 2]], x: 'Antar bahannya ke Bibi Mei', c: 'Bibi Mei ada di Toko Serba Ada, di Desa sebelah kiri atas.', kata: ['Sempurna! Kuenya langsung Bibi buat.', 'Dia pasti senang sekali. Kamu ikut membuat harinya indah.'] }],
    pelajaran: 'Perhatian kecil bisa membuat orang lain sangat bahagia.', hadiah: { exp: 55, koin: 100 } },
  { id: 'rini1', w: 'rini', lv: 4, n: 'Belajar menyayangi ternak', tujuan: 'Ternak di ladangmu sehat dan gembira.', panggil: 'Kamu suka hewan? Ada yang ingin Ibu ajarkan.',
    minta: ['Ternak tidak bisa bilang kalau lapar atau kesepian.', 'Jadi kita yang harus ingat merawatnya tiap hari.', 'Coba beri makan dan elus ternakmu, lalu ceritakan ke Ibu.'], terima: 'Bagus! Kalau ternakmu cuma sedikit, lanjutkan besok. Tidak apa-apa.',
    L: [{ k: 'memberi makan', n: 3, x: 'Beri makan ternak 3 kali', c: 'Siang hari ternak ada di padang rumput Ladangku. Malam atau saat hujan, mereka di dalam kandang merah. Tiap ternak makan sekali sehari.' }, { k: 'mengelus ternak', n: 3, x: 'Elus ternak 3 kali', c: 'Setelah makan, elus ternakmu. Bisa sekali sehari tiap ternak.' },
      { ke: 'rini', x: 'Ceritakan ke Bu Rini', c: 'Bu Rini ada di Peternakan, di seberang jembatan timur Desa.', kata: ['Mereka jadi senang, ya? Ibu bangga padamu.', 'Merawat itu tiap hari, bukan hanya sekali.'] }],
    pelajaran: 'Menyayangi berarti merawat setiap hari.', hadiah: { exp: 55, koin: 80, b: [['susu', 1]] } },
  { id: 'wira2', w: 'wira', lv: 5, n: 'Rumah untuk burung', tujuan: 'Burung-burung punya rumah saat hujan.', panggil: 'Dengar? Burung-burung itu kehilangan sarangnya.',
    minta: ['Semalam angin kencang, sarang mereka jatuh.', 'Aku mau membuat rumah burung dari kayu.', 'Maukah kamu mencari 8 kayu dan 2 hasil hutan untuk makanannya?'], terima: 'Terima kasih! Burung-burung itu pasti ikut berterima kasih.',
    L: [{ j: 'kayu', n: 8, x: 'Kumpulkan 8 kayu', c: 'Tebang pohon di Hutan ini. Pohonnya tumbuh lagi besok.' }, { j: 'hutan', n: 2, x: 'Kumpulkan 2 hasil hutan', c: 'Pungut jamur, beri, atau kenari di Hutan.' },
      { ke: 'wira', b: [['kayu', 8], ['hutan', 2]], x: 'Serahkan ke Pak Wira', c: 'Pak Wira ada di pondoknya, di Hutan sebelah kanan atas.', kata: ['Rumahnya sudah kupasang di pohon. Lihat, mereka masuk!', 'Hewan juga tetangga kita.'] }],
    pelajaran: 'Kita juga bisa menolong hewan di sekitar kita.', hadiah: { exp: 65, koin: 120 } },
  { id: 'sinta2', w: 'sinta', lv: 5, n: 'Malam api unggun', tujuan: 'Anak-anak pantai berkumpul di sekitar api unggun.', panggil: 'Aku punya ide seru, tapi tidak bisa sendirian.',
    minta: ['Aku ingin mengajak anak-anak pantai bercerita di api unggun.', 'Kita butuh kayu untuk apinya dan ikan untuk dibakar.', 'Kamu mau membantuku menyiapkannya?'], terima: 'Hore! Siapkan satu per satu, ya.',
    L: [{ j: 'kayu', n: 6, x: 'Kumpulkan 6 kayu', c: 'Goyang pohon di Ladangku, atau tebang pohon di Hutan.' }, { j: 'ikan', n: 2, x: 'Siapkan 2 ikan', c: 'Pancing dari dermaga Pantai, atau di Danau.' },
      { ke: 'sinta', b: [['kayu', 6], ['ikan', 2]], x: 'Bawa semuanya ke Kak Sinta', c: 'Kak Sinta ada di warungnya, di Pantai sebelah kiri atas.', kata: ['Lengkap! Malam ini pasti ramai dan hangat.', 'Anak yang biasanya malu pun mau ikut bercerita.'] }],
    pelajaran: 'Acara yang seru perlu disiapkan bersama.', hadiah: { exp: 65, koin: 100, b: [['ikanbakar', 2]] } },
  { id: 'darma2', w: 'darma', lv: 5, n: 'Kacamata Nenek Lin', tujuan: 'Nenek Lin bisa membaca resepnya lagi.', panggil: 'Kamu tahu? Nenek Lin sulit membaca akhir-akhir ini.',
    minta: ['Kacamatanya patah, tapi dia malu untuk bilang.', 'Aku bisa membuat bingkai baru dari perak.', 'Maukah kamu mencari 2 perak?'], terima: 'Perak ada di tambang lantai 2. Turun pelan-pelan, ya.',
    L: [{ j: 'perak', n: 2, x: 'Kumpulkan 2 perak', c: 'Di tambang lantai 2, palu batu yang berbintik putih.' },
      { ke: 'darma', b: [['perak', 2]], x: 'Bawa peraknya ke Pak Darma', c: 'Pak Darma ada di bengkel besi, di Desa sebelah kanan atas.', kata: ['Sedikit dibengkokkan, lalu digosok. Jadi!', 'Kamu saja yang memberikannya.'] },
      { ke: 'lin', x: 'Berikan kacamatanya ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Kacamata baru? Aduh, Nenek terharu.', 'Tulisannya jelas sekali! Wajahmu juga.'] }],
    pelajaran: 'Ada orang yang butuh bantuan, tapi malu untuk bilang.', hadiah: { exp: 65, koin: 120 } },
  { id: 'bayu2', w: 'bayu', lv: 6, n: 'Berbagi tangkapan', tujuan: 'Tiga warga yang sibuk ikut menikmati ikan segar.', panggil: 'Musim ikan sedang bagus. Sayang kalau dimakan sendiri.',
    minta: ['Ada tiga orang yang terlalu sibuk untuk memancing.', 'Nenek Lin, Pak Wira, dan Pak Karta.', 'Maukah kamu memancing dan membaginya ke mereka?'], terima: 'Bagus! Satu ikan untuk satu orang, ya.',
    L: [{ k: 'dapat ', n: 3, x: 'Pancing 3 ikan', c: 'Pancing di Danau, kolam Air Terjun, atau dermaga Pantai.' },
      { ke: 'lin', b: [['ikan', 1]], x: 'Beri 1 ikan ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa.', kata: ['Ikan segar! Nanti Nenek masak untuk pengunjung.'] }, { ke: 'wira', b: [['ikan', 1]], x: 'Beri 1 ikan ke Pak Wira', c: 'Pak Wira ada di Hutan.', kata: ['Wah, lauk makan malamku! Terima kasih.'] },
      { ke: 'karta', b: [['ikan', 1]], x: 'Beri 1 ikan ke Pak Karta', c: 'Pak Karta ada di Gunung.', kata: ['Jauh-jauh ke sini untuk memberiku ikan?', 'Sampaikan terima kasihku ke Pak Bayu. Kamu juga hebat!'] }],
    pelajaran: 'Rezeki terasa lebih nikmat kalau dibagi.', hadiah: { exp: 75, koin: 150 } },
  { id: 'karta2', w: 'karta', lv: 6, n: 'Tambang yang aman', tujuan: 'Tidak ada yang tertimpa batu di dalam tambang.', panggil: 'Tiang penyangga tambang mulai goyang. Bahaya!',
    minta: ['Kalau tiangnya roboh, orang di dalam bisa terluka.', 'Kita perlu 8 kayu dan 6 batu untuk memperkuatnya.', 'Maukah kamu membantuku?'], terima: 'Keselamatan nomor satu. Kumpulkan pelan-pelan saja.',
    L: [{ j: 'kayu', n: 8, x: 'Kumpulkan 8 kayu', c: 'Tebang pohon di Hutan.' }, { j: 'batu', n: 6, x: 'Kumpulkan 6 batu', c: 'Palu batu di Gunung atau di tambang.' },
      { ke: 'karta', b: [['kayu', 8], ['batu', 6]], x: 'Serahkan ke Pak Karta', c: 'Pak Karta ada di Gunung, dekat pos penambang.', kata: ['Tiangnya sudah kokoh. Sekarang aman!', 'Kamu melindungi banyak orang hari ini.'] }],
    pelajaran: 'Mencegah bahaya lebih baik daripada menunggu ada yang terluka.', hadiah: { exp: 75, koin: 120, b: [['perak', 2]] } },
  { id: 'rini2', w: 'rini', lv: 6, n: 'Selimut hangat', tujuan: 'Nenek Lin punya selimut baru untuk malam yang dingin.', panggil: 'Ibu sedang belajar menenun selimut.',
    minta: ['Selimut Nenek Lin sudah tipis dan berlubang.', 'Kalau ada 2 wol, Ibu bisa menenun yang baru.', 'Maukah kamu merawat domba dan mengumpulkan wolnya?'], terima: 'Terima kasih! Domba yang disayang memberi wol lebih banyak.',
    L: [{ j: 'wol', n: 2, x: 'Kumpulkan 2 wol', c: 'Beri makan domba hari ini, besok ambil wolnya. Domba dijual Bu Rini.' },
      { ke: 'rini', b: [['wol', 2]], x: 'Bawa wolnya ke Bu Rini', c: 'Bu Rini ada di Peternakan.', kata: ['Benangnya halus sekali. Sebentar, Ibu tenun…', 'Selesai! Tolong berikan ke Nenek Lin, ya.'] },
      { ke: 'lin', x: 'Berikan selimutnya ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Lembutnya! Malam ini Nenek tidur nyenyak.', 'Kalian memikirkan Nenek. Itu yang paling hangat.'] }],
    pelajaran: 'Hadiah terbaik dibuat dengan usaha dan rasa sayang.', hadiah: { exp: 75, koin: 180 } },
  { id: 'lurah2', w: 'lurah', lv: 7, n: 'Syukuran desa', tujuan: 'Seluruh warga merayakan kebersamaan di alun-alun.', panggil: 'Kamu sudah menolong banyak orang. Ibu punya rencana besar!',
    minta: ['Ibu ingin mengadakan syukuran untuk seluruh desa.', 'Pekerjaannya banyak, jadi kita bagi menjadi langkah-langkah kecil.', 'Maukah kamu menjadi panitianya?'], terima: 'Ibu percaya padamu. Mulai dari langkah pertama, ya!',
    L: [{ j: 'panen', n: 5, x: 'Siapkan 5 hasil panen', c: 'Petik tanaman yang sudah besar di Ladangku.' }, { j: 'ikan', n: 3, x: 'Siapkan 3 ikan', c: 'Pancing di Danau, kolam Air Terjun, atau dermaga Pantai.' }, { j: 'kayu', n: 5, x: 'Kumpulkan 5 kayu', c: 'Goyang pohon di Ladangku, atau tebang pohon di Hutan.' },
      { ke: 'lin', b: [['panen', 5], ['ikan', 3], ['kayu', 5]], x: 'Bawa bahannya ke Nenek Lin', c: 'Nenek Lin ada di kedainya, di Desa sebelah kiri bawah.', kata: ['Banyak sekali! Nenek akan memasak untuk seluruh desa.', 'Sekarang, ajak yang lain, ya.'] },
      { ke: 'sinta', x: 'Undang Kak Sinta', c: 'Kak Sinta ada di Pantai.', kata: ['Syukuran? Aku bawa es kelapa untuk semua!'] }, { ke: 'karta', x: 'Undang Pak Karta', c: 'Pak Karta ada di Gunung.', kata: ['Aku turun gunung malam ini. Tidak mau ketinggalan!'] },
      { ke: 'lurah', x: 'Laporkan ke Bu Lurah', c: 'Bu Lurah ada di Balai Desa, di Desa sebelah kanan bawah.', kata: ['Semua sudah siap, dan semua warga datang!', 'Tujuan sebesar ini tercapai karena kamu mengerjakannya selangkah demi selangkah.'] }],
    pelajaran: 'Tujuan besar tercapai lewat langkah-langkah kecil.', hadiah: { exp: 120, koin: 300, b: [['jiaozi', 3]] } },
];
}
