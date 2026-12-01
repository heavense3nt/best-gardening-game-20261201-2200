// Taman Ceria — config.js
// Semua angka penyeimbang game: tanaman, musim, cuaca, alat, toko, misi.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  TC.CANVAS_W = 1280;
  TC.CANVAS_H = 720;
  TC.DAY_SECONDS = 75; // satu hari game = 75 detik
  TC.DAYS_PER_SEASON = 7;
  TC.BED_COLS = 6;
  TC.BED_ROWS = 4;
  TC.BED_W = 118;
  TC.BED_H = 74;
  TC.BED_GAP_X = 26;
  TC.BED_GAP_Y = 22;
  TC.BED_ORIGIN_X = 210;
  TC.BED_ORIGIN_Y = 118;
  TC.START_COINS = 50;
  TC.FERTILIZER_PRICE = 6;
  TC.FERTILIZER_BOOST = 1.4; // pupuk mempercepat tumbuh 40%
  TC.WILT_DRY_DAYS = 3; // tanah kering 3 hari berturut-turut -> layu

  // Musim: nama, warna langit, warna rumput, laju tumbuh, salju.
  TC.SEASONS = [
    { id: 'semi', name: 'Musim Semi', sky: ['#bfe8ff', '#e8f7ff'], grass: '#7ec850', grassDark: '#5da83a', growth: 1.0, snow: false },
    { id: 'panas', name: 'Musim Panas', sky: ['#8fd4ff', '#fff3b0'], grass: '#69b844', grassDark: '#4c9a30', growth: 1.2, snow: false },
    { id: 'gugur', name: 'Musim Gugur', sky: ['#ffd9a0', '#ffeecf'], grass: '#c9a13b', grassDark: '#a67c2e', growth: 0.9, snow: false },
    { id: 'dingin', name: 'Musim Dingin', sky: ['#cfd8e6', '#eef2f7'], grass: '#b8c4a8', grassDark: '#93a184', growth: 0.5, snow: true }
  ];

  // Tanaman: waktu tumbuh (hari), harga benih, harga jual, hasil panen, musim tanam.
  TC.CROPS = [
    { id: 'wortel', name: 'Wortel', days: 3, seed: 5, sell: 12, yield: 2, seasons: ['semi', 'panas', 'gugur', 'dingin'], leaf: '#3f9e2e', fruit: '#ff7f2a', desc: 'Tumbuh cepat, tahan segala musim.' },
    { id: 'tomat', name: 'Tomat', days: 4, seed: 10, sell: 22, yield: 2, seasons: ['semi', 'panas', 'gugur'], leaf: '#2f8f2f', fruit: '#e33b2f', desc: 'Buah merah segar, favorit pasar.' },
    { id: 'matahari', name: 'Bunga Matahari', days: 5, seed: 8, sell: 25, yield: 1, seasons: ['semi', 'panas'], leaf: '#4a9e3a', fruit: '#ffcf2e', desc: 'Menengadah ke matahari, cantik dipandang.' },
    { id: 'jagung', name: 'Jagung', days: 6, seed: 12, sell: 30, yield: 2, seasons: ['panas', 'gugur'], leaf: '#4d9c33', fruit: '#ffd94d', desc: 'Tongkol manis, panen melimpah.' },
    { id: 'cabai', name: 'Cabai', days: 5, seed: 15, sell: 35, yield: 3, seasons: ['panas'], leaf: '#2e7d32', fruit: '#d21f1f', desc: 'Pedasnya nendang, harga jual tinggi.' },
    { id: 'stroberi', name: 'Stroberi', days: 4, seed: 14, sell: 28, yield: 3, seasons: ['semi', 'panas'], leaf: '#3d8b37', fruit: '#ff4d6d', desc: 'Manis dan harum, cepat berbuah.' },
    { id: 'labu', name: 'Labu', days: 7, seed: 18, sell: 45, yield: 1, seasons: ['gugur'], leaf: '#5a8f2e', fruit: '#ff8c1a', desc: 'Raksasa musim gugur, hadiah besar.' },
    { id: 'melon', name: 'Melon', days: 6, seed: 20, sell: 55, yield: 1, seasons: ['panas'], leaf: '#3f8f3a', fruit: '#7ed957', desc: 'Hanya di musim panas, paling mahal.' }
  ];
  TC.CROP_BY_ID = {};
  TC.CROPS.forEach(function (c) { TC.CROP_BY_ID[c.id] = c; });

  // Alat 1-5.
  TC.TOOLS = [
    { id: 'cangkul', name: 'Cangkul', key: '1', hint: 'Cangkul tanah / bersihkan gulma & hama' },
    { id: 'benih', name: 'Benih', key: '2', hint: 'Tanam benih yang dipilih' },
    { id: 'siram', name: 'Siram', key: '3', hint: 'Siram bed agar tanaman tumbuh' },
    { id: 'pupuk', name: 'Pupuk', key: '4', hint: 'Pupuk: tumbuh 40% lebih cepat' },
    { id: 'panen', name: 'Panen', key: '5', hint: 'Panen tanaman yang sudah matang' }
  ];

  // Cuaca: peluang per hari.
  TC.WEATHER = {
    cerah: { name: 'Cerah', weight: 55 },
    hujan: { name: 'Hujan', weight: 25 },
    badai: { name: 'Badai', weight: 10 },
    salju: { name: 'Salju', weight: 10 }
  };
  TC.STORM_DAMAGE_CHANCE = 0.18; // tiap bed bertanaman saat badai
  TC.WEED_CHANCE_PER_DAY = 0.16; // tiap bed
  TC.PEST_CHANCE_PER_DAY = 0.10; // tiap bed bertanaman

  // Misi harian.
  TC.MISSION_TYPES = [
    { kind: 'plant', text: 'Tanam {n} tanaman', min: 3, max: 6 },
    { kind: 'water', text: 'Siram {n} bed', min: 6, max: 10 },
    { kind: 'harvest', text: 'Panen {n} tanaman', min: 3, max: 6 },
    { kind: 'earn', text: 'Kumpulkan {n} koin dari jualan', min: 40, max: 120 },
    { kind: 'weed', text: 'Bersihkan {n} gulma/hama', min: 2, max: 4 }
  ];
  TC.MISSION_REWARD_COINS = 25;
  TC.MISSION_REWARD_SCORE = 60;

  TC.SCORE_HARVEST = 10; // per unit panen
  TC.SCORE_PLANT = 2;
  TC.SCORE_WATER = 1;

  window.TC = TC;
})();
