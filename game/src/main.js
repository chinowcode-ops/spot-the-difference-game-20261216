// Cari Bedanya — Pagi Nusantara: the entry point.
// It wires the world, the input, the sounds and the renderer together
// into one fixed-step loop, and it knows two ways to run: the real game
// in a browser, and the screenshot mode behind ?shot=, which plays one
// scene forward with the autopilot and paints a single frame for the
// screenshot tool to capture.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_FIND,
  EVENT_GAMEEND,
  EVENT_GAMEOVER,
  EVENT_HINT,
  EVENT_LEVELCLEAR,
  EVENT_TIMEOUT,
  EVENT_WRONG,
  createWorld,
} from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedText = params.get('seed');
const seed = seedText === null ? Date.now() % 2147483647 : Number(seedText) || 7;
const shot = params.get('shot');

const canvas = document.getElementById('game') ?? document.querySelector('canvas');
// The page leaves the canvas at its default size; claim the full field
// as the backing store so one field unit is one canvas pixel.
canvas.width = FIELD.width;
canvas.height = FIELD.height;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const world = createWorld(createRandom(seed));
const input = createInput(canvas);
const audio = createAudio();
const renderer = createRenderer(ctx);

let best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;

function syncStatus() {
  if (statusEl !== null) statusEl.textContent = world.state.message;
}

function playSound(events, pressed) {
  if ((events & EVENT_FIND) !== 0) audio.find();
  else if ((events & EVENT_WRONG) !== 0) audio.wrong();
  else if ((events & EVENT_HINT) !== 0) audio.hint();
  else if ((events & EVENT_LEVELCLEAR) !== 0) audio.clear();
  else if ((events & EVENT_GAMEEND) !== 0) audio.gameend();
  else if ((events & EVENT_GAMEOVER) !== 0 || (events & EVENT_TIMEOUT) !== 0) audio.timeout();
  else if (pressed) audio.click();
}

/** Keep the best total score the moment it is beaten. */
function bankBest() {
  if (world.state.score > best) {
    best = world.state.score;
    window.localStorage.setItem(BEST_KEY, String(best));
  }
}

if (shot !== null) {
  stageShot(shot, world);
  bankBest();
  renderer.draw(world.state, best);
  syncStatus();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let debt = 0;
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    debt += elapsed;
    while (debt >= STEP) {
      debt -= STEP;
      const taken = input.take();
      if (taken.command === 'mute') {
        audio.toggleMute();
        continue;
      }
      if (taken.pressed) audio.unlock();
      const events = world.step(STEP, taken);
      playSound(events, taken.pressed);
      bankBest();
    }
    renderer.draw(world.state, best);
    syncStatus();
    requestAnimationFrame(frame);
  }
  renderer.draw(world.state, best);
  syncStatus();
  requestAnimationFrame(frame);
}
