# Dossier — Cari Bedanya: Pagi Nusantara

A complete, original 2D spot-the-difference game for the make.fun bounty
"Make the best spot the difference game"
(best-spot-the-difference-game-20261216-0400). It runs in a desktop browser
from static files under `game/` — no build step, no network request, no
vendored library. All art is drawn on canvas, all sound is synthesized with
WebAudio, all names are invented for this game.

## The game

**Cari Bedanya — Pagi Nusantara**: two pictures of Nusantara in the morning,
side by side, drawn from the same procedural code — except for a few hidden
differences. Tap a difference on either picture and a gold ring closes
around it on both. Three rounds, harder as they go:

- **Ronde 1 — Pantai Pagi** (120 detik, 5 perbedaan): a beach in the
  morning, a palm tree, a jumping fish, a bucket and spade. The sun hides
  behind a cloud, the beach umbrella changes colour, the boat's sail
  changes colour, the crab and the starfish disappear.
- **Ronde 2 — Kebun Teh** (100 detik, 7 perbedaan): a tea garden in the
  morning mist, a factory, two tea pickers. The chimney smoke vanishes,
  the butterfly disappears, the picker's hat changes colour, the sign
  reads TEH or KOPI, a tea tree vanishes, the basket empties, the tea
  flowers change colour.
- **Ronde 3 — Rumah Gadang** (90 detik, 9 perbedaan): a Minangkabau house
  in the late morning, a rice barn, a buffalo. The middle gonjong horn
  vanishes, the flag changes colour, the banana bunch disappears, a window
  lights up, the songket cloth changes colour, the rice barn's roof
  changes colour, the steps lose one, the buffalo and the chicken
  disappear.

- **The find that satisfies**: a tap on a difference rings it in gold on
  both pictures with a bright chime (+100). A tap on an already-found
  difference is free; a tap anywhere else costs 10 points and leaves a red
  X where it landed.
- **The hint that behaves**: H rings one still-hidden difference with a
  pulsing gold circle on both pictures, costs 30 points, two per round.
- **Time pressure you can feel**: the timer counts down in the HUD and
  turns red under 15 seconds; time left when a round clears becomes a
  bonus (+5 per second). A round with no time left ends in game over, with
  a retry for that round.
- **Playing it**: mouse or touch taps the pictures; H hint, R restart
  round, P pause, M mute. Space starts and moves on. The best total score
  is kept between visits. All sounds are synthesized WebAudio.

## Controls

- Mouse / touch: tap a difference on the left or right picture
- H: hint (−30, 2 per round) · R: restart round · P: pause · M: mute
- Space / click: start, continue, retry

## Files

- `game/index.html` — the page; loads `game/src/main.js` as a module
- `game/src/config.js` — every tuning number, round and colour
- `game/src/random.js` — seeded random source (mulberry32); `?seed=` fixes
  which side each difference hides on
- `game/src/scene.js` — the three morning scenes, drawn procedurally, and
  every difference with its base and changed form
- `game/src/world.js` — the rules: finds, wrong taps, hints, timer, rounds,
  scoring
- `game/src/render.js` — all drawing: morning HUD, the two pictures, gold
  markers, screens
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized WebAudio: chimes, buzzes, round-clear
  runs
- `game/src/autopilot.js` — the policy that plays the game for the screenshots
- `game/src/shots.js` — screenshot scenes (`?shot=level1|level2|level3|clear`):
  each plays the real rules forward with the autopilot, so a screenshot is
  a real round
- `game/src/main.js` — the fixed-step game loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `screenshots/` — 4 screenshots, real renders of the game's own code (seed 7):
  `1-pantai.jpg` (round 1, 2 of 5 found, gold rings on both pictures),
  `2-kebun.jpg` (round 2, 3 of 7 found), `3-gadang.jpg` (round 3, 4 of 9
  found), `4-clear.jpg` (round 1 cleared, bonus and total shown)
