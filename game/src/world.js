// Taman Ceria — world.js
// Aturan main murni (tanpa drawing): bed, tanaman, musim, cuaca, toko, misi, skor.
(function () {
  'use strict';
  var TC = window.TC || (window.TC = {});

  function makeBed(col, row) {
    return {
      col: col, row: row,
      x: TC.BED_ORIGIN_X + col * (TC.BED_W + TC.BED_GAP_X),
      y: TC.BED_ORIGIN_Y + row * (TC.BED_H + TC.BED_GAP_Y),
      w: TC.BED_W, h: TC.BED_H,
      tilled: false, crop: null, growth: 0, wet: false, dryDays: 0,
      fertilized: false, weed: false, pest: false, wilted: false, dead: false
    };
  }

  function createWorld(seed) {
    var rng = new TC.Random(seed);
    var beds = [];
    var r, c;
    for (r = 0; r < TC.BED_ROWS; r++) {
      for (c = 0; c < TC.BED_COLS; c++) beds.push(makeBed(c, r));
    }
    var world = {
      rng: rng,
      beds: beds,
      day: 1,               // hari dalam musim (1..7)
      seasonIndex: 0,       // 0 semi, 1 panas, 2 gugur, 3 dingin
      totalDays: 1,
      dayTime: 0,           // detik dalam hari ini (0..75)
      weather: 'cerah',
      coins: TC.START_COINS,
      score: 0,
      bestScore: 0,
      seeds: { wortel: 2, tomat: 2, matahari: 0, jagung: 0, cabai: 0, stroberi: 0, labu: 0, melon: 0 },
      fertilizer: 1,
      harvest: { wortel: 0, tomat: 0, matahari: 0, jagung: 0, cabai: 0, stroberi: 0, labu: 0, melon: 0 },
      gardener: { x: 640, y: 560, speed: 230, dir: 1, moving: false, walkPhase: 0 },
      tool: 'cangkul',
      selectedSeed: 'wortel',
      missions: [],
      missionProgress: {},
      toasts: [],
      stats: { planted: 0, watered: 0, harvested: 0, earned: 0, cleaned: 0 },
      paused: false,
      shopOpen: false,
      helpOpen: false,
      muted: false,
      started: false,
      particles: [],
      floats: [],           // teks melayang (+koin, +skor)
      events: []            // antrean bunyi: 'plant','water','harvest','coin','mission','error','click'
    };
    try { world.bestScore = parseInt(localStorage.getItem('tamanCeriaBest') || '0', 10) || 0; } catch (e) { world.bestScore = 0; }
    rollWeather(world);
    makeMissions(world);
    return world;
  }

  function seasonOf(world) { return TC.SEASONS[world.seasonIndex]; }
  function cropOf(bed) { return bed.crop ? TC.CROP_BY_ID[bed.crop] : null; }
  function stageOf(bed) {
    if (!bed.crop) return -1;
    if (bed.growth >= 1) return 3;
    return Math.min(3, Math.floor(bed.growth * 4));
  }
  function isMature(bed) { return !!bed.crop && bed.growth >= 1 && !bed.wilted; }
  function canPlantInSeason(cropId, world) {
    return TC.CROP_BY_ID[cropId].seasons.indexOf(seasonOf(world).id) >= 0;
  }
  function bedAt(world, x, y) {
    for (var i = 0; i < world.beds.length; i++) {
      var b = world.beds[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
    }
    return null;
  }

  function toast(world, text, kind) {
    world.toasts.push({ text: text, kind: kind || 'info', t: 0, life: 3.2 });
    if (world.toasts.length > 4) world.toasts.shift();
  }
  function floatText(world, x, y, text, color) {
    world.floats.push({ x: x, y: y, text: text, color: color || '#fff', t: 0, life: 1.4 });
  }
  function addScore(world, n) {
    world.score += n;
    if (world.score > world.bestScore) {
      world.bestScore = world.score;
      try { localStorage.setItem('tamanCeriaBest', String(world.bestScore)); } catch (e) {}
    }
  }
  function emit(world, sound) { world.events.push(sound); }

  // ---- cuaca ----
  function rollWeather(world) {
    var season = seasonOf(world);
    var weights = {};
    var k;
    for (k in TC.WEATHER) weights[k] = TC.WEATHER[k].weight;
    if (season.snow) { weights.salju = 45; weights.hujan = 5; weights.badai = 5; }
    if (season.id === 'panas') { weights.hujan = 15; weights.cerah = 70; }
    world.weather = world.rng.weighted(weights);
    if (world.weather === 'hujan') {
      world.beds.forEach(function (b) { if (b.tilled) { b.wet = true; b.dryDays = 0; } });
    }
  }

  // ---- misi harian ----
  function makeMissions(world) {
    var types = TC.MISSION_TYPES.slice();
    // acak urutan lalu ambil 3
    for (var i = types.length - 1; i > 0; i--) {
      var j = Math.floor(world.rng.next() * (i + 1));
      var tmp = types[i]; types[i] = types[j]; types[j] = tmp;
    }
    world.missions = types.slice(0, 3).map(function (t) {
      var n = world.rng.int(t.min, t.max);
      return { kind: t.kind, text: t.text.replace('{n}', String(n)), target: n, done: false, claimed: false };
    });
    world.missionProgress = { plant: 0, water: 0, harvest: 0, earn: 0, weed: 0 };
  }
  function bumpMission(world, kind, n) {
    world.missionProgress[kind] = (world.missionProgress[kind] || 0) + (n || 1);
    world.missions.forEach(function (m) {
      if (!m.done && m.kind === kind && world.missionProgress[kind] >= m.target) {
        m.done = true;
        world.coins += TC.MISSION_REWARD_COINS;
        addScore(world, TC.MISSION_REWARD_SCORE);
        toast(world, 'Misi selesai! +' + TC.MISSION_REWARD_COINS + ' koin, +' + TC.MISSION_REWARD_SCORE + ' skor', 'good');
        emit(world, 'mission');
      }
    });
  }

  // ---- aksi alat ----
  // Mengembalikan {ok, msg} untuk feedback.
  function useTool(world, bed) {
    if (!bed) return { ok: false };
    var tool = world.tool;
    if (tool === 'cangkul') return useHoe(world, bed);
    if (tool === 'benih') return useSeed(world, bed);
    if (tool === 'siram') return useWater(world, bed);
    if (tool === 'pupuk') return useFertilizer(world, bed);
    if (tool === 'panen') return useHarvest(world, bed);
    return { ok: false };
  }

  function useHoe(world, bed) {
    if (bed.weed) {
      bed.weed = false;
      bumpMission(world, 'weed', 1);
      world.stats.cleaned++;
      emit(world, 'hoe');
      return { ok: true, msg: 'Gulma dibersihkan!' };
    }
    if (bed.pest) {
      bed.pest = false;
      bumpMission(world, 'weed', 1);
      world.stats.cleaned++;
      emit(world, 'hoe');
      return { ok: true, msg: 'Hama diusir!' };
    }
    if (bed.dead || bed.wilted) {
      bed.crop = null; bed.growth = 0; bed.wilted = false; bed.dead = false; bed.dryDays = 0;
      emit(world, 'hoe');
      return { ok: true, msg: 'Tanaman layu dibersihkan.' };
    }
    if (!bed.tilled) {
      bed.tilled = true; bed.wet = false;
      emit(world, 'hoe');
      return { ok: true, msg: 'Tanah dicangkul, siap ditanam.' };
    }
    return { ok: false, msg: 'Bed ini sudah dicangkul.' };
  }

  function useSeed(world, bed) {
    var crop = TC.CROP_BY_ID[world.selectedSeed];
    if (!bed.tilled) return { ok: false, msg: 'Cangkul dulu bed-nya!' };
    if (bed.crop) return { ok: false, msg: 'Bed ini sudah ada tanamannya.' };
    if (bed.weed) return { ok: false, msg: 'Bersihkan gulma dulu!' };
    if (!canPlantInSeason(crop.id, world)) {
      emit(world, 'error');
      return { ok: false, msg: crop.name + ' tidak tumbuh di ' + seasonOf(world).name + '!' };
    }
    if ((world.seeds[crop.id] || 0) <= 0) {
      emit(world, 'error');
      return { ok: false, msg: 'Benih ' + crop.name + ' habis, beli di toko (B).' };
    }
    world.seeds[crop.id]--;
    bed.crop = crop.id; bed.growth = 0; bed.dryDays = 0; bed.wilted = false; bed.dead = false;
    world.stats.planted++;
    addScore(world, TC.SCORE_PLANT);
    bumpMission(world, 'plant', 1);
    emit(world, 'plant');
    return { ok: true, msg: crop.name + ' ditanam!' };
  }

  function useWater(world, bed) {
    if (!bed.tilled) return { ok: false, msg: 'Cangkul dulu bed-nya!' };
    if (bed.wet) return { ok: false, msg: 'Bed ini sudah basah.' };
    bed.wet = true; bed.dryDays = 0;
    if (bed.wilted) { bed.wilted = false; }
    world.stats.watered++;
    addScore(world, TC.SCORE_WATER);
    bumpMission(world, 'water', 1);
    emit(world, 'water');
    spawnWaterParticles(world, bed);
    return { ok: true, msg: 'Bed disiram.' };
  }

  function useFertilizer(world, bed) {
    if (!bed.crop) return { ok: false, msg: 'Tidak ada tanaman di bed ini.' };
    if (bed.fertilized) return { ok: false, msg: 'Bed ini sudah dipupuk.' };
    if (world.fertilizer <= 0) {
      emit(world, 'error');
      return { ok: false, msg: 'Pupuk habis, beli di toko (B).' };
    }
    world.fertilizer--;
    bed.fertilized = true;
    emit(world, 'fertilize');
    return { ok: true, msg: 'Pupuk diberikan, tumbuh 40% lebih cepat!' };
  }

  function useHarvest(world, bed) {
    if (!bed.crop) return { ok: false, msg: 'Tidak ada tanaman di bed ini.' };
    if (!isMature(bed)) {
      emit(world, 'error');
      return { ok: false, msg: 'Belum matang, sabar ya!' };
    }
    var crop = cropOf(bed);
    world.harvest[crop.id] = (world.harvest[crop.id] || 0) + crop.yield;
    addScore(world, TC.SCORE_HARVEST * crop.yield);
    world.stats.harvested++;
    bumpMission(world, 'harvest', 1);
    floatText(world, bed.x + bed.w / 2, bed.y, '+' + crop.yield + ' ' + crop.name, '#ffe14d');
    bed.crop = null; bed.growth = 0; bed.fertilized = false; bed.wilted = false; bed.dryDays = 0;
    emit(world, 'harvest');
    return { ok: true, msg: 'Panen ' + crop.name + ' x' + crop.yield + '!' };
  }

  function spawnWaterParticles(world, bed) {
    for (var i = 0; i < 14; i++) {
      world.particles.push({
        kind: 'water', x: bed.x + world.rng.float(10, bed.w - 10), y: bed.y + world.rng.float(4, 18),
        vx: world.rng.float(-14, 14), vy: world.rng.float(40, 90), t: 0, life: world.rng.float(0.4, 0.8)
      });
    }
  }

  // ---- toko ----
  function buySeed(world, cropId) {
    var crop = TC.CROP_BY_ID[cropId];
    if (world.coins < crop.seed) { emit(world, 'error'); return { ok: false, msg: 'Koin tidak cukup!' }; }
    world.coins -= crop.seed;
    world.seeds[cropId] = (world.seeds[cropId] || 0) + 1;
    emit(world, 'coin');
    return { ok: true, msg: 'Beli benih ' + crop.name + '.' };
  }
  function buyFertilizer(world) {
    if (world.coins < TC.FERTILIZER_PRICE) { emit(world, 'error'); return { ok: false, msg: 'Koin tidak cukup!' }; }
    world.coins -= TC.FERTILIZER_PRICE;
    world.fertilizer++;
    emit(world, 'coin');
    return { ok: true, msg: 'Beli 1 pupuk.' };
  }
  function sellCrop(world, cropId, all) {
    var n = world.harvest[cropId] || 0;
    if (n <= 0) return { ok: false, msg: 'Tidak ada ' + TC.CROP_BY_ID[cropId].name + ' untuk dijual.' };
    var amount = all ? n : 1;
    var gain = amount * TC.CROP_BY_ID[cropId].sell;
    world.harvest[cropId] -= amount;
    world.coins += gain;
    world.stats.earned += gain;
    bumpMission(world, 'earn', gain);
    floatText(world, 640, 120, '+' + gain + ' koin', '#ffd94d');
    emit(world, 'coin');
    return { ok: true, msg: 'Jual ' + amount + ' ' + TC.CROP_BY_ID[cropId].name + ' (+' + gain + ' koin).' };
  }
  function sellAll(world) {
    var total = 0, count = 0;
    TC.CROPS.forEach(function (c) {
      var n = world.harvest[c.id] || 0;
      if (n > 0) { total += n * c.sell; count += n; world.harvest[c.id] = 0; }
    });
    if (count === 0) return { ok: false, msg: 'Tidak ada panen untuk dijual.' };
    world.coins += total;
    world.stats.earned += total;
    bumpMission(world, 'earn', total);
    floatText(world, 640, 120, '+' + total + ' koin', '#ffd94d');
    emit(world, 'coin');
    return { ok: true, msg: 'Jual semua panen: +' + total + ' koin!' };
  }

  // ---- pergantian hari ----
  function advanceDay(world) {
    world.dayTime = 0;
    world.totalDays++;
    world.day++;
    if (world.day > TC.DAYS_PER_SEASON) {
      world.day = 1;
      world.seasonIndex = (world.seasonIndex + 1) % TC.SEASONS.length;
      toast(world, seasonOf(world).name + ' tiba!', 'good');
    }
    // Pertumbuhan + kekeringan + gulma/hama + badai.
    world.beds.forEach(function (b) {
      if (b.crop && !b.dead) {
        if (b.wet) {
          var rate = seasonOf(world).growth * (b.fertilized ? TC.FERTILIZER_BOOST : 1);
          if (!b.wilted && !b.pest) b.growth = Math.min(1, b.growth + rate / TC.CROP_BY_ID[b.crop].days);
          b.dryDays = 0;
        } else {
          b.dryDays++;
          if (b.dryDays >= TC.WILT_DRY_DAYS && !b.wilted) {
            b.wilted = true;
            toast(world, 'Tanaman di bed layu karena kering!', 'bad');
          }
        }
        if (b.wilted && b.dryDays >= TC.WILT_DRY_DAYS + 2) { b.dead = true; }
      }
      b.wet = false; // tanah mengering tiap hari baru
      if (world.rng.chance(TC.WEED_CHANCE_PER_DAY) && !b.weed && !b.crop) b.weed = true;
      if (b.crop && world.rng.chance(TC.PEST_CHANCE_PER_DAY) && !b.pest) b.pest = true;
    });
    if (world.weather === 'badai') {
      world.beds.forEach(function (b) {
        if (b.crop && world.rng.chance(TC.STORM_DAMAGE_CHANCE)) {
          b.growth = Math.max(0, b.growth - 0.35);
          toast(world, 'Badai merusak tanaman!', 'bad');
        }
      });
    }
    rollWeather(world);
    if (world.weather === 'hujan') toast(world, 'Hujan turun — semua bed tersiram!', 'good');
    if (world.weather === 'badai') toast(world, 'Badai datang! Lindungi tanamanmu.', 'bad');
    makeMissions(world);
  }

  // ---- update per frame ----
  function update(world, dt, keys) {
    // Toast & teks melayang selalu jalan.
    world.toasts.forEach(function (t) { t.t += dt; });
    world.toasts = world.toasts.filter(function (t) { return t.t < t.life; });
    world.floats.forEach(function (f) { f.t += dt; f.y -= 28 * dt; });
    world.floats = world.floats.filter(function (f) { return f.t < f.life; });
    world.particles.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; });
    world.particles = world.particles.filter(function (p) { return p.t < p.life; });
    if (world.paused || world.shopOpen || world.helpOpen) return;

    // Gerak tukang kebun.
    var g = world.gardener;
    var mx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var my = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    if (mx !== 0 || my !== 0) {
      var len = Math.sqrt(mx * mx + my * my);
      g.x += (mx / len) * g.speed * dt;
      g.y += (my / len) * g.speed * dt;
      g.dir = mx !== 0 ? mx : g.dir;
      g.moving = true;
      g.walkPhase += dt * 10;
    } else {
      g.moving = false;
    }
    g.x = Math.max(30, Math.min(TC.CANVAS_W - 30, g.x));
    g.y = Math.max(96, Math.min(TC.CANVAS_H - 40, g.y));

    // Jam hari.
    world.dayTime += dt;
    if (world.dayTime >= TC.DAY_SECONDS) advanceDay(world);
  }

  TC.createWorld = createWorld;
  TC.seasonOf = seasonOf;
  TC.cropOf = cropOf;
  TC.stageOf = stageOf;
  TC.isMature = isMature;
  TC.canPlantInSeason = canPlantInSeason;
  TC.bedAt = bedAt;
  TC.toast = toast;
  TC.floatText = floatText;
  TC.addScore = addScore;
  TC.useTool = useTool;
  TC.buySeed = buySeed;
  TC.buyFertilizer = buyFertilizer;
  TC.sellCrop = sellCrop;
  TC.sellAll = sellAll;
  TC.advanceDay = advanceDay;
  TC.update = update;
  TC.rollWeather = rollWeather;
  window.TC = TC;
})();
