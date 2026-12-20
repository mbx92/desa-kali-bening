# Desa Nenek Lin, versi LAN

Satu komputer menjadi server. HP dan tablet di WiFi yang sama ikut bermain lewat browser. Tidak perlu internet, akun, atau `npm install`.

## Menjalankan

1. Pasang Node.js 22.13 atau lebih baru. Dengan versi lebih lama game tetap jalan, tetapi progres tidak tersimpan di server.
2. Buka Terminal di folder ini, lalu jalankan `node server.js --buka`.
   Bisa juga klik dua kali `mulai.command` (Mac) atau `mulai.bat` (Windows).
3. Browser terbuka otomatis. Pindai kode QR di layar awal dengan tiap HP, atau ketik alamatnya.

Port bawaan 8080. Kalau sedang dipakai, server pindah ke port berikutnya. Port tertentu: `node server.js 9000`.

Kalau Mac menolak membuka `mulai.command`, pakai cara Terminal.

## Cara bermain

**Kendali**

- **HP mendatar:** geser jempol di sisi kiri layar untuk berjalan (analog). Makin jauh digeser, makin cepat.
- **HP tegak:** sentuh tanah atau benda untuk berjalan ke sana.
- **Tombol aksi hijau:** berubah sesuai benda terdekat, yang ditandai lingkaran putih.
- **Komputer:** tombol panah atau WASD untuk jalan, spasi untuk aksi.

Tidak ada pilihan umur, misi, atau akhir permainan. Anak bebas melakukan apa saja di desa:

- **Rumah sendiri:** tiap pemain punya satu lahan di selatan desa (tombol Rumahku). Goyang pohon hijau untuk dapat kayu, bangun gubuk, lalu tingkatkan jadi rumah genting dan rumah bertingkat. Dinding dan atap bisa dicat, halaman bisa dihias.
- **Kebunku:** tanam lobak, wortel, stroberi, atau labu di 6 petak, siram, lalu panen.
- **Ternak:** beli ayam, domba, atau sapi (paling banyak 4), beri makan, lalu ambil telur, wol, atau susunya.
- **Toko Bibi Mei:** jual hasil kebun dan ternak untuk dapat koin.
- **Kebun desa:** tanam, siram, tunggu tumbuh, lalu petik kubis. Kebun ini milik bersama.
- **Masak:** bawa 3 kubis ke Nenek Lin untuk membuat jiaozi, lalu makan di meja bundar sampai habis.
- **Lampion:** ambil dari Pak Chen, lalu gantung di tiang. Sentuh lagi untuk ganti warna.
- **Gong:** mengganti siang dan malam. Kalau jiaozi dan 3 lampion sudah siap, malamnya jadi pesta. Paginya lampion bisa digantung lagi.

Versi lama dengan mode umur 3, 5, dan 7 ada di `cadangan/versi-misi/`. Versi sebelum ada rumah dan ternak ada di `cadangan/versi-simulasi/`.

## Kalau HP tidak bisa membuka

- **Firewall Mac:** kalau muncul pertanyaan izin koneksi masuk untuk `node`, pilih Allow. Cek juga di System Settings > Network > Firewall.
- **Firewall Windows:** izinkan Node.js di jaringan *Private*, sebagai Administrator:
  `netsh advfirewall firewall add rule name="Desa Nenek Lin" dir=in action=allow protocol=TCP localport=8080 profile=private`
- **WiFi tamu atau AP isolation:** perangkat tidak bisa saling melihat. Pakai WiFi utama.
- **Alamat salah:** kalau ada beberapa kartu jaringan, coba alamat lain yang tampil di terminal.

## Isi

- `server.js`: berkas web dan WebSocket
- `simpanan.js`: database progres pemain
- `public/desa.js`: desa 3D, simulasi, dan main bersama (angka tuning di bagian atas; harga dan waktu tumbuh di bagian RUMAH, KEBUN, TERNAK, DAN TOKO)
- `public/masak.js`: kegiatan memasak jiaozi
- `public/lan.js`: penghubung ke server

## Progres pemain

Rumah, koin, kebun, ternak, dan dandanan tiap pemain tersimpan di `data/desa.db` (SQLite) di komputer server. Pemain memilih namanya di layar awal, jadi progresnya bisa dibuka dari perangkat mana pun.

- **Cadangan:** matikan server, lalu salin `data/desa.db`.
- **Satu pemain, satu perangkat:** kalau nama yang sama dibuka di perangkat lain, perangkat yang lama kembali ke layar awal.
- **Server mati sebentar:** perubahan disimpan dulu di browser, lalu dikirim saat server menyala lagi.
- **Tanpa kata sandi:** siapa pun di WiFi yang sama bisa membuka pemain mana pun.

Keadaan desa bersama (kebun desa, lampion, siang dan malam) hanya ada selama masih ada pemain. Jalankan di jaringan rumah saja, jangan dibuka ke internet, karena tidak ada login.

Pustaka: three.js dan qrcode-generator (MIT), font Grandstander dan Nunito (SIL OFL 1.1).
