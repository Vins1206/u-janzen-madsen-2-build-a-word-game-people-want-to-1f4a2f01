// Word Thief: drawing only — the world's state and the current screen in, pixels out.
// The 1280x720 playfield scales to fit the window. Letter tiles, the chain of stolen
// words, the feedback line and the how-to-play panel are all painted here, so the
// screenshots carry the rules, the controls and the twist at a glance.
import { FIELD, FONT, SANS, PALETTE, TILE, tileRects } from './config.js';
import { STATUS_OVER, STATUS_PAUSED, STATUS_PLAY, STATUS_TITLE } from './world.js';

export const SCREEN_TITLE = STATUS_TITLE;
export const SCREEN_PLAY = STATUS_PLAY;
export const SCREEN_PAUSED = STATUS_PAUSED;
export const SCREEN_OVER = STATUS_OVER;

export const HINT_BUTTON = { x: 980, y: 618, width: 260, height: 52 };

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  /** Canvas-pixel point (as the browser reports it) into playfield coordinates. */
  function toField(pixelX, pixelY) {
    return { x: (pixelX - view.x) / view.scale, y: (pixelY - view.y) / view.scale };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font ?? FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font ?? FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawBoard() {
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.felt;
    context.fillRect(24, 24, FIELD.width - 48, FIELD.height - 48);
    context.strokeStyle = PALETTE.feltEdge;
    context.lineWidth = 3;
    context.strokeRect(24, 24, FIELD.width - 48, FIELD.height - 48);
  }

  function drawHud(state, best) {
    text('WORD THIEF', 52, 78, 34, PALETTE.ink, 'left');
    text(`Round ${state.roundIndex + 1} of 3`, 330, 76, 24, PALETTE.muted, 'left', SANS);
    text(`⏱ ${formatTime(state.timeLeft)}`, FIELD.width / 2, 78, 30, state.timeLeft <= 15 ? PALETTE.bad : PALETTE.ink, 'center', SANS);
    text(`Score ${state.score}`, 1010, 76, 26, PALETTE.ink, 'right', SANS);
    text(`Best ${best}`, 1010, 106, 20, PALETTE.muted, 'right', SANS);
    for (let heart = 0; heart < 3; heart += 1) {
      text(heart < state.hearts ? '♥' : '♡', 1064 + heart * 40, 84, 34, heart < state.hearts ? PALETTE.heart : PALETTE.heartEmpty, 'left', SANS);
    }
  }

  function drawTiles(state) {
    const rects = tileRects(state.word.length);
    const shake = state.clock < state.shakeUntil ? Math.sin(state.clock * 40) * 8 : 0;
    for (let index = 0; index < state.word.length; index += 1) {
      const tile = rects[index];
      const isHint = index === state.hintIndex;
      context.fillStyle = isHint ? PALETTE.tileHint : PALETTE.tile;
      context.fillRect(tile.x + shake, tile.y, tile.width, tile.height);
      context.strokeStyle = isHint ? PALETTE.gold : PALETTE.tileEdge;
      context.lineWidth = isHint ? 5 : 3;
      context.strokeRect(tile.x + shake, tile.y, tile.width, tile.height);
      text(state.word[index], tile.x + tile.width / 2 + shake, tile.y + 74, 62, PALETTE.ink, 'center');
      text(String(index + 1), tile.x + tile.width - 12, tile.y + 24, 18, PALETTE.muted, 'right', SANS);
    }
    text('Click a letter — or press its number key — to steal it.', FIELD.width / 2, TILE.top - 28, 22, PALETTE.muted, 'center', SANS);
  }

  function drawFeedback(state) {
    const color = state.messageKind === 'good' ? PALETTE.good
      : state.messageKind === 'bad' ? PALETTE.bad : PALETTE.ink;
    text(state.message, FIELD.width / 2, 442, 24, color, 'center', SANS);
    const chain = state.chain.join('  →  ');
    text(chain, FIELD.width / 2, 492, 26, PALETTE.accent, 'center');
    text('The chain so far — every step was still a word.', FIELD.width / 2, 522, 18, PALETTE.muted, 'center', SANS);
  }

  function drawHintButton(state) {
    const button = HINT_BUTTON;
    context.fillStyle = state.hintIndex >= 0 ? PALETTE.tileHint : PALETTE.tile;
    context.fillRect(button.x, button.y, button.width, button.height);
    context.strokeStyle = PALETTE.tileEdge;
    context.lineWidth = 3;
    context.strokeRect(button.x, button.y, button.width, button.height);
    text('HINT  (H)  −10', button.x + button.width / 2, button.y + 35, 22, PALETTE.ink, 'center', SANS);
  }

  function drawFooter() {
    text('H hint   •   P pause   •   R restart   •   3 rounds, 3 hearts, 2:00 on the clock', FIELD.width / 2, 690, 18, PALETTE.muted, 'center', SANS);
  }

  function drawPanel(title, lines, prompt, promptColor) {
    const width = 880;
    const height = 176 + lines.length * 38;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(29, 43, 42, 0.55)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 4;
    context.strokeRect(x, y, width, height);
    text(title, FIELD.width / 2, y + 72, 52, PALETTE.ink, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + 136 + index * 38, 23, PALETTE.muted, 'center', SANS);
    }
    text(prompt, FIELD.width / 2, y + height - 38, 26, promptColor ?? PALETTE.good, 'center', SANS);
  }

  const TITLE_LINES = [
    'THE TWIST: steal ONE letter — the rest must still be a word.',
    'PLANETS  →  PLANET  →  PLANT  →  PLAN  →  PAN',
    'Click a letter tile, or press keys 1–7, to steal it.',
    'A real word scores +20. A fake word costs a heart.',
    'Finish a round at 3 letters for +50. Three rounds, 3 hearts, 2:00.',
  ];

  /** Paint one frame: the board, the tiles and feedback, then a panel for the screen. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBoard();
    drawHud(state, best);
    drawTiles(state);
    drawFeedback(state);
    drawHintButton(state);
    drawFooter();
    if (screen === SCREEN_TITLE) {
      drawPanel('WORD THIEF', TITLE_LINES, `Press Space or click to start   •   Best ${best}`, PALETTE.good);
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The words will wait for you.', 'Your chain is safe.'], 'Press P to resume', PALETTE.accent);
    } else if (screen === SCREEN_OVER) {
      const title = state.won ? 'Master Thief!' : 'Caught!';
      const lines = [
        `Final score ${state.score}   •   Best ${best}`,
        `${state.wordsFound} round${state.wordsFound === 1 ? '' : 's'} finished   •   ${state.steals} letters stolen`,
        `Longest chain: ${state.bestChain} words`,
        state.won ? 'Every word stolen down to three letters.' : 'Steal one letter — the rest must still be a word.',
      ];
      drawPanel(title, lines, 'Press Space or R to play again', PALETTE.good);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField };
}
