// All sound is WebAudio, synthesized at run time — no audio files.
// Rain is a looped filtered-noise bed; the radio is a pentatonic pluck
// melody; footsteps are soft ticks; the drawer reveal is a low gong;
// dawn is one warm chord. Nothing starts before the first click (the
// browser's autoplay rule), and M or the speaker icon mutes everything.
const PLUCK_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

let ctx = null;
let master = null;
let rainGain = null;
let rainSource = null;
let radioTimer = null;
let radioStep = 0;
let muted = false;

// Build the audio graph on the first user gesture.
export function ensureAudio(game) {
  if (ctx) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = game && game.muted ? 0 : 0.9;
    master.connect(ctx.destination);
    startRainBed();
  } catch {
    ctx = null;
  }
}

export function setMuted(game, value) {
  game.muted = value;
  muted = value;
  if (master && ctx) master.gain.setValueAtTime(value ? 0 : 0.9, ctx.currentTime);
}

export function isMuted() {
  return muted;
}

// --- Rain: two seconds of noise, looped through a low-pass filter. ---

function startRainBed() {
  if (!ctx || rainSource) return;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.05;
  rainSource = ctx.createBufferSource();
  rainSource.buffer = buffer;
  rainSource.loop = true;
  rainSource.connect(filter);
  filter.connect(rainGain);
  rainGain.connect(master);
  rainSource.start();
}

// Fade the rain out as dawn breaks.
export function fadeRain() {
  if (!ctx || !rainGain) return;
  rainGain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 2.5);
}

// --- Footsteps: a soft tick while Sari walks. ---

export function footstep() {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 140 + Math.random() * 40;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(ctx.currentTime + 0.08);
}

// --- Radio: a slow pentatonic pluck, one note every half second. ---

export function setRadio(on) {
  if (!ctx) return;
  if (on && radioTimer === null) {
    radioStep = 0;
    radioTimer = window.setInterval(playPluck, 480);
  } else if (!on && radioTimer !== null) {
    window.clearInterval(radioTimer);
    radioTimer = null;
  }
}

function playPluck() {
  if (!ctx || muted) return;
  const note = PLUCK_NOTES[radioStep % PLUCK_NOTES.length];
  radioStep += 1;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = note;
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(ctx.currentTime + 1.0);
}

// --- Reveal: one low gong when the drawer opens. ---

export function gong() {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 98;
  gain.gain.setValueAtTime(0.25, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  osc.stop(ctx.currentTime + 1.9);
}

// --- Dawn: one warm major chord as the rain fades. ---

export function dawnChord() {
  if (!ctx || muted) return;
  const notes = [261.63, 329.63, 392.0, 523.25];
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = note;
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.5);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 3.6);
  }
}
