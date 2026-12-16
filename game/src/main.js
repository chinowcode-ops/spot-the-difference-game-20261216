// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between six screens: title,
// play, paused, round clear, game over and the end of all three rounds.
//
// ?seed=N fixes which side each difference hides on. ?shot=level1|level2|
// level3|clear (with &seed=N) stages that scene instead of running the
// loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_FIND, EVENT_GAMEEND, EVENT_GAMEOVER, EVENT_HINT, EVENT_LEVELCLEAR,
  EVENT_TIMEOUT, EVENT_WRONG, SCREEN_GAMEEND, SCREEN_PAUSED, SCREEN_PLAY,
  SCREEN_TITLE, createWorld,
} from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, 0);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each find.
  function announce(message) {
    status.textContent = message;
  }

  function playEvents(events) {
    if (events & EVENT_FIND) {
      audio.find();
      announce(world.state.message);
    }
    if (events & EVENT_WRONG) {
      audio.wrong();
      announce(world.state.message);
    }
    if (events & EVENT_HINT) audio.hint();
    if (events & EVENT_LEVELCLEAR) {
      audio.clear();
      announce(world.state.message);
    }
    if (events & EVENT_TIMEOUT) audio.timeout();
    if (events & EVENT_GAMEOVER) announce(world.state.message);
    if (events & EVENT_GAMEEND) {
      audio.gameend();
      if (world.state.score > best) {
        best = world.state.score;
        saveBest(best);
      }
      announce(world.state.message);
    }
  }

  function step() {
    const taken = input.take();
    if (taken.command === 'mute') {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
      return;
    }
    // Space / Enter / click starts from the title or moves on from a
    // round-clear screen; the world decides what a press means.
    if (taken.pressed) audio.unlock();
    const events = world.step(STEP, taken);
    playEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(world.state, world.state.screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the round run out unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY) {
      world.step(STEP, { mouseX: 0, mouseY: 0, hold: false, pressed: false, released: false, command: 'pause' });
      announce('Jeda.');
    }
  });

  world.reset();
  announce('Cari Bedanya — Pagi Nusantara. Klik atau tekan Spasi untuk mulai.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
