// Cari Bedanya — Pagi Nusantara: the rules. Three morning rounds of
// spot-the-difference, a timer per round, points for each find, a small
// penalty for a wrong tap, hints that cost points, and a time bonus for
// clearing a round. Clicking either picture counts: a difference sits at
// the same spot in both pictures, and the changed version is on one side
// only, picked per difference when the round starts (seeded, so the same
// seed always hides them the same way).
import { LEVELS, MARK, PANEL, PANEL_LEFT, PANEL_RIGHT, SCORE, STEP } from './config.js';
import { sceneFor } from './scene.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LEVELCLEAR = 'levelclear';
export const SCREEN_GAMEOVER = 'gameover';
export const SCREEN_GAMEEND = 'gameend';
export const SCREEN_PAUSED = 'paused';

export const EVENT_FIND = 1;
export const EVENT_WRONG = 2;
export const EVENT_HINT = 4;
export const EVENT_LEVELCLEAR = 8;
export const EVENT_GAMEOVER = 16;
export const EVENT_GAMEEND = 32;
export const EVENT_START = 64;
export const EVENT_TIMEOUT = 128;

/** Where a field point lands: the panel ('left' | 'right') and scene coords, or null outside both pictures. */
export function locate(x, y) {
  const inY = y >= PANEL.y && y <= PANEL.y + PANEL.height;
  if (!inY) return null;
  if (x >= PANEL_LEFT.x && x <= PANEL_LEFT.x + PANEL.width) {
    return { panel: 'left', sx: x - PANEL_LEFT.x, sy: y - PANEL.y };
  }
  if (x >= PANEL_RIGHT.x && x <= PANEL_RIGHT.x + PANEL.width) {
    return { panel: 'right', sx: x - PANEL_RIGHT.x, sy: y - PANEL.y };
  }
  return null;
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    levelIndex: 0,
    score: 0,
    timeLeft: 0,
    found: new Set(),
    sides: new Map(),
    hintsLeft: 0,
    hint: null,
    wrongMarks: [],
    levelBonus: 0,
    levelFound: 0,
    levelTime: 0,
    levelTotal: 0,
    totalFound: 0,
    totalDiffs: 0,
    message: '',
  };

  function scene() {
    return sceneFor(state.levelIndex);
  }

  function diffs() {
    return scene().diffs;
  }

  /** The changed side of each difference, drawn once when a round starts. */
  function dealSides() {
    state.sides = new Map();
    for (const d of diffs()) {
      state.sides.set(d.id, random() < 0.5 ? 'left' : 'right');
    }
  }

  function startLevel(index) {
    state.levelIndex = index;
    const level = LEVELS[index];
    state.timeLeft = level.timeLimit;
    state.found = new Set();
    state.hintsLeft = level.hintLimit;
    state.hint = null;
    state.wrongMarks = [];
    state.levelBonus = 0;
    dealSides();
    state.screen = SCREEN_PLAY;
    state.message = `Ronde ${index + 1}: ${level.name} — cari ${diffs().length} perbedaan!`;
  }

  function levelClear() {
    const bonus = Math.ceil(state.timeLeft) * SCORE.timeBonus;
    state.levelBonus = bonus;
    state.levelFound = state.found.size;
    state.levelTime = LEVELS[state.levelIndex].timeLimit - state.timeLeft;
    state.levelTotal = state.found.size * SCORE.find + bonus;
    state.score += bonus;
    state.totalFound += state.found.size;
    state.totalDiffs += diffs().length;
    state.screen = SCREEN_LEVELCLEAR;
    state.message = `Ronde ${state.levelIndex + 1} selesai! Bonus waktu +${bonus}.`;
  }

  function gameEnd() {
    state.screen = SCREEN_GAMEEND;
    state.message = `Semua ronde selesai! Skor akhir ${state.score}.`;
  }

  function gameOver() {
    state.screen = SCREEN_GAMEOVER;
    state.message = 'Waktu habis! Coba lagi ronde ini.';
  }

  function handleClick(x, y) {
    const spot = locate(x, y);
    if (spot === null) return 0;
    // A tap on a difference already found — inside its gold ring — is free:
    // the player is re-checking, not guessing.
    for (const d of diffs()) {
      if (!state.found.has(d.id)) continue;
      const dx = spot.sx - d.x;
      const dy = spot.sy - d.y;
      if (dx * dx + dy * dy <= (d.r + 6) * (d.r + 6)) return 0;
    }
    for (const d of diffs()) {
      if (state.found.has(d.id)) continue;
      const dx = spot.sx - d.x;
      const dy = spot.sy - d.y;
      if (dx * dx + dy * dy <= (d.r + 6) * (d.r + 6)) {
        state.found.add(d.id);
        state.score += SCORE.find;
        state.message = `Ketemu! ${d.name} (+${SCORE.find})`;
        if (state.found.size === diffs().length) {
          levelClear();
          return EVENT_FIND | EVENT_LEVELCLEAR;
        }
        return EVENT_FIND;
      }
    }
    state.score = Math.max(0, state.score - SCORE.wrong);
    state.wrongMarks.push({ x, y, t: MARK.wrongSeconds });
    state.message = `Bukan itu. (-${SCORE.wrong})`;
    return EVENT_WRONG;
  }

  function useHint() {
    if (state.hintsLeft <= 0) {
      state.message = 'Petunjuk sudah habis di ronde ini.';
      return 0;
    }
    const left = diffs().filter((d) => !state.found.has(d.id));
    if (left.length === 0) return 0;
    const pick = left[Math.floor(random() * left.length)];
    state.hint = { id: pick.id, t: MARK.hintSeconds };
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - SCORE.hint);
    state.message = `Petunjuk: cari di sekitar lingkaran emas. (-${SCORE.hint})`;
    return EVENT_HINT;
  }

  return {
    state,

    reset() {
      state.screen = SCREEN_TITLE;
      state.levelIndex = 0;
      state.score = 0;
      state.timeLeft = 0;
      state.found = new Set();
      state.sides = new Map();
      state.hintsLeft = 0;
      state.hint = null;
      state.wrongMarks = [];
      state.levelBonus = 0;
      state.levelFound = 0;
      state.levelTime = 0;
      state.levelTotal = 0;
      state.totalFound = 0;
      state.totalDiffs = 0;
      state.message = 'Klik atau tekan Spasi untuk mulai.';
    },

    startGame() {
      state.score = 0;
      state.totalFound = 0;
      state.totalDiffs = 0;
      startLevel(0);
      return EVENT_START;
    },

    /** One fixed step. Returns an event bitmask for sounds and announcements. */
    step(dt, input) {
      const stepSeconds = dt ?? STEP;
      let events = 0;
      // Wrong-tap marks and hint rings fade on their own clocks.
      for (const mark of state.wrongMarks) mark.t -= stepSeconds;
      state.wrongMarks = state.wrongMarks.filter((mark) => mark.t > 0);
      if (state.hint !== null) {
        state.hint.t -= stepSeconds;
        if (state.hint.t <= 0) state.hint = null;
      }

      if (state.screen === SCREEN_TITLE) {
        if (input.pressed || input.command === 'start') {
          events |= this.startGame();
        }
        return events;
      }
      if (state.screen === SCREEN_PAUSED) {
        if (input.command === 'pause') state.screen = SCREEN_PLAY;
        else if (input.command === 'restart') startLevel(state.levelIndex);
        return events;
      }
      if (state.screen === SCREEN_LEVELCLEAR) {
        if (input.pressed || input.command === 'next' || input.command === 'start') {
          if (state.levelIndex + 1 < LEVELS.length) {
            startLevel(state.levelIndex + 1);
            events |= EVENT_START;
          } else {
            gameEnd();
            events |= EVENT_GAMEEND;
          }
        }
        return events;
      }
      if (state.screen === SCREEN_GAMEOVER) {
        if (input.pressed || input.command === 'retry' || input.command === 'start') {
          startLevel(state.levelIndex);
          events |= EVENT_START;
        }
        return events;
      }
      if (state.screen === SCREEN_GAMEEND) {
        if (input.pressed || input.command === 'start') {
          this.reset();
        }
        return events;
      }

      // SCREEN_PLAY
      state.timeLeft -= stepSeconds;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        gameOver();
        return EVENT_TIMEOUT | EVENT_GAMEOVER;
      }
      if (input.command === 'pause') {
        state.screen = SCREEN_PAUSED;
        return events;
      }
      if (input.command === 'restart') {
        startLevel(state.levelIndex);
        return EVENT_START;
      }
      if (input.command === 'hint') {
        events |= useHint();
        return events;
      }
      if (input.pressed) {
        events |= handleClick(input.mouseX, input.mouseY);
      }
      return events;
    },
  };
}
