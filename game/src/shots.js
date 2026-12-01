// The screenshot scenes behind ?shot=cover|shop|season|harvest. Each one stages a
// real garden state directly (tilled beds, crops at several growth stages, watered
// soil, weeds, pests, inventory and a quest), so the frame is what a real game looks
// like after genuine play, and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_SHOP } from './render.js';

function setPlot(state, col, row, patch) {
  const plot = state.plots[row * 7 + col];
  Object.assign(plot, {
    tilled: true, crop: null, growth: 0, watered: false, fertilized: false,
    weed: false, pest: false, dryDays: 0,
  }, patch);
}

function stageGarden(state, plan) {
  for (const [col, row, cropId, growth, extra] of plan) {
    setPlot(state, col, row, { crop: cropId, growth, ...(extra || {}) });
  }
}

function baseState(world, day, season, weatherId, coins, score) {
  const state = world.state;
  world.reset();
  state.day = day;
  state.season = season;
  state.weather = { id: weatherId, name: weatherId === 'rain' ? 'Hujan' : weatherId === 'storm' ? 'Badai' : 'Cerah', icon: weatherId === 'rain' ? '🌧️' : weatherId === 'storm' ? '⛈️' : '☀️' };
  state.coins = coins;
  state.score = score;
  state.seasonProgress = ((day - 1) % 7) / 7;
  return state;
}

export function stageShot(name, world) {
  const state = world.state;
  if (name === 'shop') {
    baseState(world, 3, 0, 'sunny', 210, 120);
    stageGarden(state, [
      [0, 0, 'wortel', 0.4, { watered: true }],
      [1, 0, 'tomat', 1.2, { watered: true }],
      [2, 0, 'bunga', 2.1, {}],
      [0, 1, 'wortel', 2, { watered: true }],
      [1, 1, 'jagung', 1.0, {}],
      [3, 1, 'tomat', 3, { watered: true }],
    ]);
    setPlot(state, 4, 0, { tilled: true });
    setPlot(state, 5, 0, { tilled: true });
    state.seeds = { wortel: 4, tomat: 3, bunga: 2, jagung: 1, cabai: 0, stroberi: 1, labu: 0, melon: 0 };
    state.harvest = { wortel: 3, tomat: 2 };
    state.fertilizer = 3;
    state.tool = 'water';
    state.gardener.x = 300;
    state.gardener.y = 480;
    state.gardener.tx = 300;
    state.gardener.ty = 480;
    return { screen: SCREEN_SHOP, best: 120 };
  }

  if (name === 'season') {
    baseState(world, 16, 2, 'rain', 180, 480);
    stageGarden(state, [
      [0, 0, 'labu', 5, { watered: true }],
      [1, 0, 'labu', 3.2, { watered: true }],
      [2, 0, 'cabai', 4, { watered: true }],
      [3, 0, 'cabai', 2.4, {}],
      [4, 0, 'tomat', 3, { watered: true }],
      [0, 1, 'labu', 1.1, {}],
      [1, 1, 'cabai', 1.6, { watered: true }],
      [2, 1, 'tomat', 2.2, {}],
      [3, 1, 'wortel', 2, { watered: true }],
      [5, 1, 'labu', 5, { watered: true, weed: true }],
      [0, 2, 'wortel', 0.5, {}],
      [2, 2, 'cabai', 4, { watered: true }],
      [4, 2, 'labu', 4.4, { pest: true }],
    ]);
    setPlot(state, 6, 0, { tilled: true });
    setPlot(state, 6, 3, { tilled: true });
    state.seeds = { wortel: 6, tomat: 2, bunga: 0, jagung: 0, cabai: 3, stroberi: 0, labu: 4, melon: 0 };
    state.harvest = { labu: 2, cabai: 5, tomat: 1 };
    state.fertilizer = 1;
    state.tool = 'hoe';
    state.quest.text = 'Panen 4 Labu';
    state.quest.progress = 2;
    state.quest.target = 4;
    state.gardener.x = 520;
    state.gardener.y = 430;
    state.gardener.tx = 520;
    state.gardener.ty = 430;
    return { screen: SCREEN_PLAY, best: 480 };
  }

  if (name === 'harvest') {
    baseState(world, 12, 1, 'sunny', 320, 640);
    stageGarden(state, [
      [0, 0, 'melon', 6, { watered: true }],
      [1, 0, 'jagung', 4, { watered: true }],
      [2, 0, 'jagung', 4, {}],
      [3, 0, 'stroberi', 4, { watered: true }],
      [4, 0, 'stroberi', 4, {}],
      [5, 0, 'tomat', 3, { watered: true }],
      [6, 0, 'wortel', 2, {}],
      [0, 1, 'tomat', 3, { watered: true }],
      [1, 1, 'melon', 4.2, {}],
      [2, 1, 'cabai', 4, { watered: true }],
      [3, 1, 'bunga', 3, {}],
      [4, 1, 'wortel', 2, { watered: true }],
      [5, 1, 'jagung', 2.8, { fertilized: true }],
      [0, 2, 'bunga', 1.4, {}],
      [2, 2, 'wortel', 2, { watered: true }],
      [3, 2, 'tomat', 1.8, {}],
    ]);
    setPlot(state, 6, 2, { tilled: true, watered: true });
    state.seeds = { wortel: 8, tomat: 5, bunga: 4, jagung: 3, cabai: 2, stroberi: 2, labu: 0, melon: 1 };
    state.harvest = { wortel: 6, tomat: 4, jagung: 4, stroberi: 3, melon: 1 };
    state.fertilizer = 4;
    state.tool = 'harvest';
    state.quest.done = true;
    state.quest.progress = state.quest.target;
    state.questsDone = 5;
    state.totalHarvested = 28;
    state.gardener.x = 360;
    state.gardener.y = 500;
    state.gardener.tx = 360;
    state.gardener.ty = 500;
    return { screen: SCREEN_PLAY, best: 640 };
  }

  // Cover (default): a busy summer garden, watering can in hand, beds at every stage.
  baseState(world, 9, 1, 'sunny', 145, 320);
  stageGarden(state, [
    [0, 0, 'wortel', 0.4, { watered: true }],
    [1, 0, 'wortel', 2, { watered: true }],
    [2, 0, 'tomat', 1.2, {}],
    [3, 0, 'tomat', 3, { watered: true }],
    [4, 0, 'jagung', 1.6, { watered: true }],
    [5, 0, 'jagung', 4, {}],
    [6, 0, 'melon', 2.4, { watered: true }],
    [0, 1, 'bunga', 1.0, {}],
    [1, 1, 'bunga', 3, { watered: true }],
    [2, 1, 'stroberi', 2.2, { watered: true }],
    [3, 1, 'stroberi', 4, {}],
    [4, 1, 'cabai', 1.8, { fertilized: true }],
    [5, 1, 'cabai', 4, { watered: true }],
    [6, 1, 'wortel', 0.8, { weed: true }],
    [0, 2, 'wortel', 2, { watered: true }],
    [1, 2, 'tomat', 2.1, {}],
    [2, 2, 'jagung', 0.6, { pest: true }],
    [4, 2, 'melon', 5.1, { watered: true }],
    [0, 3, 'bunga', 0.5, {}],
    [3, 3, 'wortel', 1.3, { watered: true }],
  ]);
  setPlot(state, 3, 2, { tilled: true, watered: true });
  setPlot(state, 5, 2, { tilled: true });
  setPlot(state, 6, 3, { tilled: true });
  state.seeds = { wortel: 5, tomat: 4, bunga: 3, jagung: 2, cabai: 2, stroberi: 1, labu: 0, melon: 1 };
  state.harvest = { wortel: 4, tomat: 2, bunga: 1 };
  state.fertilizer = 2;
  state.tool = 'water';
  state.selectedCrop = 'tomat';
  state.quest.text = 'Siram 5 bed';
  state.quest.progress = 3;
  state.quest.target = 5;
  state.totalHarvested = 12;
  state.gardener.x = 330;
  state.gardener.y = 470;
  state.gardener.tx = 330;
  state.gardener.ty = 470;
  return { screen: SCREEN_PLAY, best: 320 };
}

export function shotTitle(name) {
  return name === 'shop' || name === 'season' || name === 'harvest' ? name : 'cover';
}
