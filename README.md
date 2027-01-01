# Desa Kali Bening, versi LAN

Satu komputer menjadi server. HP dan tablet di WiFi yang sama ikut bermain lewat browser. Tidak perlu internet, akun, atau `npm install`.

## Menjalankan

1. Pasang Node.js 22.13 atau lebih baru. Dengan versi lebih lama game tetap jalan, tetapi progres tidak tersimpan di server.
2. Buka Terminal di folder ini, lalu jalankan `node server.js --buka`.
   Bisa juga klik dua kali `mulai.command` (Mac) atau `mulai.bat` (Windows).
3. Browser terbuka otomatis. Pindai kode QR di layar awal dengan tiap HP, atau ketik alamatnya.

Port bawaan 8080. Kalau sedang dipakai, server pindah ke port berikutnya. Port tertentu: `node server.js 9000`.

Kalau Mac menolak membuka `mulai.command`, pakai cara Terminal.

## Memasang di Coolify (atau Docker lain)

Folder ini punya `Dockerfile`. Coolify mengambil kodenya dari repositori Git.

1. Di Coolify buat Resource baru dari repositori Git proyek ini, Build Pack **Dockerfile**.
2. Ports Exposes: `3000`.
3. Persistent Storage: tambah Volume Mount dengan tujuan `/app/data`. Tanpa ini progres pemain hilang tiap dipasang ulang.
4. Isi Domains, atau Ports Mappings `8080:3000` supaya bisa dibuka lewat `http://ALAMAT-SERVER:8080`.

Memindahkan progres lama ke sana, dijalankan di server Coolify setelah `data/desa.db` disalin ke situ:

```
docker stop NAMA_KONTAINER
docker cp desa.db NAMA_KONTAINER:/app/data/desa.db
docker start NAMA_KONTAINER
docker exec -u root NAMA_KONTAINER chown node:node /app/data/desa.db
docker restart NAMA_KONTAINER
```

Kode QR di layar awal hanya muncul kalau game dibuka dari komputer servernya sendiri, jadi di Coolify alamatnya dibagikan sendiri.

## Memasang di HP atau tablet

Game bisa dipasang seperti aplikasi: punya ikon sendiri dan terbuka layar penuh tanpa bilah alamat. Servernya tetap harus menyala.

- **Android (Chrome):** browser hanya menawarkan pemasangan kalau game dibuka lewat HTTPS. Di layar awal muncul tombol "Pasang di perangkat ini", atau pilih menu ⋮ > Pasang aplikasi. Lewat alamat `http://192.168...` yang ada hanya "Tambahkan ke layar utama", yang membuat pintasan biasa.
- **iPhone dan iPad (Safari):** tombol Bagikan > Tambah ke Layar Utama. Ini juga jalan lewat `http://`.
- **Komputer (Chrome, Edge):** ikon pasang di bilah alamat, lewat HTTPS atau `localhost`.

Di Coolify, HTTPS didapat dengan mengisi Domains memakai alamat `https://`.

## Cara bermain

**Kendali**

- **HP mendatar:** geser jempol di sisi kiri layar untuk berjalan (analog). Makin jauh digeser, makin cepat.
- **HP tegak:** sentuh tanah atau benda untuk berjalan ke sana.
- **Tombol aksi hijau:** berubah sesuai benda terdekat, yang ditandai lingkaran putih.
- **Komputer:** tombol panah atau WASD untuk jalan, spasi untuk aksi.

Tiap pemain punya ladang sendiri. Desa dipakai bersama.

- **Ladangku:** cangkul tanah, tanam benih, siram tiap hari, lalu panen. Gulma disabit, batu dipalu, tunggul dikapak (tombol aksi memilih alatnya sendiri). Penyiram diisi di kolam ladang atau sumur desa.
- **Kotak kirim:** masukkan hasil panen dan ternak. Koinnya datang besok pagi.
- **Tenaga:** mencangkul, menyabit, memancing, menggali, dan tiap pukulan kapak atau palu memakai 1 tenaga dari 100. Menyiram gratis. Tidur di rumah atau makan (buka Tas) memulihkannya. Tidak ada hukuman kalau tenaga habis atau lupa tidur.
- **Hari dan musim:** satu hari 12 menit, satu musim 8 hari. Tiap musim punya benih sendiri. Hujan menyiram semua tanaman.
- **Tidur:** masuk ke rumah, lalu sentuh kasur. Kalau semua pemain yang sedang main sudah tidur, pagi langsung tiba.
- **Ternak:** beli ayam di toko desa, ternak lain di Peternakan (mula-mula muat 4 ekor). Beri makan tiap hari, besoknya ambil telur, wol, atau susu. Ternak yang sering dielus memberi hasil dua kali lipat.
- **Membangun rumah:** pemain baru mulai dengan tenda dan lahan kosong. Rumah dibangun tahap demi tahap: fondasi, rangka, dinding, atap, lalu pintu dan jendela. Kumpulkan bahannya, masukkan ke tumpukan bahan di depan rumah (boleh dicicil), lalu palu. Dari gubuk, rumah bisa jadi rumah besar, lalu bertingkat; dindingnya papan atau bata, atapnya genting atau sirap kayu. Rumah lama tetap bisa dipakai selama yang baru dibangun. Dinding dan atap bisa dicat, dan rumah bisa ditambah kotak bunga, lampu, teras, serta penunjuk angin.
- **Bahan bangunan:** kayu dan batu dari ladang, hutan, atau gunung; tanah liat digali di tepi Danau; pasir di Pantai. Di meja tukang (kiri rumah), kayu jadi papan dan tembaga jadi paku. Di tungku, tanah liat jadi bata atau genting dan pasir jadi kaca, siap besok pagi.
- **Tempat ternak:** siang cerah mereka merumput di padang. Sore (17.30) mereka berjalan pulang ke kandang merah, dan pagi keluar lagi. Kalau hujan atau salju turun, mereka berteduh di kandang seharian.
- **Rumah:** kumpulkan kayu (goyang pohon sekali sehari, belah tunggul) untuk memperbesar rumah. Dinding dan atap bisa dicat, halaman bisa dihias. Semuanya lewat papan di samping rumah.
- **Masuk bangunan:** rumah dan kandang merah di ladang bisa dimasuki lewat pintunya, juga milik teman yang dikunjungi. Ruang dalam rumah membesar mengikuti tingkatnya. Dapur ada mulai rumah besar, TV dan radio di rumah bertingkat. Di kandang, ternak bisa diberi makan, dielus, dan diambil hasilnya. Keluar lewat keset di pintu.
- **Desa:** Toko Serba Ada (benih, ternak), Pandai Besi (cangkul dan penyiram yang mengenai 3 lalu 9 petak), Kedai Nenek Lin (makanan, memasak jiaozi dari 3 kubis), Balai Desa (kalender, ramalan cuaca, gotong royong).
- **Gotong royong:** semua pemain menyumbang kayu, batu, dan koin di Balai Desa. Ada dua proyek: air mancur alun-alun, dan jembatan yang membuka jalan ke Peternakan.
- **Hutan** (gerbang utara ladang): tebang pohon untuk kayu (sekali sehari tiap pohon), pungut jamur, beri, bunga, atau kenari sesuai musim. Pak Wira si tukang kayu memperluas padang rumput sampai muat 8 ternak.
- **Danau** (gerbang timur hutan atau utara desa): beli pancing di Pondok Pemancing, lempar di dermaga atau tepi danau, tunggu pelampungnya bergerak, lalu tarik. Ikannya berbeda menurut musim, cuaca, dan jam.
- **Peternakan** (di seberang jembatan timur desa): jual domba, sapi, bebek, dan kuda. Setelah punya kuda, tombol Kuda di layar membuat pemain berjalan lebih cepat.
- **Air Terjun** (gerbang utara hutan): pemandian air panas memulihkan 40 tenaga, paling banyak dua kali sehari. Di kolam air terjun ada ikan pelangi. Malam hari ada kunang-kunang.
- **Gunung** (gerbang timur air terjun atau utara danau): batu di lereng bisa dipecah untuk batu dan kadang tembaga. Pintu tambang ada di tebing utara.
- **Tambang:** tiga lantai, tiap lantai 12 batu yang kembali tiap pagi. Batu berbintik berisi bijih: tembaga di lantai 1, perak di lantai 2, emas dan permata di lantai 3. Pandai Besi sekarang butuh bijih (5 tembaga, lalu 5 perak) selain koin untuk meningkatkan alat.
- **Pantai** (gerbang selatan desa): pungut kerang, bintang laut, dan sesekali mutiara. Dermaga untuk memancing ikan laut. Warung pantai menjual es kelapa dan ikan bakar.
- **Misi menolong:** warga yang butuh bantuan punya tanda seru di atas kepalanya. Bicaralah dengannya, lalu kerjakan langkahnya satu per satu. Tanda centang berarti ada yang bisa diserahkan atau disampaikan ke warga itu. Kotak Misi di layar menunjukkan langkah sekarang; sentuh untuk melihat tujuan, semua langkah, dan cara mengerjakannya. Ada 20 misi, dan paling banyak 3 dikerjakan bersamaan.
- **Level dan exp:** exp datang dari misi, dan sedikit dari menanam, memanen, memancing, menambang, menebang, serta memberi makan ternak. Naik level memberi koin dan membuka misi baru.
- **Lemari gaya** (di Tas, Rumah, atau toko Bibi Mei): coba, beli, dan pakai kosmetik untuk kepala, wajah, leher, punggung, dan motif baju. Sebagian terbuka lewat level, sebagian hadiah misi. Kosmetik punggung menggantikan ransel di badan; isi tas tetap aman. Teman melihat gaya yang dipakai.
- **Festival tiap musim** (tanggal 7 dan 8, dikabarkan sejak tanggal 5): Festival Bunga di musim semi (mencari 8 bunga tersembunyi di Desa), Layang-layang di musim panas (menunggu angin lalu menarik tali di Pantai), Panen Raya di musim gugur (memajang 3 jenis hasil panen), dan Lampion di musim dingin (menyalakan 8 lampion lalu menerbangkan harapan). Harinya sama untuk semua pemain, kemajuannya milik masing-masing. Hadiahnya koin, 60 exp, dan satu kosmetik khusus.
- **Suara:** efek, lagu latar tiap area, suara suasana (hujan, ombak, jangkrik malam), dan narator yang membacakan teks gelembung. Tombol pengeras suara di pojok kanan atas mematikan semuanya.
- **Main bersama:** teman terlihat kalau berada di area yang sama. Dari gerbang barat desa, pemain bisa berkunjung ke ladang teman untuk membantu menyiram dan mengelus ternak. Barang bisa diberikan lewat Tas saat berdiri di dekat teman.

Semua area sudah terbuka.

Versi Imlek (sebelum jadi game bertani) ada di `cadangan/versi-imlek/`, lengkap dengan salinan databasenya. Versi yang lebih lama ada di folder `cadangan/` lainnya.

## Mutu grafis

Kalau gambarnya kurang dari kira-kira 45 per detik, game menurunkan mutunya sendiri sedikit demi sedikit: motion blur dimatikan, ketajaman layar dikurangi, lalu bayangan dimatikan. Bentuk dan tekstur benda tidak berubah. Tingkat yang cocok diingat di perangkat itu selama seminggu (`TINGKAT` di `kendali.js`). Di layar 120 Hz gambarnya dibatasi 60 per detik supaya HP tidak cepat panas. Motion blur juga mati kalau perangkat meminta gerakan dikurangi (*reduce motion*).

## Kalau HP tidak bisa membuka

- **Firewall Mac:** kalau muncul pertanyaan izin koneksi masuk untuk `node`, pilih Allow. Cek juga di System Settings > Network > Firewall.
- **Firewall Windows:** izinkan Node.js di jaringan *Private*, sebagai Administrator:
  `netsh advfirewall firewall add rule name="Desa Nenek Lin" dir=in action=allow protocol=TCP localport=8080 profile=private`
- **WiFi tamu atau AP isolation:** perangkat tidak bisa saling melihat. Pakai WiFi utama.
- **Alamat salah:** kalau ada beberapa kartu jaringan, coba alamat lain yang tampil di terminal.

## Isi

- `server.js`: berkas web, WebSocket, jam desa, dan gotong royong
- `simpanan.js`: database progres pemain dan keadaan desa
- `public/lan.js`: penghubung ke server
- `public/masak.js`: kegiatan memasak jiaozi
- `public/audio/`: efek suara, lagu, suasana, dan narator rekaman (daftar dan prompt-nya di `public/audio/README.md`)
- `public/manifest.webmanifest`, `public/sw.js`, `public/ikon/`: supaya game bisa dipasang di perangkat
- `alat/`: skrip untuk menyusun dan memotong rekaman narator
- `public/js/`: permainannya, dimuat berurutan:
  - `inti.js`: layar 3D, pembuat bentuk, suara (angka tuning di bagian atas)
  - `prosedural.js`: pohon, batu, tebing, bukit, tepi air, jalan, dan rumput yang dihitung dari benih (benih sama, bentuk sama di semua perangkat)
  - `bahan.js`: tekstur PBR yang dihitung saat game dibuka, dan daftar warna yang memakai tiap bahan
  - `pekerja-tekstur.js`: menjalankan hitungan tekstur itu di proses terpisah, supaya layar awal cepat tampil
  - `langit.js`: atmospheric scattering, letak matahari, pantulan langit, dan motion blur (`RANA`: makin besar, makin kabur)
  - `panen.js`: bentuk, corak, dan kulit buah dan sayur
  - `ikan.js`: bentuk, corak, dan sisik ikan dan cumi
  - `kayubatu.js`: kayu gelondongan, tunggul, bijih, dan kristal
  - `model.js`: tokoh, hewan, barang dan harga jualnya, bangunan, pohon
  - `rumah.js`: bahan bangunan, resep, tahap membangun, dan bentuk rumah pemain
  - `kosmetik.js`: bentuk, harga, dan syarat kosmetik tokoh
  - `data.js`: tanaman, ternak, harga, dan simpanan pemain
  - `cerita.js`: warga desa dan sapaannya, misi (kalimat, langkah, hadiah), dan angka level
  - `dunia.js`: jam, musim, cuaca, dan perpindahan antar-area
  - `ladang.js`: Ladangku
  - `dalam.js`: bagian dalam rumah dan kandang
  - `desa.js`: desa dan toko-tokonya
  - `hutan.js`, `danau.js`, `ternak.js`: Hutan, Danau, Peternakan (dan kuda tunggangan)
  - `air.js`: air danau yang jernih, dasarnya dihitung per piksel (dipakai lewat `G.airJernih`)
  - `terjun.js`, `gunung.js`, `pantai.js`: Air Terjun dan pemandian, Gunung dan Tambang, Pantai
  - `hud.js`: panel, tas, jam, koin, tenaga
  - `misi.js`: level, kotak dialog warga, dan jalannya misi
  - `tukang.js`: meja tukang, tungku, memalu, dan tempat menggali
  - `festival.js`: festival tiap musim, dari hiasan, kegiatan, sampai hadiahnya
  - `lemari.js`: lemari untuk mencoba, membeli, dan memakai kosmetik
  - `kendali.js`: sentuhan, analog, tombol aksi, kamera
  - `jaringan.js`: main bersama
  - `mulai.js`: layar awal dan pilih pemain

## Progres pemain

Ladang, rumah, koin, tas, ternak, dan dandanan tiap pemain tersimpan di `data/desa.db` (SQLite) di komputer server. Pemain memilih namanya di layar awal, jadi progresnya bisa dibuka dari perangkat mana pun.

- **Cadangan:** matikan server, lalu salin `data/desa.db`.
- **Satu pemain, satu perangkat:** kalau nama yang sama dibuka di perangkat lain, perangkat yang lama kembali ke layar awal.
- **Server mati sebentar:** perubahan disimpan dulu di browser, lalu dikirim saat server menyala lagi.
- **Tanpa kata sandi:** siapa pun di WiFi yang sama bisa membuka pemain mana pun.

Keadaan desa bersama (tanggal, cuaca, gotong royong) juga tersimpan di database itu. Jam desa hanya berjalan selama ada yang bermain. Progres dari versi Imlek ikut terbawa: koin, isi tas, rumah, ternak, dan hiasan. Tanaman yang sedang tumbuh dikembalikan sebagai benih.

Jalankan di jaringan rumah saja, jangan dibuka ke internet, karena tidak ada login.

Pustaka: three.js dan qrcode-generator (MIT), font Grandstander dan Nunito (SIL OFL 1.1).

## Aset pihak lain

Sebagian perabot rumah, hiasan halaman, dan ornamen desa memakai model Kenney dari www.kenney.nl, lisensi CC0. Modelnya diambil dari cabang `kenney` dengan `alat/ambil-perabot.js` menjadi `public/js/perabot-data.js`, dan warnanya diatur di `public/js/perabot.js`.
