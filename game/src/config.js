// Cari Bedanya — Pagi Nusantara: every tuning number in one place.
// The field is a fixed 1280x720 stage; the two pictures sit side by side
// inside it, and everything else (timers, points, marks) is measured
// against the numbers below, so a balance change never means hunting
// through the drawing or rules code.
export const FIELD = { width: 1280, height: 720 };

// One fixed step of game time: the world and the browser loop both tick
// in sixtieths of a second.
export const STEP = 1 / 60;

// The two pictures: same size, a gap between them for the VS badge.
export const PANEL = { y: 110, width: 600, height: 500, gap: 40 };
export const PANEL_LEFT = { x: 20 };
export const PANEL_RIGHT = { x: PANEL_LEFT.x + PANEL.width + PANEL.gap };

// The three mornings, easiest first. timeLimit is the seconds on the
// clock for the round; hintLimit is how many hints the round allows.
export const LEVELS = [
  {
    name: 'Pantai Pagi',
    blurb: 'Pagi di tepi pantai — 5 perbedaan',
    timeLimit: 120,
    hintLimit: 2,
  },
  {
    name: 'Kebun Teh',
    blurb: 'Pagi berkabut di kebun teh — 7 perbedaan',
    timeLimit: 100,
    hintLimit: 2,
  },
  {
    name: 'Rumah Gadang',
    blurb: 'Menjelang siang di rumah gadang — 9 perbedaan',
    timeLimit: 90,
    hintLimit: 2,
  },
];

// Points: a find, a wrong tap, a hint, and one second of time left when
// a round clears.
export const SCORE = { find: 100, wrong: 10, hint: 30, timeBonus: 5 };

// How long the marks on the pictures stay visible, in seconds.
export const MARK = { wrongSeconds: 1.5, hintSeconds: 3 };

// Where the best total score lives between visits.
export const BEST_KEY = 'cari-bedanya-pagi-nusantara-best';

// The palette the renderer paints from, so the pictures and the chrome
// share one set of colours.
export const COLORS = {
  page: '#0d3b34',
  bar: '#0a2e29',
  line: '#f2b234',
  ink: '#fdf6e3',
  dim: '#9fc3b6',
  gold: '#f2b234',
  goldSoft: '#ffd94a',
  red: '#e5484d',
  panelEdge: '#08302b',
};
