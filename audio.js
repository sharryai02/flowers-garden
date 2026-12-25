// =========================================================
// THE ETERNAL GARDEN — Procedural Nocturnal Audio Engine
// Pure Web Audio API (no external audio files required)
// Includes: gentle night breeze, nocturnal ambience,
// soft ambient pad music, and magical pentatonic chimes.
// =========================================================

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.breezeGain = null;
    this.musicGain = null;
    this.cricketGain = null;
    this.isMuted = true;
    this.isInitialized = false;
    this.musicTimer = null;
    this.cricketTimer = null;
    this.chordIndex = 0;

    // Lush minor-9th / Lydian nocturnal chord progression (Hz)
    this.chords = [
      [146.83, 220.00, 261.63, 329.63], // Dm7
      [116.54, 174.61, 220.00, 293.66], // Bbmaj7
      [130.81, 196.00, 246.94, 329.63], // Cmaj7
      [110.00, 164.81, 220.00, 261.63], // Am7
    ];

    // Pentatonic chimes (D minor / F major high ethereal register)
    this.chimeScale = [587.33, 659.25, 698.46, 880.00, 1046.50, 1174.66, 1318.51];
  }

  init() {
    if (this.isInitialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    this._setupNightBreeze();
    this._setupAmbientMusic();
    this._setupCrickets();

    this.isInitialized = true;
  }

  _setupNightBreeze() {
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink-ish soft noise
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    // Slow wind sweep LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.breezeGain = this.ctx.createGain();
    this.breezeGain.gain.value = 0.38;

    noise.connect(filter);
    filter.connect(this.breezeGain);
    this.breezeGain.connect(this.masterGain);
    noise.start();
  }

  _setupAmbientMusic() {
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.16;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 920;

    this.musicGain.connect(lowpass);
    lowpass.connect(this.masterGain);

    const playNextChord = () => {
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const freqs = this.chords[this.chordIndex % this.chords.length];
      this.chordIndex++;

      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const env = this.ctx.createGain();

        osc.type = 'sine';
        osc2.type = 'triangle';
        osc.frequency.value = f;
        osc2.frequency.value = f * 1.003; // gentle chorus detune

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.06 / (idx * 0.3 + 1), now + 2.4);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 8.6);

        osc.connect(env);
        osc2.connect(env);
        env.connect(this.musicGain);

        osc.start(now);
        osc2.start(now);
        osc.stop(now + 9.0);
        osc2.stop(now + 9.0);
      });
    };

    playNextChord();
    this.musicTimer = setInterval(playNextChord, 7800);
  }

  _setupCrickets() {
    this.cricketGain = this.ctx.createGain();
    this.cricketGain.gain.value = 0.032;
    this.cricketGain.connect(this.masterGain);

    const chirp = () => {
      if (!this.ctx || this.isMuted) return;
      const now = this.ctx.currentTime;
      const freq = 3850 + Math.random() * 650;
      const pulses = 2 + Math.floor(Math.random() * 3);

      for (let i = 0; i < pulses; i++) {
        const t = now + i * 0.085;
        const osc = this.ctx.createOscillator();
        const env = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.45, t + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
        osc.connect(env);
        env.connect(this.cricketGain);
        osc.start(t);
        osc.stop(t + 0.075);
      }
    };

    this.cricketTimer = setInterval(() => {
      if (Math.random() < 0.65) chirp();
    }, 2400);
  }

  enable() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.isMuted = false;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0.85, now + 0.9);
    return true;
  }

  toggle() {
    if (!this.isInitialized) {
      return this.enable();
    }
    if (this.isMuted) {
      return this.enable();
    }
    this.isMuted = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    return false;
  }

  playChime(pitchOffset = 0, volume = 0.09) {
    if (!this.isInitialized || this.isMuted || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const baseFreq = this.chimeScale[Math.floor(Math.random() * this.chimeScale.length)];
    const freq = baseFreq * Math.pow(2, pitchOffset / 12);

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 2.0, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.18;

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.3);
    overtone.stop(now + 2.3);
  }

  playBloomSweep() {
    if (!this.isInitialized || this.isMuted || !this.ctx) return;
    [0, 2, 4, 7].forEach((offset, i) => {
      setTimeout(() => this.playChime(offset, 0.075), i * 110);
    });
  }

  dispose() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    if (this.cricketTimer) clearInterval(this.cricketTimer);
    if (this.ctx) this.ctx.close().catch(() => {});
  }
}
