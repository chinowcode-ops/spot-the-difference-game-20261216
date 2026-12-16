// Keyboard and pointer input. One-shot presses (start, pause, hint,
// restart) are queued as commands and taken once by the loop, so a press
// between two frames is never lost and never counted twice. Pointer
// coordinates are translated into the game's 1280x720 field.
import { FIELD } from './config.js';

export function createInput(canvas) {
  let mouseX = 640;
  let mouseY = 360;
  let hold = false;
  let pressed = false;
  let released = false;
  let command = null;

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width) * FIELD.width;
    mouseY = ((event.clientY - rect.top) / rect.height) * FIELD.height;
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) pressed = true;
      hold = true;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) command = 'pause';
    } else if (event.code === 'KeyH') {
      if (!event.repeat) command = 'hint';
    } else if (event.code === 'KeyR') {
      if (!event.repeat) command = 'restart';
    } else if (event.code === 'KeyM') {
      if (!event.repeat) command = 'mute';
    } else if (event.code === 'KeyN') {
      if (!event.repeat) command = 'next';
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      hold = false;
      released = true;
    }
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    hold = false;
  });
  canvas.addEventListener('pointermove', toField);
  canvas.addEventListener('pointerdown', (event) => {
    toField(event);
    if (!event.repeat) pressed = true;
    hold = true;
  });
  window.addEventListener('pointerup', () => {
    hold = false;
    released = true;
  });

  return {
    /** The input for one fixed step; edges are consumed by this call. */
    take() {
      const taken = { mouseX, mouseY, hold, pressed, released, command };
      pressed = false;
      released = false;
      command = null;
      return taken;
    },
    /** Where the pointer is in field coordinates. */
    pointer() {
      return { x: mouseX, y: mouseY };
    },
  };
}
