// Word Thief: keyboard and mouse, turned into actions the loop can read.
// Click a letter tile to steal its letter; keys 1–7 do the same. Space starts,
// P pauses, H asks for a hint, R restarts from the end screen. Clicks arrive in
// canvas pixels and are mapped into playfield coordinates with toField.
import { tileRects } from './config.js';
import { HINT_BUTTON } from './render.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_HINT = 4;
export const ACTION_RESTART = 8;

export function createInput(canvas, getWordLength, toField) {
  let actions = 0;
  let stealIndex = -1;

  function fieldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const pixelX = (event.clientX - rect.left) * (canvas.width / rect.width);
    const pixelY = (event.clientY - rect.top) * (canvas.height / rect.height);
    return toField(pixelX, pixelY);
  }

  function tileAt(point) {
    const rects = tileRects(getWordLength());
    for (let index = 0; index < rects.length; index += 1) {
      const tile = rects[index];
      if (point.x >= tile.x && point.x <= tile.x + tile.width
        && point.y >= tile.y && point.y <= tile.y + tile.height) return index;
    }
    return -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = fieldPoint(event);
    if (point.x >= HINT_BUTTON.x && point.x <= HINT_BUTTON.x + HINT_BUTTON.width
      && point.y >= HINT_BUTTON.y && point.y <= HINT_BUTTON.y + HINT_BUTTON.height) {
      actions |= ACTION_HINT;
      return;
    }
    const index = tileAt(point);
    if (index >= 0) stealIndex = index;
    else actions |= ACTION_CONFIRM;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= 7) {
      stealIndex = digit - 1;
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (event.key === 'h' || event.key === 'H') {
      actions |= ACTION_HINT;
    } else if (event.key === 'r' || event.key === 'R') {
      actions |= ACTION_RESTART;
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  function takeSteal() {
    const taken = stealIndex;
    stealIndex = -1;
    return taken;
  }

  return { takeActions, takeSteal };
}
