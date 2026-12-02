// Word Thief: the screenshot scenes behind ?shot=start|play|end.
// Each one plays the real rules forward from a fresh world with a simple
// autopilot (always steal the first legal letter), so the frame is what a
// short game really looks like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Steal the first legal letter until this one round ends at 3 letters. */
function playRound(world) {
  const round = world.state.roundIndex;
  while (world.state.status === 'play' && world.state.roundIndex === round && world.state.word.length > 3) {
    const steals = world.validSteals();
    if (steals.length === 0) break;
    world.steal(steals[0].index);
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    world.state.status = 'title';
    world.state.message = 'Steal ONE letter — the rest must still be a word.';
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    playRound(world);
    world.steal(world.validSteals()[0].index);
    world.steal(world.validSteals()[0].index);
    world.state.timeLeft = 74;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  while (world.state.status === 'play') playRound(world);
  world.state.timeLeft = 12;
  return { screen: SCREEN_OVER, best: world.state.score };
}
