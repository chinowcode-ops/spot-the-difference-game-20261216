// All drawing: the morning HUD, the two pictures with their gold
// find-markers, the VS medallion, and the title / pause / round-clear /
// game-over / end screens. The playfield is a fixed 1280x720; the canvas
// is scaled to fit the window, letterboxed.
import { FIELD, FONT, LEVELS, MARKER, PALETTE, PANEL, PANEL_LEFT, PANEL_RIGHT } from './config.js';
import { sceneFor } from './scene.js';
import {
  SCREEN_GAMEEND, SCREEN_GAMEOVER, SCREEN_LEVELCLEAR, SCREEN_PAUSED,
  SCREEN_PLAY, SCREEN_TITLE,
} from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw one picture panel: the scene, with each difference in its base form or its changed form. */
function drawPanel(ctx, state, panel, ox) {
  const scene = sceneFor(state.levelIndex);
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, PANEL.y, PANEL.width, PANEL.height);
  ctx.clip();
  ctx.translate(ox, PANEL.y);
  scene.drawStatic(ctx);
  for (const d of scene.diffs) {
    const alt = state.sides.get(d.id) === panel;
    d.draw(ctx, alt);
  }
  ctx.restore();
  // Border and corner tag.
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.strokeRect(ox, PANEL.y, PANEL.width, PANEL.height);
  ctx.fillStyle = 'rgba(18, 63, 58, 0.85)';
  roundRect(ctx, ox + 8, PANEL.y + 8, 64, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(panel === 'left' ? 'KIRI' : 'KANAN', ox + 40, PANEL.y + 22);
}

/** A gold ring around a found difference, on both pictures. */
function drawFoundMarkers(ctx, state, now) {
  const scene = sceneFor(state.levelIndex);
  const pulse = 1 + 0.06 * Math.sin(now / 300);
  ctx.strokeStyle = MARKER.color;
  ctx.lineWidth = MARKER.width;
  ctx.lineCap = 'round';
  for (const d of scene.diffs) {
    if (!state.found.has(d.id)) continue;
    for (const ox of [PANEL_LEFT.x, PANEL_RIGHT.x]) {
      ctx.beginPath();
      ctx.arc(ox + d.x, PANEL.y + d.y, (d.r + 8) * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // A hint ring pulses around one difference that is still hidden.
  if (state.hint !== null) {
    const d = scene.diffs.find((item) => item.id === state.hint.id);
    if (d !== undefined) {
      const alpha = 0.55 + 0.45 * Math.sin(now / 180);
      ctx.save();
      ctx.globalAlpha = Math.max(0.15, alpha);
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 4;
      for (const ox of [PANEL_LEFT.x, PANEL_RIGHT.x]) {
        ctx.beginPath();
        ctx.arc(ox + d.x, PANEL.y + d.y, d.r + 12, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // Red X marks where a wrong tap landed, fading with their own clock.
  for (const mark of state.wrongMarks) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, mark.t / 0.4);
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(mark.x - 12, mark.y - 12);
    ctx.lineTo(mark.x + 12, mark.y + 12);
    ctx.moveTo(mark.x + 12, mark.y - 12);
    ctx.lineTo(mark.x - 12, mark.y + 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, state, best) {
  const level = LEVELS[state.levelIndex];
  const scene = sceneFor(state.levelIndex);
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, FIELD.width, 96);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 96, FIELD.width, 3);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText('CARI BEDANYA', 20, 30);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px ' + FONT;
  ctx.fillText('— Pagi Nusantara', 218, 31);

  ctx.font = '16px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Ronde ${state.levelIndex + 1}/3 · ${level.name}`, 20, 60);
  ctx.fillText(level.sub, 20, 84);

  // Found counter.
  const foundText = `Ditemukan ${state.found.size}/${scene.diffs.length}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 22px ' + FONT;
  ctx.fillText(foundText, 640, 34);
  const dotsX = 640 - (scene.diffs.length * 26) / 2;
  for (let i = 0; i < scene.diffs.length; i += 1) {
    ctx.fillStyle = i < state.found.size ? PALETTE.gold : 'rgba(253, 246, 227, 0.25)';
    ctx.beginPath();
    ctx.arc(dotsX + 13 + i * 26, 66, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Score, hints, timer on the right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 22px ' + FONT;
  ctx.fillText(`Skor ${state.score}`, 1260, 30);
  ctx.font = '16px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Terbaik ${Math.max(best, state.score)} · Petunjuk ${state.hintsLeft} (H)`, 1260, 60);
  const lowTime = state.screen === SCREEN_PLAY && state.timeLeft <= 15;
  ctx.fillStyle = lowTime ? PALETTE.red : PALETTE.gold;
  ctx.font = 'bold 24px ' + FONT;
  const seconds = Math.max(0, Math.ceil(state.timeLeft));
  ctx.fillText(`Waktu ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, 1260, 82);
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 640, FIELD.width, 80);
  ctx.fillStyle = PALETTE.hudEdge;
  ctx.fillRect(0, 640, FIELD.width, 3);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '18px ' + FONT;
  ctx.fillText(state.message, 20, 668);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.fillText('Klik perbedaan di gambar kiri atau kanan · H petunjuk (−30) · R ulang ronde · P jeda · M suara', 20, 696);
}

function drawVs(ctx) {
  const cx = (PANEL_LEFT.x + PANEL.width + PANEL_RIGHT.x) / 2;
  const cy = PANEL.y + PANEL.height / 2;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#123f3a';
  ctx.font = 'bold 17px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', cx, cy + 1);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(14, 47, 43, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function panelCard(ctx, w, h) {
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2;
  ctx.fillStyle = 'rgba(18, 63, 58, 0.97)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  return { x, y, w, h };
}

function centerText(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, FIELD.width / 2, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(canvas.clientWidth / FIELD.width, canvas.clientHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale * dpr);
    canvas.height = Math.round(FIELD.height * scale * dpr);
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function draw(state, screen, best, now) {
    const moment = now ?? (typeof performance !== 'undefined' ? performance.now() : 0);
    fit();
    ctx.fillStyle = '#0e2f2b';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    if (screen === SCREEN_TITLE) {
      drawHud(ctx, state, best);
      drawPanel(ctx, state, 'left', PANEL_LEFT.x);
      drawPanel(ctx, state, 'right', PANEL_RIGHT.x);
      drawVs(ctx);
      drawBottomBar(ctx, state);
      dim(ctx);
      const card = panelCard(ctx, 760, 480);
      centerText(ctx, 'CARI BEDANYA', card.y + 62, 'bold 52px ' + FONT, PALETTE.gold);
      centerText(ctx, '— Pagi Nusantara —', card.y + 116, '28px ' + FONT, PALETTE.text);
      centerText(ctx, 'Dua gambar Nusantara di pagi hari, berdampingan.', card.y + 172, '19px ' + FONT, PALETTE.text);
      centerText(ctx, 'Ada 5, 7, lalu 9 perbedaan tersembunyi di tiga ronde.', card.y + 202, '19px ' + FONT, PALETTE.text);
      centerText(ctx, 'Klik perbedaan itu di gambar kiri ATAU kanan.', card.y + 232, '19px ' + FONT, PALETTE.text);
      centerText(ctx, 'Ketemu +100 · Salah −10 · Petunjuk (H) −30 · Sisa waktu jadi bonus.', card.y + 262, '18px ' + FONT, PALETTE.muted);
      centerText(ctx, 'H petunjuk · R ulang ronde · P jeda · M suara', card.y + 292, '18px ' + FONT, PALETTE.muted);
      centerText(ctx, 'KLIK ATAU TEKAN SPASI UNTUK MULAI', card.y + 360, 'bold 24px ' + FONT, PALETTE.gold);
      centerText(ctx, `Skor terbaik: ${best}`, card.y + 410, '17px ' + FONT, PALETTE.muted);
      return;
    }

    drawHud(ctx, state, best);
    drawPanel(ctx, state, 'left', PANEL_LEFT.x);
    drawPanel(ctx, state, 'right', PANEL_RIGHT.x);
    drawVs(ctx);
    drawFoundMarkers(ctx, state, moment);
    drawBottomBar(ctx, state);

    if (screen === SCREEN_PAUSED) {
      dim(ctx);
      const card = panelCard(ctx, 520, 240);
      centerText(ctx, 'JEDA', card.y + 60, 'bold 44px ' + FONT, PALETTE.gold);
      centerText(ctx, 'P untuk lanjut · R untuk ulang ronde', card.y + 130, '20px ' + FONT, PALETTE.text);
      centerText(ctx, `Skor ${state.score} · Ditemukan ${state.found.size}/${sceneFor(state.levelIndex).diffs.length}`, card.y + 172, '18px ' + FONT, PALETTE.muted);
    } else if (screen === SCREEN_LEVELCLEAR) {
      dim(ctx);
      const card = panelCard(ctx, 620, 340);
      centerText(ctx, 'RONDE SELESAI!', card.y + 58, 'bold 40px ' + FONT, PALETTE.gold);
      centerText(ctx, `${LEVELS[state.levelIndex].name} — ${state.levelFound} perbedaan ketemu`, card.y + 112, '21px ' + FONT, PALETTE.text);
      centerText(ctx, `Bonus waktu +${state.levelBonus} · Skor ronde ${state.levelTotal}`, card.y + 148, '20px ' + FONT, PALETTE.text);
      centerText(ctx, `Skor total ${state.score}`, card.y + 184, 'bold 24px ' + FONT, PALETTE.gold);
      if (state.levelIndex + 1 < LEVELS.length) {
        centerText(ctx, `Berikutnya: ${LEVELS[state.levelIndex + 1].name} — ${sceneFor(state.levelIndex + 1).diffs.length} perbedaan`, card.y + 232, '19px ' + FONT, PALETTE.muted);
        centerText(ctx, 'KLIK UNTUK LANJUT', card.y + 286, 'bold 22px ' + FONT, PALETTE.gold);
      } else {
        centerText(ctx, 'KLIK UNTUK LIHAT SKOR AKHIR', card.y + 286, 'bold 22px ' + FONT, PALETTE.gold);
      }
    } else if (screen === SCREEN_GAMEOVER) {
      dim(ctx);
      const card = panelCard(ctx, 620, 320);
      centerText(ctx, 'WAKTU HABIS', card.y + 58, 'bold 40px ' + FONT, PALETTE.red);
      centerText(ctx, `${LEVELS[state.levelIndex].name} — ketemu ${state.found.size} dari ${sceneFor(state.levelIndex).diffs.length} perbedaan`, card.y + 112, '20px ' + FONT, PALETTE.text);
      centerText(ctx, `Skor ${state.score} · Terbaik ${Math.max(best, state.score)}`, card.y + 150, '20px ' + FONT, PALETTE.text);
      centerText(ctx, 'KLIK UNTUK COBA LAGI RONDE INI', card.y + 220, 'bold 22px ' + FONT, PALETTE.gold);
    } else if (screen === SCREEN_GAMEEND) {
      dim(ctx);
      const card = panelCard(ctx, 680, 380);
      centerText(ctx, 'SELAMAT!', card.y + 58, 'bold 44px ' + FONT, PALETTE.gold);
      centerText(ctx, 'Semua perbedaan di tiga ronde ketemu.', card.y + 116, '21px ' + FONT, PALETTE.text);
      centerText(ctx, `Perbedaan ditemukan: ${state.totalFound}/${state.totalDiffs}`, card.y + 152, '20px ' + FONT, PALETTE.text);
      centerText(ctx, `SKOR AKHIR: ${state.score}`, card.y + 200, 'bold 30px ' + FONT, PALETTE.gold);
      centerText(ctx, `Skor terbaik: ${Math.max(best, state.score)}`, card.y + 244, '19px ' + FONT, PALETTE.muted);
      centerText(ctx, 'KLIK UNTUK MAIN LAGI', card.y + 312, 'bold 22px ' + FONT, PALETTE.gold);
    }
  }

  return { draw, fit };
}
