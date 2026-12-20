# Desa Nenek Lin, versi LAN

Satu komputer menjadi server. HP dan tablet di WiFi yang sama ikut bermain lewat browser. Tidak perlu internet, akun, atau `npm install`.

## Menjalankan

1. Pasang Node.js 18 atau lebih baru.
2. Buka Terminal di folder ini, lalu jalankan `node server.js --buka`.
   Bisa juga klik dua kali `mulai.command` (Mac) atau `mulai.bat` (Windows).
3. Browser terbuka otomatis. Pindai kode QR di layar awal dengan tiap HP, atau ketik alamatnya.

Port bawaan 8080. Kalau sedang dipakai, server pindah ke port berikutnya. Port tertentu: `node server.js 9000`.

Kalau Mac menolak membuka `mulai.command`, pakai cara Terminal.

## Cara bermain

Tidak ada pilihan umur, misi, atau akhir permainan. Anak bebas melakukan apa saja di desa:

- **Kebun:** tanam, siram, tunggu tumbuh, lalu petik kubis ke keranjang.
- **Masak:** bawa 3 kubis ke Nenek Lin untuk membuat jiaozi, lalu makan di meja bundar sampai habis.
- **Lampion:** ambil dari Pak Chen, lalu gantung di tiang. Sentuh lagi untuk ganti warna.
- **Gong:** mengganti siang dan malam. Kalau jiaozi dan 3 lampion sudah siap, malamnya jadi pesta. Paginya lampion bisa digantung lagi.

Versi lama dengan mode umur 3, 5, dan 7 ada di `cadangan/versi-misi/`.

## Kalau HP tidak bisa membuka

- **Firewall Mac:** kalau muncul pertanyaan izin koneksi masuk untuk `node`, pilih Allow. Cek juga di System Settings > Network > Firewall.
- **Firewall Windows:** izinkan Node.js di jaringan *Private*, sebagai Administrator:
  `netsh advfirewall firewall add rule name="Desa Nenek Lin" dir=in action=allow protocol=TCP localport=8080 profile=private`
- **WiFi tamu atau AP isolation:** perangkat tidak bisa saling melihat. Pakai WiFi utama.
- **Alamat salah:** kalau ada beberapa kartu jaringan, coba alamat lain yang tampil di terminal.

## Isi

- `server.js`: berkas web dan WebSocket
- `public/desa.js`: desa 3D, simulasi, dan main bersama (angka tuning di bagian atas)
- `public/masak.js`: kegiatan memasak jiaozi
- `public/lan.js`: penghubung ke server

Keadaan desa hanya ada selama masih ada pemain. Jalankan di jaringan rumah saja, jangan dibuka ke internet, karena tidak ada login.

Pustaka: three.js dan qrcode-generator (MIT), font Grandstander dan Nunito (SIL OFL 1.1).
