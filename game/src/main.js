// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between five
// screens: title, play, paused, help and shop.
//
// ?seed=N fixes the random garden. ?daysecs=N shortens a day (handy for testing).
// ?shot=cover|shop|season|harvest (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
// window.__garden exposes the world for automated play-tests.

import { BEST_KEY, STEP, TOOLS } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_COIN, EVENT_DAY, EVENT_ERROR, EVENT_FERTILIZER, EVENT_HARVEST, EVENT_HOE, EVENT_PLANT, EVENT_QUEST, EVENT_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_HELP, ACTION_MUTE, ACTION_NEXT_DAY, ACTION_PAUSE, ACTION_SHOP, createInput } from './input.js';
import { createRenderer, clickZones, SCREEN_HELP, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SHOP, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const daySecsParam = Number.parseInt(params.get('daysecs') ?? '', 10);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const audio = createAudio();
const renderer = createRenderer(canvas);
if (Number.isInteger(daySecsParam) && daySecsParam > 0) world.state.dayLength = daySecsParam;

window.__garden = { world, state: world.state };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, { x: -1, y: -1 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Bermain. Gali tanah dengan Cangkul, tanam benih, siram setiap hari.');
  }

  function handleEvents(events) {
    if (events & EVENT_PLANT) audio.plant();
    if (events & EVENT_WATER) audio.water();
    if (events & EVENT_HARVEST) audio.harvest();
    if (events & EVENT_HOE) audio.hoe();
    if (events & EVENT_FERTILIZER) audio.plant();
    if (events & EVENT_COIN) audio.coin();
    if (events & EVENT_QUEST) audio.quest();
    if (events & EVENT_DAY) audio.dayEnd();
    if (events & EVENT_ERROR) audio.error();
  }

  function handleClick(click) {
    if (!click) return;
    const zones = clickZones(world.state, screen);
    for (const zone of zones) {
      if (click.x >= zone.x && click.x < zone.x + zone.w && click.y >= zone.y && click.y < zone.y + zone.h) {
        applyZone(zone);
        return;
      }
    }
  }

  function applyZone(zone) {
    if (zone.action === 'start') {
      if (screen === SCREEN_TITLE) startGame();
      return;
    }
    if (zone.action === 'resume') {
      screen = SCREEN_PLAY;
      announce('Lanjut bermain.');
      return;
    }
    if (zone.action === 'close-help') {
      screen = SCREEN_PLAY;
      return;
    }
    if (zone.action === 'close-shop') {
      screen = SCREEN_PLAY;
      audio.click();
      return;
    }
    if (zone.action === 'tool') {
      world.state.tool = zone.data;
      audio.click();
      return;
    }
    if (zone.action === 'crop') {
      world.state.selectedCrop = zone.data;
      world.state.tool = 'seed';
      audio.click();
      return;
    }
    if (zone.action === 'plot') {
      const events = world.useTool(zone.data.col, zone.data.row);
      handleEvents(events);
      return;
    }
    if (zone.action === 'buy-seed') {
      const events = world.buySeed(zone.data);
      handleEvents(events);
      return;
    }
    if (zone.action === 'buy-fertilizer') {
      const events = world.buyFertilizer();
      handleEvents(events);
      return;
    }
    if (zone.action === 'sell-all') {
      const events = world.sellAll();
      handleEvents(events);
      return;
    }
    if (zone.action === 'next-day') {
      const events = world.endDay();
      handleEvents(events);
      announce(`Hari ${world.state.day}, ${world.state.weather.name}.`);
      return;
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
        announce('Lanjut bermain.');
      }
      return;
    }
    if (screen === SCREEN_HELP) {
      if (actions & (ACTION_HELP | ACTION_PAUSE | ACTION_CONFIRM)) screen = SCREEN_PLAY;
      return;
    }
    if (screen === SCREEN_SHOP) {
      if (actions & (ACTION_SHOP | ACTION_PAUSE)) {
        screen = SCREEN_PLAY;
        audio.click();
      }
      return;
    }
    // Play screen.
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
      return;
    }
    if (actions & ACTION_HELP) {
      screen = SCREEN_HELP;
      audio.click();
      return;
    }
    if (actions & ACTION_SHOP) {
      screen = SCREEN_SHOP;
      audio.click();
      return;
    }
    if (actions & ACTION_NEXT_DAY) {
      const events = world.endDay();
      handleEvents(events);
      announce(`Hari ${world.state.day}, ${world.state.weather.name}.`);
    }
    // Number keys switch tools.
    for (const tool of TOOLS) {
      if (input.keyPressed(tool.key)) {
        world.state.tool = tool.id;
        break;
      }
    }
  }

  function step() {
    if (screen === SCREEN_PLAY) {
      const move = input.moveAxis();
      if (move.x !== 0 || move.y !== 0) {
        const g = world.state.gardener;
        g.tx = Math.max(40, Math.min(800, g.tx + move.x * 300 * STEP));
        g.ty = Math.max(90, Math.min(560, g.ty + move.y * 300 * STEP));
      }
      const events = world.step(STEP);
      handleEvents(events);
      if (events & EVENT_DAY) {
        announce(`Hari ${world.state.day} — ${world.state.weather.name}. Misi baru: ${world.state.quest.text}.`);
      }
      if (world.state.score > best) {
        best = world.state.score;
        saveBest(best);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick(input.takeClick());
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, input.hover);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  canvas.addEventListener('pointerdown', () => audio.unlock(), { once: true });
  window.addEventListener('keydown', () => audio.unlock(), { once: true });

  announce('Taman Ceria. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

