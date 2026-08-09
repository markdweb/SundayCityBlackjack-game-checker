"use client";

/**
 * Minimal synthesized sound effects using the Web Audio API.
 * Avoids bundling external audio assets while still giving the table
 * tactile audio feedback for deals, chips, wins, and losses.
 */

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08,
  delay = 0
) {
  const audioCtx = getContext();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const startTime = audioCtx.currentTime + delay;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export const sounds = {
  cardDeal: () => tone(320, 0.09, "triangle", 0.06),
  cardFlip: () => tone(500, 0.07, "triangle", 0.05),
  chip: () => {
    tone(700, 0.05, "square", 0.03);
    tone(900, 0.05, "square", 0.03, 0.03);
  },
  win: () => {
    tone(523.25, 0.12, "sine", 0.08);
    tone(659.25, 0.12, "sine", 0.08, 0.09);
    tone(783.99, 0.18, "sine", 0.09, 0.18);
  },
  blackjack: () => {
    tone(523.25, 0.1, "sine", 0.09);
    tone(659.25, 0.1, "sine", 0.09, 0.08);
    tone(783.99, 0.1, "sine", 0.09, 0.16);
    tone(1046.5, 0.22, "sine", 0.1, 0.24);
  },
  lose: () => {
    tone(300, 0.16, "sawtooth", 0.06);
    tone(220, 0.22, "sawtooth", 0.06, 0.12);
  },
  push: () => tone(400, 0.14, "triangle", 0.06),
  click: () => tone(880, 0.04, "square", 0.03),
  error: () => tone(160, 0.1, "square", 0.05),
};

export function playSound(name: keyof typeof sounds, enabled: boolean) {
  if (!enabled) return;
  try {
    sounds[name]();
  } catch {
    // Audio is best-effort; never let it break gameplay.
  }
}
