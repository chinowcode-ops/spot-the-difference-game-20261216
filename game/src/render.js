// Cari Bedanya — Pagi Nusantara: everything the player sees.
// One draw per frame from the world state: the top bar (title, counter,
// score, timer), the two pictures with their gold rings and red X marks,
// the message bar at the bottom, and one overlay card per screen.
// The renderer never changes the world; it only reads it.
import { COLORS, FIELD, LEVELS, PANEL, PANEL_LEFT, PANEL_RIGHT } from './config.js';
import { sceneFor } from './scene.js';
import {
  SCREEN_GAMEEND,
  SCREEN_GAMEOVER,
  SCREEN_LEVELCLEAR,
  SCREEN_PAUSED,
  SCREEN_TITLE,
} from './world.js';

const INK = COLORS.ink;
const GOLD = COLORS.gold;

function mmss(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function cardPath(g, x, y, w, h, r) {
  g.beginPath();
  if (typeof g.roundRect === 'function') g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
}

export function createRenderer(ctx) {
  function text(str, x, y, font, fill, align = 'left') {
    ctx.font = font;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function dimAll() {
    ctx.fillStyle = 'rgba(6, 32, 28, 0.74)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function overlayCard(w, h) {
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillStyle = COLORS.bar;
    cardPath(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();
    return { x, y, w, h };
  }

  function drawTopBar(state, best) {
    const level = LEVELS[state.levelIndex];
    const scene = sceneFor(state.levelIndex);
    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(0, 0, FIELD.width, 100);
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(0, 100, FIELD.width, 2);
    // Left: the title and which round this is.
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillStyle = GOLD;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('CARI BEDANYA', 24, 34);
    const titleWidth = ctx.measureText('CARI BEDANYA').width;
    text(' — Pagi Nusantara', 24 + titleWidth, 34, '24px system-ui, sans-serif', INK);
    text(`Ronde ${state.levelIndex + 1}/3 · ${level.name}`, 24, 62, '17px system-ui, sans-serif', INK);
    text(level.blurb, 24, 86, '15px system-ui, sans-serif', COLORS.dim);
    // Centre: how many found, with one dot per difference.
    const total = scene.diffs.length;
    text(`Ditemukan ${state.found.size}/${total}`, 640, 34, 'bold 22px system-ui, sans-serif', INK, 'center');
    const dotsWidth = total * 24 - 8;
    for (let i = 0; i < total; i += 1) {
      const x = 640 - dotsWidth / 2 + i * 24 + 8;
      ctx.fillStyle = i < state.found.size ? GOLD : '#3a5a52';
      ctx.beginPath();
      ctx.arc(x, 62, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Right: score, best and hints, then the clock.
    text(`Skor ${state.score}`, 1256, 32, 'bold 24px system-ui, sans-serif', INK, 'right');
    text(
      `Terbaik ${best} · Petunjuk ${state.hintsLeft} (H)`,
      1256,
      58,
      '15px system-ui, sans-serif',
      COLORS.dim,
      'right',
    );
    const urgent = state.timeLeft <= 15 && state.timeLeft > 0;
    text(
      `Waktu ${mmss(state.timeLeft)}`,
      1256,
      86,
      'bold 26px system-ui, sans-serif',
      urgent ? COLORS.red : GOLD,
      'right',
    );
  }

  function drawPictures(state) {
    const scene = sceneFor(state.levelIndex);
    const sides = [
      ['left', PANEL_LEFT.x, 'KIRI'],
      ['right', PANEL_RIGHT.x, 'KANAN'],
    ];
    for (const [side, px, label] of sides) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, PANEL.y, PANEL.width, PANEL.height);
      ctx.clip();
      ctx.translate(px, PANEL.y);
      scene.backdrop(ctx);
      for (const d of scene.diffs) {
        ctx.save();
        ctx.translate(d.x, d.y);
        const changedHere = state.sides.get(d.id) === side;
        if (changedHere) d.alt(ctx);
        else d.base(ctx);
        ctx.restore();
      }
      ctx.restore();
      ctx.strokeStyle = COLORS.panelEdge;
      ctx.lineWidth = 3;
      ctx.strokeRect(px, PANEL.y, PANEL.width, PANEL.height);
      ctx.fillStyle = 'rgba(8, 48, 43, 0.85)';
      cardPath(ctx, px + 8, PANEL.y + 8, 62, 26, 6);
      ctx.fill();
      text(label, px + 39, PANEL.y + 27, 'bold 14px system-ui, sans-serif', INK, 'center');
    }
    // The VS badge in the gap between the pictures.
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(640, 360, 26, 0, Math.PI * 2);
    ctx.fill();
    text('VS', 640, 368, 'bold 20px system-ui, sans-serif', COLORS.bar, 'center');
  }

  function drawMarks(state) {
    const scene = sceneFor(state.levelIndex);
    const panels = [PANEL_LEFT.x, PANEL_RIGHT.x];
    // Gold rings on every difference already found, on both pictures.
    for (const d of scene.diffs) {
      if (!state.found.has(d.id)) continue;
      for (const px of panels) {
        const cx = px + d.x;
        const cy = PANEL.y + d.y;
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, d.r + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 217, 74, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, d.r + 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // The hint: one pulsing gold ring on both pictures.
    if (state.hint !== null) {
      const d = scene.diffs.find((item) => item.id === state.hint.id);
      if (d !== undefined) {
        const pulse = 1 + 0.1 * Math.sin(Date.now() / 180);
        for (const px of panels) {
          ctx.strokeStyle = COLORS.goldSoft;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(px + d.x, PANEL.y + d.y, (d.r + 9) * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    // Wrong taps: a red X where the tap landed, fading with its clock.
    for (const mark of state.wrongMarks) {
      const alpha = Math.min(1, mark.t / 0.5);
      ctx.strokeStyle = `rgba(229, 72, 77, ${alpha})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mark.x - 11, mark.y - 11);
      ctx.lineTo(mark.x + 11, mark.y + 11);
      ctx.moveTo(mark.x + 11, mark.y - 11);
      ctx.lineTo(mark.x - 11, mark.y + 11);
      ctx.stroke();
    }
  }

  function drawBottomBar(state) {
    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(0, 620, FIELD.width, 100);
    ctx.fillStyle = COLORS.line;
    ctx.fillRect(0, 618, FIELD.width, 2);
    text(state.message, 24, 652, '19px system-ui, sans-serif', INK);
    text(
      'Klik perbedaan di gambar kiri atau kanan · H petunjuk (−30) · R ulang ronde · P jeda · M suara',
      24,
      684,
      '15px system-ui, sans-serif',
      COLORS.dim,
    );
  }

  function drawTitle(state, best) {
    dimAll();
    const card = overlayCard(660, 380);
    const cx = card.x + card.w / 2;
    text('CARI BEDANYA', cx, card.y + 84, 'bold 54px system-ui, sans-serif', GOLD, 'center');
    text('Pagi Nusantara — tiga ronde, 21 perbedaan', cx, card.y + 122, '22px system-ui, sans-serif', INK, 'center');
    text('Klik perbedaan di gambar kiri atau kanan.', cx, card.y + 172, '18px system-ui, sans-serif', INK, 'center');
    text('Klik salah −10 · Petunjuk H −30 (2 per ronde).', cx, card.y + 202, '18px system-ui, sans-serif', INK, 'center');
    text('Sisa waktu jadi bonus +5 per detik.', cx, card.y + 232, '18px system-ui, sans-serif', INK, 'center');
    if (best > 0) text(`Skor terbaik: ${best}`, cx, card.y + 268, '18px system-ui, sans-serif', COLORS.dim, 'center');
    text('KLIK ATAU TEKAN SPASI UNTUK MULAI', cx, card.y + 322, 'bold 21px system-ui, sans-serif', GOLD, 'center');
  }

  function drawPaused() {
    dimAll();
    const card = overlayCard(480, 220);
    const cx = card.x + card.w / 2;
    text('JEDA', cx, card.y + 88, 'bold 48px system-ui, sans-serif', GOLD, 'center');
    text('P lanjut · R ulang ronde', cx, card.y + 138, '19px system-ui, sans-serif', INK, 'center');
    text('Klik atau tekan P untuk lanjut', cx, card.y + 172, '16px system-ui, sans-serif', COLORS.dim, 'center');
  }

  function drawLevelClear(state) {
    const level = LEVELS[state.levelIndex];
    dimAll();
    const card = overlayCard(620, 360);
    const cx = card.x + card.w / 2;
    text('RONDE SELESAI!', cx, card.y + 76, 'bold 44px system-ui, sans-serif', GOLD, 'center');
    text(`${level.name} — ${state.levelFound} perbedaan ketemu`, cx, card.y + 124, '21px system-ui, sans-serif', INK, 'center');
    text(
      `Bonus waktu +${state.levelBonus} · Skor ronde ${state.levelTotal}`,
      cx,
      card.y + 160,
      '19px system-ui, sans-serif',
      INK,
      'center',
    );
    text(`Skor total ${state.score}`, cx, card.y + 202, 'bold 26px system-ui, sans-serif', GOLD, 'center');
    const next = LEVELS[state.levelIndex + 1];
    if (next !== undefined) {
      const nextScene = sceneFor(state.levelIndex + 1);
      text(
        `Berikutnya: ${next.name} — ${nextScene.diffs.length} perbedaan`,
        cx,
        card.y + 244,
        '19px system-ui, sans-serif',
        INK,
        'center',
      );
    } else {
      text('Semua ronde selesai — klik untuk hasil akhir', cx, card.y + 244, '19px system-ui, sans-serif', INK, 'center');
    }
    text('KLIK UNTUK LANJUT', cx, card.y + 302, 'bold 21px system-ui, sans-serif', GOLD, 'center');
  }

  function drawGameOver(state) {
    const level = LEVELS[state.levelIndex];
    const scene = sceneFor(state.levelIndex);
    dimAll();
    const card = overlayCard(560, 300);
    const cx = card.x + card.w / 2;
    text('WAKTU HABIS!', cx, card.y + 84, 'bold 44px system-ui, sans-serif', COLORS.red, 'center');
    text(
      `${level.name} — ${state.found.size}/${scene.diffs.length} ketemu`,
      cx,
      card.y + 134,
      '21px system-ui, sans-serif',
      INK,
      'center',
    );
    text(`Skor ${state.score}`, cx, card.y + 172, '19px system-ui, sans-serif', INK, 'center');
    text('KLIK UNTUK COBA LAGI', cx, card.y + 236, 'bold 21px system-ui, sans-serif', GOLD, 'center');
  }

  function drawGameEnd(state, best) {
    dimAll();
    const card = overlayCard(620, 360);
    const cx = card.x + card.w / 2;
    text('PERMAINAN SELESAI!', cx, card.y + 76, 'bold 42px system-ui, sans-serif', GOLD, 'center');
    text('Semua ronde selesai!', cx, card.y + 122, '21px system-ui, sans-serif', INK, 'center');
    text(`Skor akhir ${state.score}`, cx, card.y + 164, 'bold 26px system-ui, sans-serif', GOLD, 'center');
    text(
      `${state.totalFound} dari ${state.totalDiffs} perbedaan ditemukan`,
      cx,
      card.y + 202,
      '19px system-ui, sans-serif',
      INK,
      'center',
    );
    const record = state.score > 0 && state.score >= best;
    text(
      record ? `Rekor baru! Skor terbaik ${best}` : `Skor terbaik ${best}`,
      cx,
      card.y + 240,
      '19px system-ui, sans-serif',
      record ? GOLD : COLORS.dim,
      'center',
    );
    text('KLIK UNTUK MAIN LAGI', cx, card.y + 302, 'bold 21px system-ui, sans-serif', GOLD, 'center');
  }

  return {
    draw(state, best) {
      ctx.fillStyle = COLORS.page;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawTopBar(state, best);
      drawPictures(state);
      drawMarks(state);
      drawBottomBar(state);
      if (state.screen === SCREEN_TITLE) drawTitle(state, best);
      else if (state.screen === SCREEN_PAUSED) drawPaused();
      else if (state.screen === SCREEN_LEVELCLEAR) drawLevelClear(state);
      else if (state.screen === SCREEN_GAMEOVER) drawGameOver(state);
      else if (state.screen === SCREEN_GAMEEND) drawGameEnd(state, best);
    },
  };
}
