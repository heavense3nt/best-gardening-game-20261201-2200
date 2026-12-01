// Taman Ceria's rules and state, with no drawing and no browser in it: the garden
// beds, crops and their growth, soil water, fertilizer, weeds and pests, the day
// and season cycle, weather, the shop, daily quests, coins and score. step() advances
// one fixed step and returns what happened as bit flags, so the caller can react
// (sounds, toasts) without the world knowing about screens or sound.

import {
  CROPS, DAY_SECONDS, FERTILIZER_PRICE, GRID, PEST_CHANCE, SEASONS, SEASON_DAYS,
  START_COINS, START_SEEDS, WEED_CHANCE,
} from './config.js';
import { chance, pick } from './random.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_COIN = 8;
export const EVENT_QUEST = 16;
export const EVENT_DAY = 32;
export const EVENT_ERROR = 64;
export const EVENT_HOE = 128;
export const EVENT_FERTILIZER = 256;

export const WEATHERS = [
  { id: 'sunny', name: 'Cerah', icon: '☀️' },
  { id: 'rain', name: 'Hujan', icon: '🌧️' },
  { id: 'storm', name: 'Badai', icon: '⛈️' },
];

const QUEST_KINDS = ['harvest', 'water', 'plant', 'earn', 'weed'];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id);
}

function emptyPlot() {
  return {
    tilled: false, crop: null, growth: 0, watered: false, fertilized: false,
    weed: false, pest: false, dryDays: 0, wiggle: 0,
  };
}

function newQuest(random, day) {
  const kind = QUEST_KINDS[Math.floor(random() * QUEST_KINDS.length)];
  const crop = pick(random, CROPS);
  const count = kind === 'earn' ? 60 + day * 5 : 3 + Math.floor(random() * 4);
  const reward = kind === 'earn' ? 25 + day * 2 : 20 + count * 6;
  const texts = {
    harvest: `Panen ${count} ${crop.name}`,
    water: `Siram ${count} bed`,
    plant: `Tanam ${count} benih`,
    earn: `Hasilkan ${count} koin dari panen`,
    weed: `Cabut ${count} gulma`,
  };
  return { kind, crop: crop.id, target: count, progress: 0, reward, text: texts[kind], done: false };
}

export function createWorld(random) {
  const plots = [];
  for (let index = 0; index < GRID.cols * GRID.rows; index += 1) plots.push(emptyPlot());

  const state = {
    plots,
    coins: START_COINS,
    score: 0,
    day: 1,
    season: 0,
    year: 1,
    dayTime: 0,
    dayLength: DAY_SECONDS,
    weather: WEATHERS[0],
    weatherTomorrow: WEATHERS[0],
    seeds: { ...START_SEEDS },
    harvest: {},
    fertilizer: 2,
    tool: 'water',
    selectedCrop: 'wortel',
    quest: null,
    questsDone: 0,
    totalHarvested: 0,
    totalPlanted: 0,
    totalWatered: 0,
    message: '',
    messageTime: 0,
    elapsed: 0,
    rainDrops: [],
    gardener: { x: 420, y: 560, tx: 420, ty: 560, face: 1, walking: 0 },
    butterflies: [],
    birds: [],
    seasonProgress: 0,
  };

  for (let index = 0; index < 3; index += 1) {
    state.butterflies.push({ x: 100 + random() * 600, y: 120 + random() * 300, t: random() * 10, hue: pick(random, ['#f2a0c0', '#f2d54c', '#a0c8f2']) });
  }

  function seasonOf(day) {
    return Math.floor(((day - 1) % (SEASON_DAYS * 4)) / SEASON_DAYS);
  }

  function rollWeather() {
    const season = SEASONS[state.season];
    const roll = random();
    if (roll < season.rain * 0.55) return WEATHERS[2];
    if (roll < season.rain) return WEATHERS[1];
    return WEATHERS[0];
  }

  function reset() {
    for (const plot of plots) Object.assign(plot, emptyPlot());
    state.coins = START_COINS;
    state.score = 0;
    state.day = 1;
    state.season = 0;
    state.year = 1;
    state.dayTime = 0;
    state.dayLength = DAY_SECONDS;
    state.weather = WEATHERS[0];
    state.weatherTomorrow = rollWeather();
    state.seeds = { ...START_SEEDS };
    state.harvest = {};
    state.fertilizer = 2;
    state.tool = 'water';
    state.selectedCrop = 'wortel';
    state.questsDone = 0;
    state.totalHarvested = 0;
    state.totalPlanted = 0;
    state.totalWatered = 0;
    state.message = '';
    state.messageTime = 0;
    state.elapsed = 0;
    state.gardener.x = 420;
    state.gardener.y = 560;
    state.gardener.tx = 420;
    state.gardener.ty = 560;
    state.quest = newQuest(random, 1);
  }

  function say(text) {
    state.message = text;
    state.messageTime = 4;
  }

  function questProgress(kind, amount = 1) {
    const quest = state.quest;
    if (!quest || quest.done || quest.kind !== kind) return 0;
    quest.progress = Math.min(quest.target, quest.progress + amount);
    if (quest.progress >= quest.target) {
      quest.done = true;
      state.coins += quest.reward;
      state.score += quest.reward * 2;
      state.questsDone += 1;
      say(`Misi selesai! +${quest.reward} koin 🎉`);
      return EVENT_QUEST | EVENT_COIN;
    }
    return 0;
  }

  function plotAt(col, row) {
    if (col < 0 || col >= GRID.cols || row < 0 || row >= GRID.rows) return null;
    return plots[row * GRID.cols + col];
  }

  function plotIndex(col, row) {
    return row * GRID.cols + col;
  }

  /** Apply the current tool to one plot. Returns event flags. */
  function useTool(col, row) {
    const plot = plotAt(col, row);
    if (!plot) return EVENT_ERROR;
    const px = GRID.x + col * (GRID.plot + GRID.gap) + GRID.plot / 2;
    const py = GRID.y + row * (GRID.plot + GRID.gap) + GRID.plot / 2;
    state.gardener.tx = px;
    state.gardener.ty = py + 62;
    let events = 0;

    if (state.tool === 'hoe') {
      if (plot.weed) {
        plot.weed = false;
        events |= EVENT_HOE | questProgress('weed');
        say('Gulma dicabut! 🌱');
      } else if (plot.pest) {
        plot.pest = false;
        events |= EVENT_HOE;
        say('Hama diusir! 🐛');
      } else if (plot.crop) {
        say('Tanaman masih tumbuh — pakai Panen kalau sudah matang.');
        return EVENT_ERROR;
      } else if (!plot.tilled) {
        plot.tilled = true;
        events |= EVENT_HOE;
      } else {
        say('Tanah sudah digali.');
        return EVENT_ERROR;
      }
      return events;
    }

    if (state.tool === 'seed') {
      const crop = cropById(state.selectedCrop);
      if (!plot.tilled) {
        say('Gali dulu tanahnya dengan Cangkul (1).');
        return EVENT_ERROR;
      }
      if (plot.crop) {
        say('Bed ini sudah ada tanamannya.');
        return EVENT_ERROR;
      }
      if (!crop.seasons.includes(state.season)) {
        say(`${crop.name} tidak bisa tumbuh di ${SEASONS[state.season].name}.`);
        return EVENT_ERROR;
      }
      if ((state.seeds[crop.id] || 0) <= 0) {
        say(`Benih ${crop.name} habis — beli di Toko (B).`);
        return EVENT_ERROR;
      }
      state.seeds[crop.id] -= 1;
      plot.crop = crop.id;
      plot.growth = 0;
      plot.watered = false;
      plot.fertilized = false;
      plot.dryDays = 0;
      state.totalPlanted += 1;
      events |= EVENT_PLANT | questProgress('plant');
      return events;
    }

    if (state.tool === 'water') {
      if (!plot.tilled) {
        say('Tidak ada yang disiram di sini.');
        return EVENT_ERROR;
      }
      if (plot.watered) {
        say('Tanah ini sudah basah.');
        return EVENT_ERROR;
      }
      plot.watered = true;
      state.totalWatered += 1;
      for (let i = 0; i < 10; i += 1) {
        state.rainDrops.push({ x: px + (random() - 0.5) * 70, y: py - 30, vy: 260 + random() * 120, life: 0.5 });
      }
      events |= EVENT_WATER | questProgress('water');
      return events;
    }

    if (state.tool === 'fertilizer') {
      if (!plot.crop) {
        say('Pupuk hanya untuk bed yang ada tanamannya.');
        return EVENT_ERROR;
      }
      if (plot.fertilized) {
        say('Bed ini sudah dipupuk.');
        return EVENT_ERROR;
      }
      if (state.fertilizer <= 0) {
        say('Pupuk habis — beli di Toko (B).');
        return EVENT_ERROR;
      }
      state.fertilizer -= 1;
      plot.fertilized = true;
      plot.growth += 0.6;
      events |= EVENT_FERTILIZER;
      say('Pupuk diberikan — tanaman tumbuh lebih cepat! ✨');
      return events;
    }

    if (state.tool === 'harvest') {
      if (!plot.crop) {
        say('Tidak ada yang dipanen di sini.');
        return EVENT_ERROR;
      }
      const crop = cropById(plot.crop);
      if (plot.growth < crop.grow) {
        say(`${crop.name} belum matang — tunggu ${Math.ceil(crop.grow - plot.growth)} hari lagi.`);
        return EVENT_ERROR;
      }
      state.harvest[crop.id] = (state.harvest[crop.id] || 0) + crop.yield;
      state.totalHarvested += crop.yield;
      state.score += crop.sell * crop.yield;
      const harvestedCrop = crop.id;
      Object.assign(plot, emptyPlot());
      plot.tilled = true;
      events |= EVENT_HARVEST;
      if (state.quest && !state.quest.done && state.quest.kind === 'harvest' && state.quest.crop === harvestedCrop) {
        events |= questProgress('harvest', crop.yield);
      }
      return events;
    }
    return EVENT_ERROR;
  }

  function buySeed(cropId) {
    const crop = cropById(cropId);
    if (!crop) return EVENT_ERROR;
    if (state.coins < crop.seed) {
      say(`Koin tidak cukup untuk benih ${crop.name}.`);
      return EVENT_ERROR;
    }
    state.coins -= crop.seed;
    state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
    return EVENT_COIN;
  }

  function buyFertilizer() {
    if (state.coins < FERTILIZER_PRICE) {
      say('Koin tidak cukup untuk pupuk.');
      return EVENT_ERROR;
    }
    state.coins -= FERTILIZER_PRICE;
    state.fertilizer += 1;
    return EVENT_COIN;
  }

  function sellCrop(cropId) {
    const crop = cropById(cropId);
    const amount = state.harvest[cropId] || 0;
    if (!crop || amount <= 0) return EVENT_ERROR;
    const earned = amount * crop.sell;
    state.harvest[cropId] = 0;
    state.coins += earned;
    state.score += earned;
    say(`Terjual ${amount} ${crop.name}: +${earned} koin! 💰`);
    return EVENT_COIN | questProgress('earn', earned);
  }

  function sellAll() {
    let earned = 0;
    let count = 0;
    for (const crop of CROPS) {
      const amount = state.harvest[crop.id] || 0;
      if (amount > 0) {
        earned += amount * crop.sell;
        count += amount;
        state.harvest[crop.id] = 0;
      }
    }
    if (count === 0) {
      say('Tidak ada panen untuk dijual.');
      return EVENT_ERROR;
    }
    state.coins += earned;
    state.score += earned;
    say(`Terjual ${count} panen: +${earned} koin! 💰`);
    return EVENT_COIN | questProgress('earn', earned);
  }

  /** Grow everything one day forward, roll weather and weeds, hand out a new quest. */
  function endDay() {
    let events = EVENT_DAY;
    const season = SEASONS[state.season];
    const raining = state.weather.id !== 'sunny';
    for (const plot of plots) {
      if (!plot.crop) {
        plot.watered = false;
        continue;
      }
      const crop = cropById(plot.crop);
      const wateredToday = plot.watered || raining;
      if (wateredToday) {
        const boost = plot.fertilized ? 1.4 : 1;
        plot.growth = Math.min(crop.grow, plot.growth + season.growth * boost);
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 3) {
          // A thirsty crop withers away.
          Object.assign(plot, emptyPlot());
          plot.tilled = true;
          continue;
        }
      }
      plot.watered = false;
      plot.fertilized = false;
      if (!plot.weed && chance(random, WEED_CHANCE)) plot.weed = true;
      if (!plot.pest && chance(random, PEST_CHANCE)) plot.pest = true;
    }
    if (state.weather.id === 'storm') {
      const grown = plots.filter((plot) => plot.crop);
      if (grown.length > 0 && chance(random, 0.5)) {
        const victim = pick(random, grown);
        victim.crop = null;
        victim.growth = 0;
        say('Badai merusak satu tanaman! ⛈️');
      }
    }
    state.day += 1;
    state.season = seasonOf(state.day);
    if ((state.day - 1) % (SEASON_DAYS * 4) === 0 && state.day > 1) {
      state.year += 1;
      say(`Tahun ${state.year} dimulai! 🌸`);
    }
    state.weather = state.weatherTomorrow;
    state.weatherTomorrow = rollWeather();
    state.dayTime = 0;
    state.quest = newQuest(random, state.day);
    state.seasonProgress = ((state.day - 1) % SEASON_DAYS) / SEASON_DAYS;
    return events;
  }

  function step(dt) {
    let events = 0;
    state.elapsed += dt;
    state.dayTime += dt;
    if (state.messageTime > 0) state.messageTime = Math.max(0, state.messageTime - dt);
    if (state.dayTime >= state.dayLength) events |= endDay();

    // Gardener walks toward the clicked plot.
    const gardener = state.gardener;
    const dx = gardener.tx - gardener.x;
    const dy = gardener.ty - gardener.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const speed = 260;
      gardener.x += (dx / dist) * speed * dt;
      gardener.y += (dy / dist) * speed * dt;
      gardener.face = dx < -2 ? -1 : dx > 2 ? 1 : gardener.face;
      gardener.walking += dt * 12;
    } else {
      gardener.walking = 0;
    }

    // Butterflies drift; birds cross the sky now and then.
    for (const fly of state.butterflies) {
      fly.t += dt;
      fly.x += Math.sin(fly.t * 0.7) * 22 * dt;
      fly.y += Math.cos(fly.t * 1.1) * 14 * dt;
      if (fly.x < 40) fly.x = 760;
      if (fly.x > 780) fly.x = 60;
    }
    if (state.birds.length < 2 && chance(random, dt * 0.05)) {
      state.birds.push({ x: -40, y: 40 + random() * 60, speed: 60 + random() * 40 });
    }
    for (let i = state.birds.length - 1; i >= 0; i -= 1) {
      state.birds[i].x += state.birds[i].speed * dt;
      if (state.birds[i].x > FIELD_WIDTH + 60) state.birds.splice(i, 1);
    }
    for (let i = state.rainDrops.length - 1; i >= 0; i -= 1) {
      const drop = state.rainDrops[i];
      drop.y += drop.vy * dt;
      drop.life -= dt;
      if (drop.life <= 0) state.rainDrops.splice(i, 1);
    }
    for (const plot of plots) plot.wiggle += dt;
    return events;
  }

  const FIELD_WIDTH = 1280;

  reset();
  return {
    state, reset, step, useTool, plotAt, plotIndex, buySeed, buyFertilizer,
    sellCrop, sellAll, endDay, say, seasonOf, cropById,
  };
}
