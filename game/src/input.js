// Keyboard and mouse input: keys for tools and panels, clicks on the canvas with
// the position scaled back into the game's 1280x720 logical area.

import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HELP = 4;
export const ACTION_SHOP = 8;
export const ACTION_NEXT_DAY = 16;
export const ACTION_MUTE = 32;

export function createInput(canvas) {
  let actions = 0;
  let click = null;
  let hover = { x: -1, y: -1 };
  const keys = new Set();

  function scaleEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    click = scaleEvent(event);
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    hover = scaleEvent(event);
  });
  canvas.addEventListener('pointerleave', () => {
    hover = { x: -1, y: -1 };
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.key === 'Escape' || event.key.toLowerCase() === 'p') actions |= ACTION_PAUSE;
    else if (event.key.toLowerCase() === 'h') actions |= ACTION_HELP;
    else if (event.key.toLowerCase() === 'b') actions |= ACTION_SHOP;
    else if (event.key.toLowerCase() === 'n') actions |= ACTION_NEXT_DAY;
    else if (event.key.toLowerCase() === 'm') actions |= ACTION_MUTE;
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    get hover() {
      return hover;
    },
    keyPressed(key) {
      return keys.has(key);
    },
    /** WASD / arrow movement for the gardener, as -1/0/1 per axis. */
    moveAxis() {
      const left = keys.has('a') || keys.has('arrowleft');
      const right = keys.has('d') || keys.has('arrowright');
      const up = keys.has('w') || keys.has('arrowup');
      const down = keys.has('s') || keys.has('arrowdown');
      return { x: (right ? 1 : 0) - (left ? 1 : 0), y: (down ? 1 : 0) - (up ? 1 : 0) };
    },
  };
}
