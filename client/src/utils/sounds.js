let enabled = true;

export function setSoundEnabled(val) {
  enabled = val;
  localStorage.setItem('sounds', val ? '1' : '0');
}

export function isSoundEnabled() {
  return enabled;
}

function play(freq, duration, type = 'sine', volume = 0.1) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, duration);
  } catch { /* ignore */ }
}

export const sounds = {
  click: () => play(600, 80),
  move: () => play(440, 100),
  roll: () => { play(200, 50); setTimeout(() => play(300, 50), 60); setTimeout(() => play(400, 80), 120); },
  win: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => play(f, 150), i * 120)); },
  lose: () => play(220, 300, 'sawtooth'),
  notify: () => play(880, 120),
  chat: () => play(520, 60, 'triangle', 0.05),
  tick: () => play(700, 40, 'square', 0.04),
};

if (localStorage.getItem('sounds') === '0') enabled = false;
