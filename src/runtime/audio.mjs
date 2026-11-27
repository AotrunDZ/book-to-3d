// app/src/runtime/audio.mjs — Offline procedural Web Audio synthesizer (archival cues, NO synthetic human voice)
export class ArchivalAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.triggered = [];
  }

  ensure() {
    if (this.muted || typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  playCue(name) {
    this.triggered.push({ cue: name, t: Date.now() });
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (name === 'slide_click' || name === 'lever_clack') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(name === 'slide_click' ? 190 : 140, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.06);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (name === 'paper_flip' || name === 'tile_snap') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(name === 'tile_snap' ? 520 : 310, now);
      osc.frequency.exponentialRampToValueAtTime(name === 'tile_snap' ? 760 : 210, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (name === 'mismatch_bump') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (name === 'phone_ring') {
      // Classic twin-bell office telephone ring (pure tone, no voice)
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.28;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, t0);
        gain.gain.setValueAtTime(0.09, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.22);
      }
    }
  }
}
