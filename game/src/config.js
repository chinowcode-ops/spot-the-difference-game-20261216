// Cari Bedanya — Pagi Nusantara. Every tuning number, round and colour
// in one place. The playfield is a fixed 1280x720 logical area; the
// renderer scales it to the window, so no rule below depends on the screen.

export const FIELD = { width: 1280, height: 720 };

// The two picture panels, side by side. Each panel is 600x520 in scene
// coordinates; the gap between them holds the "VS" medallion.
export const PANEL = { width: 600, height: 520, y: 110, gap: 40 };
export const PANEL_LEFT = { x: 20, y: PANEL.y };
export const PANEL_RIGHT = { x: 660, y: PANEL.y };

// The simulation's fixed step, in seconds: 60 updates a second whatever
// the display's rate.
export const STEP = 1 / 60;

// Three rounds in the morning, harder as they go: more differences,
// smaller ones, less time.
export const LEVELS = [
  {
    key: 'pantai',
    name: 'Pantai Pagi',
    sub: 'Pagi di tepi pantai — 5 perbedaan',
    timeLimit: 120,
    hintLimit: 2,
  },
  {
    key: 'kebun',
    name: 'Kebun Teh',
    sub: 'Pagi di kebun teh — 7 perbedaan',
    timeLimit: 100,
    hintLimit: 2,
  },
  {
    key: 'gadang',
    name: 'Rumah Gadang',
    sub: 'Siang di rumah gadang — 9 perbedaan',
    timeLimit: 90,
    hintLimit: 2,
  },
];

// Points for a found difference, lost on a wrong tap, lost on a hint, and
// earned per second left when a round is cleared.
export const SCORE = { find: 100, wrong: 10, hint: 30, timeBonus: 5 };

// How long a wrong-tap X stays on the picture, and how long a hint ring
// pulses around the difference it points at.
export const MARK = { wrongSeconds: 0.8, hintSeconds: 2.5 };

// A found difference is circled in gold on both pictures.
export const MARKER = { color: '#ffd94d', width: 5 };

export const PALETTE = {
  hud: '#123f3a',
  hudEdge: '#f2a541',
  panelEdge: '#0e2f2b',
  text: '#fdf6e3',
  muted: '#cfe3d8',
  panel: 'rgba(18, 63, 58, 0.72)',
  gold: '#f2a541',
  red: '#e5534b',
  green: '#7bc96f',
  sky: '#123f3a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best total score is kept between visits (this browser only). */
export const BEST_KEY = 'cari-bedanya-pagi.best';
