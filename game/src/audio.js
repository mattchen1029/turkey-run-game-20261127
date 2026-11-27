// Gobble Run — synthesized sound, WebAudio only, no audio files.
// One job: every gobble, cluck, thud and fanfare the game makes.
let audioCtx = null;
let muted = false;

function ctx() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, seconds, type, volume, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const start = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** The turkey's gobble: two quick low honks. */
export function playGobble() {
  tone(220, 0.09, 'sawtooth', 0.12, 0, 160);
  tone(180, 0.12, 'sawtooth', 0.12, 0.1, 120);
}

/** A happy cluck for corn. */
export function playCluck() {
  tone(520, 0.06, 'square', 0.07, 0, 700);
  tone(660, 0.07, 'square', 0.06, 0.07, 880);
}

/** A thud when the turkey hits something. */
export function playThud() {
  tone(140, 0.18, 'sine', 0.25, 0, 55);
  tone(90, 0.14, 'triangle', 0.15, 0.02, 50);
}

/** The farmer's alarm: a rising two-note warning. */
export function playAlarm() {
  tone(330, 0.12, 'square', 0.08, 0, 440);
  tone(440, 0.12, 'square', 0.08, 0.13, 330);
}

/** A golden-feather sparkle. */
export function playSparkle() {
  [880, 1108, 1318, 1760].forEach((freq, i) => tone(freq, 0.12, 'sine', 0.08, i * 0.06));
}

/** The escape fanfare. */
export function playFanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.28, 'triangle', 0.12, i * 0.13));
  tone(1318, 0.5, 'triangle', 0.1, 0.55);
}

/** A soft click for menus. */
export function playClick() {
  tone(700, 0.05, 'sine', 0.08);
}
