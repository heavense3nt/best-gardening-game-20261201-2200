# Taman Ceria 🌻

[![Make the best gardening game](https://img.shields.io/badge/make.fun-best--gardening--game-7ed957)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Pot $100](https://img.shields.io/badge/prize-%24100%20top%2050-gold)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Deadline 3 Des 2026](https://img.shields.io/badge/deadline-3%20Des%202026%2005%3A00%20WIB-blue)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun 2D top-down yang lengkap dan bisa dimainkan offline di browser desktop,
tanpa network request. Cangkul tanah, tanam 8 jenis tanaman, siram, pupuk, usir hama,
panen, lalu jual hasilnya di toko — sambil mengejar misi harian dan berganti musim.

## Cara main

Buka `game/index.html` di Chrome desktop, atau jalankan `node serve.ts` lalu buka
http://localhost:8080.

- **Gerak:** WASD / tombol panah · **Aksi:** klik mouse pada bed
- **Alat (1–5):** 1 Cangkul · 2 Benih · 3 Siram · 4 Pupuk · 5 Panen
- **B** Toko (beli benih & pupuk, jual panen) · **H** Bantuan · **Esc** Jeda · **M** Suara
- **Q/E** ganti benih yang dipilih

## Isi game

- **8 tanaman** (wortel, tomat, bunga matahari, jagung, cabai, stroberi, labu, melon),
  masing-masing dengan waktu tumbuh, harga benih, harga jual, dan hasil panen berbeda.
  Melon hanya di musim panas, labu hanya di musim gugur — pilih tanaman sesuai musim.
- **Tanah hidup:** cangkul dulu, tanam, lalu siram — tanaman hanya tumbuh saat tanah
  basah. Kering 3 hari berturut-turut membuat tanaman layu. Pupuk mempercepat tumbuh 40%.
  Gulma dan hama muncul acak; bersihkan dengan cangkul.
- **Musim & cuaca:** hari 75 detik, 4 musim × 7 hari, kalender musim di HUD.
  Hujan menyiram semua bed otomatis, badai bisa merusak tanaman, salju di musim dingin.
- **Toko & misi:** beli benih dan pupuk, jual panen per jenis atau "Jual Semua".
  Misi harian berhadiah koin dan skor; skor terbaik tersimpan di localStorage.
- **Suara prosedural WebAudio** (tanam, siram, panen, koin, misi) + musik latar lembut,
  tanpa file audio. Animasi: 4 tahap tumbuh per tanaman, partikel air, kupu-kupu,
  burung, awan bergerak, rumput bergoyang, dan tukang kebun yang berjalan dengan
  watering can di tangan saat alat siram aktif.

## Struktur

```
game/index.html        halaman game (canvas 1280x720)
game/src/config.js     tanaman, musim, cuaca, alat, toko, misi
game/src/random.js     RNG deterministik (mulberry32)
game/src/world.js      aturan main murni (tanpa drawing)
game/src/input.js      keyboard + mouse
game/src/render.js     semua gambar canvas 2D + HUD + toko
game/src/audio.js      suara & musik prosedural WebAudio
game/src/shots.js      adegan deterministik untuk screenshot
game/src/main.js       loop game + self-test (?test=1)
```

Lisensi MIT.
