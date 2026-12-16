// Synthesized WebAudio sounds: no audio files, no network. A find rings a
// bright two-note chime, a wrong tap buzzes low, a hint shimmers, clearing a
// round plays a little pentatonic run and the game ending a longer one.
// Nothing here plays until the player has pressed something, so browsers
// allow it.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, gain, when, slideTo) {
    const ac = ensure();
    if (ac === null || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const start = ac.currentTime + (when ?? 0);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(gain, start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    click() {
      tone(660, 0.07, 'triangle', 0.12);
    },
    find() {
      tone(880, 0.14, 'triangle', 0.16);
      tone(1318.5, 0.22, 'triangle', 0.14, 0.09);
    },
    wrong() {
      tone(180, 0.22, 'square', 0.1, 0, 110);
    },
    hint() {
      tone(1174.7, 0.12, 'sine', 0.1);
      tone(1568, 0.18, 'sine', 0.08, 0.1);
    },
    clear() {
      const notes = [523.25, 587.33, 698.46, 880.0, 1046.5];
      notes.forEach((freq, i) => tone(freq, 0.3, 'triangle', 0.13, i * 0.09));
    },
    gameend() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((freq, i) => tone(freq, 0.4, 'triangle', 0.13, i * 0.13));
    },
    timeout() {
      tone(392, 0.3, 'sawtooth', 0.09, 0, 220);
      tone(261.63, 0.45, 'sawtooth', 0.09, 0.28, 180);
    },
  };
}
