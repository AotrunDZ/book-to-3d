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
    } else if (name === 'switch_click') {
      // Crisp metallic brass lamp toggle switch snap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
    } else if (name === 'ceramic_clink') {
      // Warm stoneware coffee cup & saucer harmonic clink
      for (const [freq, dur, vol] of [[1120, 0.11, 0.055], [1680, 0.08, 0.03]]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + dur);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.01);
      }
    } else if (name === 'key_clack') {
      // Rapid 3-key tactile mechanical keyboard click-clack burst
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(620 + i * 90, t0);
        osc.frequency.exponentialRampToValueAtTime(160, t0 + 0.025);
        gain.gain.setValueAtTime(0.065, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.03);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.035);
      }
    } else if (name === 'rack_hum') {
      // Brief GPU server relay click & cooling fan pulse
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(148, now + 0.16);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (name === 'mouse_click') {
      // Crisp micro-switch double tick (~18ms apart: press + release click)
      for (let i = 0; i < 2; i++) {
        const t0 = now + i * 0.018;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(i === 0 ? 1850 : 2250, t0);
        osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.012);
        gain.gain.setValueAtTime(i === 0 ? 0.045 : 0.032, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.014);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.016);
      }
    } else if (name === 'phone_pickup') {
      // Crisp handset lift clack + brief soft dial-tone hint
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (name === 'pen_tap' || name === 'book_thump') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(name === 'pen_tap' ? 880 : 120, now);
      osc.frequency.exponentialRampToValueAtTime(name === 'pen_tap' ? 320 : 52, now + 0.05);
      gain.gain.setValueAtTime(name === 'pen_tap' ? 0.05 : 0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } else if (name === 'train_rail') {
      // Rhythmic twin-beat low rail clack (da-dum ... da-dum, 2 cycles)
      for (let cycle = 0; cycle < 2; cycle++) {
        const baseT = now + cycle * 0.44;
        for (const [offset, freq] of [[0, 110], [0.11, 85]]) {
          const t0 = baseT + offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t0);
          osc.frequency.exponentialRampToValueAtTime(48, t0 + 0.07);
          gain.gain.setValueAtTime(0.085, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.09);
        }
      }
    } else if (name === 'footsteps') {
      // 3 soft muted corridor footsteps spaced 220ms
      for (let i = 0; i < 3; i++) {
        const t0 = now + i * 0.22;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, t0);
        osc.frequency.exponentialRampToValueAtTime(62, t0 + 0.065);
        gain.gain.setValueAtTime(0.065, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.075);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.085);
      }
    }
  }
}
