// The screenshot scenes behind ?shot=level1|level2|level3|clear. Each one
// plays the real rules forward from a fresh world with the autopilot, so
// the frame is what a real round looks like and the same seed always gives
// the same frame. A scene that never stages in time still paints the best
// frame it reached, so a screenshot is never blank.
import { STEP } from './config.js';
import { SCREEN_LEVELCLEAR, SCREEN_PLAY } from './world.js';
import { createAutopilot } from './autopilot.js';

/** Steps of game time a scene may take before it settles for what it has. */
const MAX_STEPS = 90000;

export function stageShot(name, world) {
  const goal = ['level1', 'level2', 'level3', 'clear'].includes(name) ? name : 'level1';
  const policy = createAutopilot(goal);
  world.reset();
  world.startGame();
  let steps = 0;
  let staged = false;
  while (steps < MAX_STEPS) {
    const { input, done } = policy(world.state);
    if (done) {
      staged = true;
      break;
    }
    world.step(STEP, input);
    steps += 1;
  }
  const screen = world.state.screen === SCREEN_LEVELCLEAR ? SCREEN_LEVELCLEAR : SCREEN_PLAY;
  return { screen, staged, steps };
}
