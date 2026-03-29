class SoundFX {
  static _ctx = null;

  static init() {
    if (this._ctx) return this._ctx;
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
      return null;
    }
    // Resume context if suspended (mobile Safari requires user gesture)
    if (this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
    return this._ctx;
  }

  static _ensureContext() {
    if (!this._ctx) this.init();
    if (!this._ctx) return null;
    if (this._ctx.state === 'suspended') {
      this._ctx.resume();
    }
    return this._ctx;
  }

  /**
   * Create a gain node with an attack/decay envelope to avoid clicks.
   */
  static _createEnvelope(ctx, startTime, attack, sustain, decay, peakGain = 0.3) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.setValueAtTime(peakGain, startTime + attack + sustain);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + sustain + decay);
    return gain;
  }

  /**
   * Ascending two-tone chime (C5 -> E5). Cheerful and short.
   */
  static correct() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // First tone: C5 (523.25 Hz)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 523.25;
    const env1 = this._createEnvelope(ctx, now, 0.01, 0.06, 0.1, 0.25);
    osc1.connect(env1);
    env1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.18);

    // Second tone: E5 (659.25 Hz)
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = 659.25;
    const env2 = this._createEnvelope(ctx, now + 0.1, 0.01, 0.08, 0.12, 0.25);
    osc2.connect(env2);
    env2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.32);
  }

  /**
   * Gentle descending tone. Low and soft, not scary for children.
   */
  static wrong() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.25);

    const env = this._createEnvelope(ctx, now, 0.01, 0.08, 0.18, 0.18);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /**
   * Rising sweep sound for bomb launch.
   */
  static bombLaunch() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.2);

    const env = this._createEnvelope(ctx, now, 0.01, 0.05, 0.16, 0.2);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /**
   * Short noise burst + low boom for explosion.
   */
  static explosion() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // White noise burst
    const bufferSize = ctx.sampleRate * 0.15;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const noiseEnv = this._createEnvelope(ctx, now, 0.005, 0.02, 0.12, 0.22);
    noise.connect(noiseEnv);
    noiseEnv.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.15);

    // Low boom underneath
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(80, now);
    boom.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    const boomEnv = this._createEnvelope(ctx, now, 0.005, 0.05, 0.2, 0.2);
    boom.connect(boomEnv);
    boomEnv.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.3);
  }

  /**
   * Victory jingle: C5 -> E5 -> G5 -> C6 ascending arpeggio.
   */
  static levelComplete() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const noteSpacing = 0.12;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const startTime = now + i * noteSpacing;
      const isLast = i === notes.length - 1;
      const sustainTime = isLast ? 0.15 : 0.06;
      const decayTime = isLast ? 0.25 : 0.1;

      const env = this._createEnvelope(ctx, startTime, 0.01, sustainTime, decayTime, 0.22);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.01 + sustainTime + decayTime + 0.01);
    });
  }

  /**
   * Short click/pop for button presses.
   */
  static buttonClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1000;

    const env = this._createEnvelope(ctx, now, 0.003, 0.01, 0.04, 0.2);
    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}
