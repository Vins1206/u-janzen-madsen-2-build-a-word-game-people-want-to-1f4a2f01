# Word Thief — steal a letter, keep it a word

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Vins1206/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Vins1206/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the make.fun bounty
“Build a Word Game People Want to Play”. Static files under `game/`, no build
step, no network: serve `game/` and open `index.html` in desktop Chrome.

## The wordplay

**Steal one letter — the rest must still be a word.** Each round starts with a
7-letter word. Click a letter tile (or press its number key, 1–7) to steal it.
If the letters left behind still spell a real word, you score +20 and the
chain continues with the shorter word. If they don’t, the letter snaps back
and you lose a heart.

```
PLANETS  →  PLANTS  →  PANTS  →  ANTS  →  ANT
STREAMS  →  STEAMS  →  SEAMS  →  SEAS  →  SEA
CASTLES  →  CASTES  →  CATES  →  CATS  →  CAS
```

A round ends when the word is stolen down to 3 letters (+50 bonus). Three
rounds, 3 hearts, 2:00 on the clock. The twist is subtraction, not guessing:
every move is a small anagram puzzle — which letter can you afford to lose?

## Rules

- A steal is legal only when the remaining letters form a word in the game’s
  built-in dictionary (a curated list of common English words).
- A legal steal scores +20. An illegal steal costs 1 heart.
- Finishing a round at 3 letters scores +50 and deals a fresh 7-letter word.
- The game ends when all 3 rounds are finished (win), the 3 hearts run out,
  or the 2:00 timer runs out.
- Hint (H or the HINT button, −10 points) lights up one letter that can
  legally be stolen.

## Controls

- **Click a letter tile** or press **1–7**: steal that letter
- **H** or the HINT button: hint (−10 points)
- **Space / Enter**: start, or play again
- **P** or **Esc**: pause / resume
- **R**: restart from the end screen

## Files

- `game/index.html` — the page; `game/src/main.js` — boot and the game loop
- `game/src/world.js` — state, the steal rule, score, hearts, clock
- `game/src/words.js` — the dictionary and the legal-steal check
- `game/src/render.js` — all drawing (tiles, chain, panels, HUD)
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — the `?shot=start|play|end` screenshot scenes
- `game/src/config.js` — constants, palette, rounds, scoring
- `game/src/random.js` — seeded random (round order)
- `main.ts` — hands `game/` + `screenshots/` in as the entry’s dossier
- `screenshots/` — 3 real renders of the game (title, mid-round, end)
