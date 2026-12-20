# Suara rekaman

Dibuat dengan ElevenLabs (efek dan suasana: Sound Effects v3, lagu: Music v2.5). Daftar ini dipakai kalau ada yang mau dibuat ulang.

Menambah suara baru: taruh berkasnya di sini, lalu daftarkan namanya di `SFX`, `LAGU`, atau `SUASANA` di blok suara `public/js/inti.js`. Berkas `sfx/`, `lagu/`, dan `suasana/` berformat MP3; narator berformat AAC (`.m4a`). Suara yang belum punya rekaman tetap memakai nada sintetis.

## Efek (`sfx/`)

| Berkas | Dipakai saat | Prompt | Durasi |
|---|---|---|---|
| `koin.mp3` | menerima koin, mengambil hasil ternak | Coin pickup, bright soft metallic chime, two quick rising notes, clean, dry, gentle | 1 dtk |
| `cangkul.mp3` | mencangkul | Garden hoe striking soft soil, single dull earthy thud with a light crumble, close, dry | 0,8 dtk |
| `siram.mp3` | menyiram | Watering can pouring water onto garden soil, gentle sprinkle, close, soft | 1,5 dtk |
| `petik.mp3` | memanen | Vegetable plucked out of soil, soft pop with a light leafy rustle, cheerful, close, dry | 0,8 dtk |
| `tanam.mp3` | menanam benih | Small seed pressed into soft soil, single soft pat, close, dry | 0,6 dtk |
| `sabit.mp3` | menyabit gulma | Sickle cutting through grass, single quick sharp swish, close, dry | 0,6 dtk |
| `kapak.mp3` | membelah tunggul, menebang pohon | Axe chopping into a wooden log, single solid chop, close, dry | 0,7 dtk |
| `palu.mp3` | memecah batu (ladang, gunung, tambang) | Hammer striking a rock, single hard clack with small stone chips, close, dry | 0,7 dtk |
| `bangun.mp3` | memalu rumah, memperluas padang rumput | Hammer knocking on a wooden plank, two quick knocks, close, dry | 0,9 dtk |
| `tempa.mp3` | meningkatkan alat di Pandai Besi | Blacksmith hammer on an anvil, two bright metallic clinks, close | 0,9 dtk |
| `pohon.mp3` | menggoyang pohon | Tree branch shaken by hand, leaves rustling briefly, close, soft | 1 dtk |
| `air.mp3` | mengisi penyiram | Watering can being filled from a pond, short pour and small splash, close | 1,3 dtk |
| `pungut.mp3` | memungut barang | Soft cheerful pop, light and airy, item pickup, single, dry | 0,5 dtk |
| `makan.mp3` | makan dari tas | Crunchy bite and two quick chews, cartoon munch, close, dry | 0,8 dtk |
| `lempar.mp3` | melempar pancing | Fishing rod cast, line whizzing through air then a small plop in water | 1,2 dtk |
| `gigit.mp3` | ikan menggigit umpan | Fishing bobber alert, two quick bright wooden blips with a tiny water splash | 0,7 dtk |
| `ayam.mp3` | ayam | Hen clucking, three short clucks, cute, close, dry | 1 dtk |
| `domba.mp3` | domba | Lamb bleating once, short, cute, close, dry | 1 dtk |
| `sapi.mp3` | sapi | Cow mooing once, short and gentle, close, dry | 1,4 dtk |
| `bebek.mp3` | bebek | Duck quacking twice, short, cute, close, dry | 0,9 dtk |
| `kucing.mp3` | mengelus kucing | Kitten meowing once, short and sweet, close, dry | 0,8 dtk |
| `kuda.mp3` | naik atau mengelus kuda | Horse whinny, short and friendly, close, dry | 1,4 dtk |
| `pindah.mp3` | pindah area lewat gerbang | Soft airy whoosh, short gentle transition, light | 0,6 dtk |
| `berhasil.mp3` | berhasil (dapat ikan, bijih, selesai membangun) | Cheerful short success jingle, three quick rising marimba notes, bright, dry | 1,2 dtk |
| `tolak.mp3` | tidak bisa | Soft low wooden double knock, gentle negative blip, dry | 0,5 dtk |
| `rendam.mp3` | berendam di air panas | Gentle splash stepping into warm bath water, soft bubbles, relaxing | 1,6 dtk |
| `tidur.mp3` | mulai tidur | Soft lullaby chime, three slow descending music box notes, gentle, dreamy | 1,6 dtk |
| `pagi.mp3` | bangun pagi | Rooster crowing once at dawn, short, friendly, outdoors | 2 dtk |

## Suasana (`suasana/`), dibuat sebagai putaran tanpa sambungan

| Berkas | Kapan | Prompt | Durasi |
|---|---|---|---|
| `hujan.mp3` | saat hujan (bukan musim dingin, bukan di tambang) | Steady gentle rain falling on leaves and soil, calm, no thunder | 8 dtk |
| `ombak.mp3` | di Pantai | Calm ocean waves lapping on a sandy beach, gentle, distant seagulls | 10 dtk |
| `airterjun.mp3` | di Air Terjun | Small waterfall flowing into a pool, steady soft rushing water, close | 8 dtk |
| `jangkrik.mp3` | malam hari di luar | Night crickets chirping in a quiet field, calm, soft | 8 dtk |

## Lagu (`lagu/`), semuanya 75 detik tanpa vokal

| Berkas | Area | Prompt |
|---|---|---|
| `ladang.mp3` | Ladang, Desa, Peternakan | Cozy pastoral folk instrumental for a children's farming game. Gentle and cheerful, fingerpicked acoustic guitar, bamboo flute melody, soft marimba, light hand percussion, around 92 bpm, warm and calm, bright morning feel, simple memorable melody. Steady energy from start to end with no dramatic build and no fade, so it can repeat. No vocals. |
| `alam.mp3` | Hutan, Danau, Air Terjun | Gentle woodland folk instrumental for a children's game, calm and curious, soft clarinet melody, plucked harp, light pizzicato strings, gentle shaker, around 84 bpm, peaceful and airy. Steady energy from start to end with no dramatic build and no fade, so it can repeat. No vocals. |
| `gunung.mp3` | Gunung, Tambang | Light adventurous folk instrumental for a children's game, mountain trail feel, wooden flute melody, mandolin, soft frame drum, gentle low strings, around 100 bpm, brave but friendly and never scary. Steady energy from start to end with no dramatic build and no fade, so it can repeat. No vocals. |
| `pantai.mp3` | Pantai | Breezy tropical beach instrumental for a children's game, relaxed and sunny, ukulele strumming, soft steel pan melody, light bongos, gentle bass, around 96 bpm, cheerful and laid back. Steady energy from start to end with no dramatic build and no fade, so it can repeat. No vocals. |
| `malam.mp3` | semua area luar pada malam hari | Quiet night lullaby instrumental for a children's farming game, calm and cozy, soft music box melody, warm felt piano, gentle acoustic guitar, around 70 bpm, sleepy and peaceful. Steady energy from start to end with no dramatic build and no fade, so it can repeat. No vocals. |

## Narator (`narator/`)

Suara "Imel - Cheerful Kids Storyteller" (ElevenLabs, voice id `aMfahrPrIAeZCR24Twfe`, model `eleven_v4`). Ada 218 kalimat, satu berkas per kalimat. Nama berkasnya adalah hash dari kalimatnya (huruf kecil), dan daftar lengkapnya ada di `narator/kalimat.json`.

Cara kerjanya di game (`ucap()` di `public/js/inti.js`): teks gelembung dipecah per kalimat, lalu rekaman tiap kalimat diputar berurutan. Kalimat yang belum direkam dilewati. Kalimat berisi nama teman atau angka diucapkan dalam bentuk umumnya lewat daftar `LISAN`, misalnya "Budi datang!" menjadi "Temanku datang!".

Menambah kalimat baru:

1. Tambahkan kalimatnya di `alat/kalimat-narator.js`, lalu jalankan `node alat/kalimat-narator.js <folder>`. Hasilnya `kalimat.json` dan naskah `batch-NN.txt`.
2. Rekam tiap naskah dengan suara dan model di atas. Hasil ElevenLabs harus menyertakan waktu tiap kata (`words`).
3. Jalankan `node alat/potong-narator.js <status.json> <kalimat.json> <folder-kerja> public/audio/narator`. Skrip ini memotong per kalimat dan memakai `afconvert` (macOS) untuk membuat berkas `.m4a`.
