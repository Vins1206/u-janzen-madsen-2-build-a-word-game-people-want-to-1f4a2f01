// Word Thief: shared constants — the field, the palette, the rounds, the scoring.
// One file, one job: every number the world, the renderer and the input agree on.
export const FIELD = { width: 1280, height: 720 };
export const FONT = 'Georgia, "Times New Roman", serif';
export const SANS = 'Verdana, Geneva, sans-serif';

export const TIME_LIMIT_SECONDS = 120;
export const HEARTS = 3;
export const STEAL_POINTS = 20;
export const ROUND_BONUS = 50;
export const HINT_COST = 10;
export const MIN_WORD_LENGTH = 3;
export const BEST_KEY = 'word-thief-best';

/** The three starting words, one per round. Each hides a long deletion chain. */
export const ROUND_WORDS = ['PLANETS', 'STREAMS', 'CASTLES'];

export const PALETTE = {
  backdrop: '#1d2b2a',
  felt: '#f4ead5',
  feltEdge: '#d9c9a3',
  ink: '#22312f',
  muted: '#6b6252',
  tile: '#fff8e7',
  tileEdge: '#c9a86a',
  tileHint: '#ffb703',
  good: '#1e7d46',
  bad: '#b3261e',
  gold: '#b98a1d',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  accent: '#0f766e',
  heart: '#c0392b',
  heartEmpty: '#d8cdb4',
};

export const TILE = { width: 86, height: 104, gap: 14, top: 268 };

/** The on-screen rectangles of the current word's letter tiles, centred. */
export function tileRects(wordLength) {
  const total = wordLength * TILE.width + (wordLength - 1) * TILE.gap;
  const startX = (FIELD.width - total) / 2;
  const rects = [];
  for (let index = 0; index < wordLength; index += 1) {
    rects.push({
      x: startX + index * (TILE.width + TILE.gap),
      y: TILE.top,
      width: TILE.width,
      height: TILE.height,
    });
  }
  return rects;
}
