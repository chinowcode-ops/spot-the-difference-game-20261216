// The policy that plays the game for the screenshots and the headless
// simulation: it starts the game, walks through the rounds, and clicks each
// hidden difference in turn (on the left picture), a few steps apart so a
// click is never swallowed. It knows where the differences are — a player
// does not — so it stages scenes, it never proves the game is findable by
// a human; the sim's own checks do that from the rules instead.
import { PANEL, PANEL_LEFT } from './config.js';
import { SCREEN_LEVELCLEAR, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { sceneFor } from './scene.js';

const TARGETS = {
  level1: { level: 0, found: 2 },
  level2: { level: 1, found: 3 },
  level3: { level: 2, found: 4 },
  clear: { level: 0, found: 5 },
};

const BLANK = { mouseX: 640, mouseY: 360, hold: false, pressed: false, released: false, command: null };

export function createAutopilot(goal) {
  const target = TARGETS[goal] ?? TARGETS.level1;
  let cooldown = 0;

  function clickNext(state) {
    if (cooldown > 0) {
      cooldown -= 1;
      return { ...BLANK };
    }
    const scene = sceneFor(state.levelIndex);
    const next = scene.diffs.find((d) => !state.found.has(d.id));
    if (next === undefined) return { ...BLANK };
    cooldown = 8;
    return {
      ...BLANK,
      mouseX: PANEL_LEFT.x + next.x,
      mouseY: PANEL.y + next.y,
      pressed: true,
    };
  }

  return function policy(state) {
    if (goal === 'clear' && state.screen === SCREEN_LEVELCLEAR) {
      return { input: { ...BLANK }, done: true };
    }
    if (state.screen === SCREEN_TITLE || state.screen === SCREEN_LEVELCLEAR) {
      return { input: { ...BLANK, pressed: true }, done: false };
    }
    if (state.screen !== SCREEN_PLAY) return { input: { ...BLANK }, done: false };
    if (state.levelIndex === target.level && state.found.size >= target.found) {
      return { input: { ...BLANK }, done: true };
    }
    if (state.levelIndex > target.level) return { input: { ...BLANK }, done: true };
    return { input: clickNext(state), done: false };
  };
}
