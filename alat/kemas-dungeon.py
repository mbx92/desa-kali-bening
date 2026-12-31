#!/usr/bin/env python3
"""Mengemas gambar Dungeon Pack Kenney (folder Angle, 256x512 per gambar) menjadi satu lembar tekstur.

Pakai:  python3 alat/kemas-dungeon.py "<folder>/kenney_isometric-miniature-dungeon/Angle"
Hasil:  public/kenney/dungeon.png  dan  public/kenney/dungeon.js (letak tiap gambar di lembar itu).

Tiap gambar dipotong ke bagian yang berisi, tepinya dilebarkan beberapa piksel supaya sambungan lantai tidak bergaris,
dan warna di bagian tembus pandang diisi warna tetangganya supaya tepi benda tidak berbayang gelap.
"""
import sys, os, glob, json
import numpy as np
from PIL import Image

SUMBER = sys.argv[1]
KELUAR = os.path.join(os.path.dirname(__file__), '..', 'public', 'kenney')
LEBAR, TEPI = 2048, 6

def isi_tembus(a, kali=10):
    """Warna piksel tembus pandang diambil dari tetangga yang berisi (alpha tetap 0)."""
    rgb, al = a[..., :3].astype(np.float32), a[..., 3] > 8
    for _ in range(kali):
        jumlah, n = np.zeros_like(rgb), np.zeros(al.shape, np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            g = np.roll(al, (dy, dx), (0, 1)); jumlah += np.roll(rgb, (dy, dx), (0, 1)) * g[..., None]; n += g
        baru = (~al) & (n > 0); rgb[baru] = jumlah[baru] / n[baru][:, None]; al = al | baru
    a[..., :3] = rgb.astype(np.uint8); return a

gambar = []
for f in sorted(glob.glob(os.path.join(SUMBER, '*.png'))):
    im = Image.open(f).convert('RGBA'); kotak = im.split()[-1].getbbox(); a = np.array(im.crop(kotak))
    a = np.pad(a, ((TEPI, TEPI), (TEPI, TEPI), (0, 0)), mode='edge')            # lebarkan tepi
    # tepi yang dilebarkan hanya dipertahankan di sisi yang memang menyentuh batas gambar (lantai dan dinding selebar kepingan)
    gambar.append((os.path.basename(f)[:-4], kotak, isi_tembus(a)))

gambar.sort(key=lambda g: -g[2].shape[0])
x = y = baris = 0; letak = {}
for nama, kotak, a in gambar:
    t, l = a.shape[:2]
    if x + l > LEBAR: x, y, baris = 0, y + baris, 0
    letak[nama] = (x, y); x += l; baris = max(baris, t)
tinggi = y + baris; tinggi = 1 << (tinggi - 1).bit_length()
lembar = np.zeros((tinggi, LEBAR, 4), np.uint8)
data = {}
for nama, kotak, a in gambar:
    x, y = letak[nama]; t, l = a.shape[:2]; lembar[y:y + t, x:x + l] = a
    # [x dan y di lembar untuk sudut kiri atas bagian berisi, lalu kotak bagian berisi di gambar asal: x, y, lebar, tinggi]
    data[nama] = [x + TEPI, y + TEPI, kotak[0], kotak[1], kotak[2] - kotak[0], kotak[3] - kotak[1]]
# 256 warna cukup untuk batu pasir dan kayu, dan berkasnya jadi seperenam ukuran semula
Image.fromarray(lembar).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(KELUAR, 'dungeon.png'), optimize=True)
with open(os.path.join(KELUAR, 'dungeon.js'), 'w') as f:
    f.write("'use strict';\n// Dibuat oleh alat/kemas-dungeon.py dari Dungeon Pack Kenney (CC0). Jangan diubah dengan tangan.\n")
    f.write('window.DUNGEON = ' + json.dumps({'l': LEBAR, 't': tinggi, 'g': data}, separators=(',', ':')) + ';\n')
print(len(gambar), 'gambar', LEBAR, 'x', tinggi, os.path.getsize(os.path.join(KELUAR, 'dungeon.png')) // 1024, 'KB')
