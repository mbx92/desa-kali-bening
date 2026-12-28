'use strict';
// Menghitung tekstur di proses terpisah. Rumusnya tetap di bahan.js; di sini hanya disediakan pengganti kecil
// untuk bagian layar 3D yang tidak ada di proses ini.
self.THREE = { DataArrayTexture: class {} };
self.G = { PI: Math.PI, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), TM: {}, LAMP: {} };
importScripts('prosedural.js', 'bahan.js');
const D = G.hitungLarik();
postMessage(D, [D.buffer]);
