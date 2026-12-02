// Word Thief: the game state and the one rule, steal a letter and stay a word.
// No drawing here, no input here — just the round, the score, the hearts and the clock.
import {
  HEARTS, HINT_COST, MIN_WORD_LENGTH, ROUND_BONUS, ROUND_WORDS,
  STEAL_POINTS, TIME_LIMIT_SECONDS,
} from './config.js';
import { findHint, stealResult, validSteals } from './words.js';

export const STATUS_TITLE = 'title';
export const STATUS_PLAY = 'play';
export const STATUS_PAUSED = 'paused';
export const STATUS_OVER = 'over';

export function createWorld(random) {
  const state = {
    status: STATUS_TITLE,
    rounds: ROUND_WORDS.slice(),
    roundIndex: 0,
    word: ROUND_WORDS[0],
    chain: [ROUND_WORDS[0]],
    history: [],
    score: 0,
    hearts: HEARTS,
    timeLeft: TIME_LIMIT_SECONDS,
    steals: 0,
    wordsFound: 0,
    bestChain: 1,
    won: false,
    message: '',
    messageKind: 'info',
    hintIndex: -1,
    shakeUntil: 0,
    clock: 0,
  };

  /** Start over: the rounds come in seed order, the clock and hearts are fresh. */
  function reset() {
    state.rounds = random.shuffle(ROUND_WORDS);
    state.roundIndex = 0;
    state.word = state.rounds[0];
    state.chain = [state.word];
    state.history = [];
    state.score = 0;
    state.hearts = HEARTS;
    state.timeLeft = TIME_LIMIT_SECONDS;
    state.steals = 0;
    state.wordsFound = 0;
    state.bestChain = 1;
    state.won = false;
    state.message = 'Steal ONE letter — the rest must still be a word.';
    state.messageKind = 'info';
    state.hintIndex = -1;
    state.shakeUntil = 0;
    state.clock = 0;
    state.status = STATUS_PLAY;
  }

  function finishRound() {
    state.score += ROUND_BONUS;
    state.wordsFound += 1;
    if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;
    state.history.push({ start: state.rounds[state.roundIndex], chain: state.chain.slice() });
    if (state.roundIndex + 1 >= state.rounds.length) {
      state.won = true;
      state.status = STATUS_OVER;
      state.message = `You stole every word down to three letters! +${ROUND_BONUS} round bonus.`;
      state.messageKind = 'good';
      return;
    }
    state.roundIndex += 1;
    state.word = state.rounds[state.roundIndex];
    state.chain = [state.word];
    state.hintIndex = -1;
    state.message = `Round ${state.roundIndex + 1}: a fresh word. +${ROUND_BONUS} bonus banked.`;
    state.messageKind = 'good';
  }

  /**
   * Steal the letter at `index`. A legal steal scores and shortens the word;
   * an illegal one costs a heart and the letter snaps back.
   */
  function steal(index) {
    if (state.status !== STATUS_PLAY) return false;
    if (index < 0 || index >= state.word.length) return false;
    if (state.word.length <= MIN_WORD_LENGTH) return false;
    const stolen = state.word[index];
    const next = stealResult(state.word, index);
    state.hintIndex = -1;
    if (next === null) {
      state.hearts -= 1;
      state.shakeUntil = state.clock + 0.4;
      state.message = `"${state.word.slice(0, index) + state.word.slice(index + 1)}" is not a word — the ${stolen} snaps back.`;
      state.messageKind = 'bad';
      if (state.hearts <= 0) {
        state.status = STATUS_OVER;
        state.message = 'Out of hearts. The thief is caught!';
        state.messageKind = 'bad';
      }
      return false;
    }
    state.word = next;
    state.chain.push(next);
    state.steals += 1;
    state.score += STEAL_POINTS;
    if (state.chain.length > state.bestChain) state.bestChain = state.chain.length;
    if (next.length === MIN_WORD_LENGTH) {
      finishRound();
      return true;
    }
    state.message = `+${STEAL_POINTS} — "${next}" is a word! Steal again.`;
    state.messageKind = 'good';
    return true;
  }

  /** Spend points to light up one letter that can legally be stolen. */
  function hint() {
    if (state.status !== STATUS_PLAY) return false;
    const found = findHint(state.word);
    if (found === null) {
      state.message = 'No legal steal left in this word — try another round.';
      state.messageKind = 'bad';
      return false;
    }
    state.score = Math.max(0, state.score - HINT_COST);
    state.hintIndex = found.index;
    state.message = `Hint (−${HINT_COST}): try stealing the glowing ${found.letter}.`;
    state.messageKind = 'info';
    return true;
  }

  /** Advance the clock; the round ends when it runs out. */
  function tick(seconds) {
    if (state.status !== STATUS_PLAY) return;
    state.clock += seconds;
    state.timeLeft -= seconds;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.status = STATUS_OVER;
      state.message = 'Time up! The words kept their letters.';
      state.messageKind = 'bad';
    }
  }

  return {
    state,
    reset,
    steal,
    hint,
    tick,
    validSteals: () => validSteals(state.word),
  };
}
