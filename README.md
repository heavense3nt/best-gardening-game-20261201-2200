# 🌻 Taman Ceria — Game Berkebun

[![make.fun](https://img.shields.io/badge/make.fun-bounty-ff5c8a)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://img.shields.io/badge/rank-awaiting%20judging-blue)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://img.shields.io/badge/reward-%24100%20pool-gold)](https://make.fun/c/best-gardening-game-20261201-2200)

Game berkebun 2D top-down untuk bounty [Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200) di make.fun. Gali tanah, tanam benih, siram, beri pupuk, panen — lewati 4 musim dengan cuaca yang berubah-ubah.

## Cara main

Buka `game/index.html` di desktop Chrome (atau `node serve.ts` lalu buka http://localhost:8080). Tanpa build step, tanpa network request.

| Tombol | Fungsi |
| ------ | ------ |
| 1–5 / klik panel | Ganti alat: Cangkul, Benih, Siram, Pupuk, Panen |
| Klik bed | Pakai alat yang aktif di bed itu |
| B | Toko — beli benih & pupuk, jual panen |
| N | Lewati ke hari berikut (tanaman tumbuh semalam) |
| H | Bantuan |
| M | Suara hidup/mati |
| Esc / P | Jeda |
| WASD / panah | Gerakkan tukang kebun |

## Isi game

- **8 tanaman** (wortel, tomat, bunga matahari, jagung, cabai, stroberi, labu, melon) dengan waktu tumbuh, harga benih, harga jual, dan hasil panen yang berbeda — beberapa hanya tumbuh di musim tertentu.
- **Tanah kering/basah**: tanaman hanya tumbuh di hari saat tanahnya basah; 3 hari kering berturut-turut bikin tanaman layu.
- **Pupuk** (+40% tumbuh), **gulma** dan **hama** yang harus dicabut/diusir dengan cangkul.
- **Siklus hari + 4 musim** (tiap musim 7 hari) dengan kalender musim di layar; musim mengubah kecepatan tumbuh dan tanaman yang bisa ditanam.
- **Cuaca**: cerah, hujan (menyiram semua bed otomatis), badai (bisa merusak tanaman).
- **Toko benih + jual panen** dengan koin, **misi harian** berhadiah, **skor + skor terbaik**.
- **Suara prosedural WebAudio** (tanam, siram, panen, koin) + musik latar lembut — tanpa file audio.
- **Animasi**: tanaman tumbuh bertahap, partikel air, kupu-kupu, burung, awan bergerak, rumput bergoyang, hujan/salju.

## Struktur

- `game/index.html` — halaman game
- `game/src/config.js` — semua angka tuning, tanaman, musim, warna
- `game/src/random.js` — RNG berseed (screenshot reproduksibel)
- `game/src/world.js` — aturan & state kebun (tanpa drawing)
- `game/src/input.js` — keyboard + mouse
- `game/src/render.js` — semua gambar canvas + overlay
- `game/src/audio.js` — efek suara & musik WebAudio prosedural
- `game/src/shots.js` — staging 4 scene screenshot
- `game/src/main.js` — boot & loop utama
- `main.ts` — program hand-in (Node 22): menyalin `game/` + `screenshots/` ke `/output` dan menulis `dossier.json`

## Screenshot

`shots.json` memetakan 4 screenshot ke scene gamenya (`?shot=cover|shop|season|harvest&seed=7`).

## Lisensi

MIT — lihat `LICENSE`.
