// Service worker Desa Kali Bening. Sengaja tidak menyimpan apa pun: game selalu butuh servernya,
// dan berkas yang tersimpan bisa membuat perangkat memakai kode lama. Berkas ini ada supaya
// browser yang masih mensyaratkan service worker mau menawarkan "Pasang aplikasi".
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
