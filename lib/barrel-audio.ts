'use client';

let sharedCtx: AudioContext | null = null;
let lastRollSoundAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (sharedCtx) {
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return null;
  try {
    sharedCtx = new AudioCtx();
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

export function unlockBarrelAudio(): void {
  getAudioContext();
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Slight warm tilt for organic cooperage wood/brass textures
    last = (last + 0.08 * white) / 1.08;
    data[i] = white * 0.65 + last * 1.4;
  }
  return buffer;
}

/**
 * Crisp, subtle metallic 'clink' + warm oak barrel resonance for hammer blows.
 */
export function playHammerClink(intensity = 1): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const level = Math.max(0.4, Math.min(1.2, intensity));

  // 1. Metallic iron-on-hoop 'clink' partials
  const partials = [
    { freq: 1580, type: 'sine' as OscillatorType, gain: 0.068, decay: 0.2 },
    { freq: 2790, type: 'triangle' as OscillatorType, gain: 0.042, decay: 0.14 },
    { freq: 4160, type: 'sine' as OscillatorType, gain: 0.024, decay: 0.095 },
  ];

  partials.forEach((p, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = p.type;
    // Slight pitch shimmer on strike
    osc.frequency.setValueAtTime(p.freq * (1 + idx * 0.004), now);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.985, now + p.decay);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(p.gain * level, now + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay + 0.02);
  });

  // 2. Crisp short impact transient click
  const clickSrc = ctx.createBufferSource();
  clickSrc.buffer = createNoiseBuffer(ctx, 0.03);
  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(2550, now);
  hp.Q.setValueAtTime(2.6, now);

  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(0.06 * level, now);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

  clickSrc.connect(hp);
  hp.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickSrc.start(now);
  clickSrc.stop(now + 0.03);

  // 3. Subtle hollow oak barrel body thud beneath the metallic clink
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(148, now);
  thud.frequency.exponentialRampToValueAtTime(72, now + 0.11);

  thudGain.gain.setValueAtTime(0.0001, now);
  thudGain.gain.linearRampToValueAtTime(0.075 * level, now + 0.005);
  thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(now);
  thud.stop(now + 0.14);
}

/**
 * Subtle warm woody barrel-rolling rumble & stave settle sound.
 */
export function playBarrelRoll(durationSec = 0.68, cooldownMs = 650): void {
  const nowMs = Date.now();
  if (nowMs - lastRollSoundAt < cooldownMs) return;
  lastRollSoundAt = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const dur = Math.max(0.32, Math.min(1.4, durationSec));

  // 1. Low-pass filtered rolling wood friction bed
  const rollSrc = ctx.createBufferSource();
  rollSrc.buffer = createNoiseBuffer(ctx, dur);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(115, now);
  lp.frequency.linearRampToValueAtTime(215, now + dur * 0.45);
  lp.frequency.exponentialRampToValueAtTime(88, now + dur);

  const rollGain = ctx.createGain();
  rollGain.gain.setValueAtTime(0.0001, now);
  rollGain.gain.linearRampToValueAtTime(0.055, now + dur * 0.22);
  rollGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  rollSrc.connect(lp);
  lp.connect(rollGain);
  rollGain.connect(ctx.destination);
  rollSrc.start(now);
  rollSrc.stop(now + dur + 0.03);

  // 2. Rhythmic wooden stave-on-floor cadence (3-4 muted hollow thuds)
  const stepCount = dur > 0.6 ? 4 : 3;
  for (let i = 0; i < stepCount; i++) {
    const t = now + (i + 0.35) * (dur / (stepCount + 0.4));
    const staveOsc = ctx.createOscillator();
    const staveGain = ctx.createGain();
    staveOsc.type = 'triangle';
    staveOsc.frequency.setValueAtTime(98 - i * 6, t);
    staveOsc.frequency.exponentialRampToValueAtTime(54, t + 0.085);

    const amp = 0.038 * (1 - i * 0.14);
    staveGain.gain.setValueAtTime(0.0001, t);
    staveGain.gain.linearRampToValueAtTime(amp, t + 0.008);
    staveGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    staveOsc.connect(staveGain);
    staveGain.connect(ctx.destination);
    staveOsc.start(t);
    staveOsc.stop(t + 0.1);
  }
}

/**
 * Light wooden ladder clack when the cooper sets the ladder down.
 */
export function playLadderSettle(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [0, 0.07].forEach((offset, idx) => {
    const t = now + offset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(idx === 0 ? 245 : 310, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.055);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.042, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  });
}

/**
 * Warm brass-oak confirmation tone when a breach finishes sealing.
 */
export function playSealChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  [660, 990].forEach((freq, idx) => {
    const t = now + idx * 0.045;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.036, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.22);
  });
}
