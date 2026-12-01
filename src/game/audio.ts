let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let wantMute = false;

export function unlockAudio() {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return;
  if (!ctx) {
    ctx = new AudioCtx({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = wantMute ? 0 : 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function setMuted(muted: boolean) {
  wantMute = muted;
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.02);
}

export function resumeAudio() {
  if (ctx && ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, dur: number, type: OscillatorType, volume: number, delay = 0) {
  if (!ctx || !master || wantMute) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.03);
  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

export function sfxRoll() {
  tone(210, 0.07, "triangle", 0.18);
  tone(140, 0.09, "sine", 0.1, 0.04);
}

export function sfxStep() {
  tone(380 + Math.random() * 90, 0.045, "triangle", 0.06);
}

export function sfxSix() {
  tone(523, 0.09, "sine", 0.1);
  tone(784, 0.12, "sine", 0.08, 0.07);
}

export function sfxCapture() {
  tone(180, 0.14, "sawtooth", 0.06);
  tone(120, 0.2, "triangle", 0.1, 0.03);
}

export function sfxWin() {
  [523, 659, 784, 1046].forEach((freq, index) => tone(freq, 0.16, "sine", 0.09, index * 0.09));
}

export function sfxNope() {
  tone(98, 0.14, "sine", 0.08);
}
