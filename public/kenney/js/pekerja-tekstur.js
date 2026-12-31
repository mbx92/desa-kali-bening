'use strict';
// Menghitung tekstur game lama di proses terpisah, supaya layar tidak macet saat dibuka. Sama dengan js/pekerja-tekstur.js,
// hanya letak berkasnya berbeda karena halaman ini ada di dalam folder kenney/.
self.THREE = { DataArrayTexture: class {} };
self.G = { PI: Math.PI, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), TM: {}, LAMP: {} };
importScripts('../../js/prosedural.js', '../../js/bahan.js');
const D = G.hitungLarik();
postMessage(D, [D.buffer]);
