// Taman Ceria — shots.js
// Penyiapan adegan deterministik untuk screenshot: bed multi-tahap, watering can,
// inventaris, kalender musim, toko, dan panen. Dipakai via ?shot=N di URL.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  // Tanam pola acak tahap tumbuh di semua bed untuk tampilan kebun yang hidup.
  function fillGarden(world, stagePlan) {
    var cropIds = ['wortel', 'tomat', 'matahari', 'jagung', 'cabai', 'stroberi', 'labu', 'melon'];
    world.beds.forEach(function (bed, i) {
      bed.tilled = true;
      bed.wet = i % 3 !== 0;
      var plan = stagePlan[i % stagePlan.length];
      if (plan.crop) {
        bed.crop = plan.crop;
        bed.growth = plan.growth;
        bed.fertilized = i % 5 === 0;
      }
      if (i % 9 === 4) bed.weed = true;
    });
    // Pastikan semua 8 tanaman tampil.
    cropIds.forEach(function (id, k) {
      var bed = world.beds[k * 3];
      bed.crop = id;
      bed.growth = [0.15, 0.4, 0.65, 1.0][k % 4];
      bed.tilled = true;
    });
  }

  function applyShot(world, n) {
    world.started = true;
    world.paused = false;
    world.helpOpen = false;
    world.shopOpen = false;
    world.coins = 128;
    world.score = 340;
    world.seeds = { wortel: 5, tomat: 3, matahari: 2, jagung: 4, cabai: 1, stroberi: 2, labu: 0, melon: 1 };
    world.fertilizer = 3;
    world.harvest = { wortel: 4, tomat: 2, matahari: 1, jagung: 0, cabai: 3, stroberi: 5, labu: 0, melon: 0 };
    if (n === 1) {
      // COVER: kebun multi-tahap + watering can di tangan + inventaris + kalender.
      world.tool = 'siram';
      world.selectedSeed = 'tomat';
      world.seasonIndex = 0; world.day = 3; world.dayTime = 34;
      world.weather = 'cerah';
      world.gardener.x = 640; world.gardener.y = 545;
      fillGarden(world, [
        { crop: 'wortel', growth: 0.15 }, { crop: 'tomat', growth: 0.45 },
        { crop: 'matahari', growth: 0.7 }, { crop: 'jagung', growth: 1.0 },
        { crop: 'stroberi', growth: 0.3 }, { crop: 'cabai', growth: 1.0 }
      ]);
      world.beds[2].pest = true;
      TC.toast(world, 'Selamat datang di Taman Ceria!', 'good');
    } else if (n === 2) {
      // TOKO: panel toko terbuka di atas kebun.
      world.tool = 'cangkul';
      world.seasonIndex = 1; world.day = 5; world.dayTime = 52;
      world.weather = 'cerah';
      world.gardener.x = 300; world.gardener.y = 545;
      world.shopOpen = true;
      fillGarden(world, [
        { crop: 'melon', growth: 0.8 }, { crop: 'cabai', growth: 0.5 },
        { crop: 'jagung', growth: 1.0 }, { crop: 'tomat', growth: 0.35 }
      ]);
    } else if (n === 3) {
      // MUSIM: musim gugur + hujan, labu & jagung, kalender gugur.
      world.tool = 'benih';
      world.selectedSeed = 'labu';
      world.seasonIndex = 2; world.day = 6; world.dayTime = 20;
      world.weather = 'hujan';
      world.gardener.x = 760; world.gardener.y = 540;
      fillGarden(world, [
        { crop: 'labu', growth: 0.9 }, { crop: 'jagung', growth: 1.0 },
        { crop: 'tomat', growth: 0.55 }, { crop: 'wortel', growth: 0.25 }
      ]);
      world.beds.forEach(function (b) { if (b.tilled) b.wet = true; });
      TC.toast(world, 'Hujan turun — semua bed tersiram!', 'good');
    } else if (n === 4) {
      // PANEN: tanaman matang siap panen + misi selesai + skor tinggi.
      world.tool = 'panen';
      world.selectedSeed = 'melon';
      world.seasonIndex = 1; world.day = 2; world.dayTime = 60;
      world.weather = 'cerah';
      world.score = 860;
      world.gardener.x = 900; world.gardener.y = 545;
      fillGarden(world, [
        { crop: 'melon', growth: 1.0 }, { crop: 'cabai', growth: 1.0 },
        { crop: 'stroberi', growth: 1.0 }, { crop: 'jagung', growth: 0.7 }
      ]);
      world.missions.forEach(function (m) { m.done = true; });
      world.missionProgress = { plant: 6, water: 10, harvest: 6, earn: 120, weed: 4 };
      TC.toast(world, 'Misi selesai! +25 koin, +60 skor', 'good');
      TC.floatText(world, 700, 200, '+55 koin', '#ffd94d');
    }
    return world;
  }

  TC.applyShot = applyShot;
  window.TC = TC;
})();
