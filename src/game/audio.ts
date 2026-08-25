let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let musicTimer: number | null = null;
let enabled = { sfx: true, music: true };

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.0;
    musicGain.connect(master);
    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.9;
    sfxGain.connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, vol = 0.12, at = 0) {
  if (!enabled.sfx || !sfxGain) return;
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(sfxGain);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function unlockAudio() {
  ac();
  if (enabled.music && !musicTimer) startMusic();
}

export function setAudioFlags(sfx: boolean, music: boolean) {
  enabled = { sfx, music };
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(ac().currentTime);
    musicGain.gain.linearRampToValueAtTime(music ? 0.11 : 0, ac().currentTime + 0.3);
  }
  if (music && !musicTimer) startMusic();
  if (!music && musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

function startMusic() {
  ac();
  if (!musicGain) return;
  musicGain.gain.linearRampToValueAtTime(enabled.music ? 0.11 : 0, ac().currentTime + 0.4);
  const notes = [196, 247, 294, 330, 392, 330, 294, 247];
  let i = 0;
  const tick = () => {
    if (!enabled.music || !musicGain || !ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 900;
    o.type = "sine";
    o.frequency.value = notes[i % notes.length];
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.connect(f);
    f.connect(g);
    g.connect(musicGain);
    o.start(t);
    o.stop(t + 1.5);
    i++;
  };
  tick();
  musicTimer = window.setInterval(tick, 1600);
}

export const sfx = {
  tap() {
    tone(520, 0.06, "triangle", 0.06);
  },
  click() {
    tone(640, 0.05, "sine", 0.05);
  },
  launch() {
    if (!enabled.sfx || !sfxGain) return;
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sawtooth";
    const t = c.currentTime;
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(980, t + 0.16);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 1800;
    o.connect(f);
    f.connect(g);
    g.connect(sfxGain);
    o.start(t);
    o.stop(t + 0.24);
  },
  blocked() {
    tone(180, 0.12, "square", 0.05);
    tone(140, 0.16, "sawtooth", 0.03, 0.04);
  },
  star() {
    tone(660, 0.12, "sine", 0.07);
    tone(990, 0.16, "triangle", 0.05, 0.05);
  },
  win() {
    tone(523, 0.12, "sine", 0.07);
    tone(659, 0.14, "sine", 0.07, 0.09);
    tone(784, 0.22, "triangle", 0.08, 0.18);
  },
  coin() {
    tone(880, 0.08, "square", 0.04);
    tone(1320, 0.1, "sine", 0.05, 0.05);
  },
  error() {
    tone(220, 0.1, "square", 0.05);
  },
  claim() {
    tone(523, 0.08, "sine", 0.06);
    tone(784, 0.14, "triangle", 0.06, 0.07);
  },
};

export function haptic(ms = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
}
