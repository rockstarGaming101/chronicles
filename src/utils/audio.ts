import { IllustrationKey } from '../types/game';

export type MusicMood = 'menu' | 'peace' | 'war' | 'winter';
export type UiClickVariant = 'button' | 'tab' | 'close' | 'toggle' | 'confirm';

const MUSIC_PREF_KEY = 'coc_music_enabled';
// Soft D-Dorian tones for non-fatiguing round-robin UI feedback
const UI_SCALE = [146.83, 164.81, 174.61, 196.0, 220.0];

// Authentic medieval modal pitch sets (Hz)
const NOTE = {
  A1: 55.0,
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Gs3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// Curated medieval harmonic progressions (each chord holds 1 full bar)
const PEACE_PROGRESSIONS: { root: number; fifth: number; third: number; octave: number; melody: number[] }[][] = [
  // D Dorian stately courtly pavane
  [
    { root: NOTE.D3, fifth: NOTE.A3, third: NOTE.F3, octave: NOTE.D4, melody: [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.G4] },
    { root: NOTE.C3, fifth: NOTE.G3, third: NOTE.E3, octave: NOTE.C4, melody: [NOTE.G4, NOTE.E4, NOTE.F4, NOTE.E4] },
    { root: NOTE.G3, fifth: NOTE.D4, third: NOTE.B3, octave: NOTE.G4, melody: [NOTE.B4, NOTE.A4, NOTE.G4, NOTE.F4] },
    { root: NOTE.A2, fifth: NOTE.E3, third: NOTE.C3, octave: NOTE.A3, melody: [NOTE.E4, NOTE.F4, NOTE.E4, NOTE.D4] },
  ],
  // D Dorian wandering bard ballade
  [
    { root: NOTE.D3, fifth: NOTE.A3, third: NOTE.F3, octave: NOTE.D4, melody: [NOTE.A4, NOTE.G4, NOTE.F4, NOTE.E4] },
    { root: NOTE.F3, fifth: NOTE.C4, third: NOTE.A3, octave: NOTE.F4, melody: [NOTE.F4, NOTE.A4, NOTE.C5, NOTE.A4] },
    { root: NOTE.C3, fifth: NOTE.G3, third: NOTE.E3, octave: NOTE.C4, melody: [NOTE.G4, NOTE.A4, NOTE.G4, NOTE.E4] },
    { root: NOTE.D3, fifth: NOTE.A3, third: NOTE.F3, octave: NOTE.D4, melody: [NOTE.F4, NOTE.E4, NOTE.D4, 0] },
  ],
  // A Aeolian solemn cloister theme
  [
    { root: NOTE.A2, fifth: NOTE.E3, third: NOTE.C3, octave: NOTE.A3, melody: [NOTE.E4, NOTE.A4, NOTE.G4, NOTE.F4] },
    { root: NOTE.G2, fifth: NOTE.D3, third: NOTE.B2, octave: NOTE.G3, melody: [NOTE.G4, NOTE.F4, NOTE.E4, NOTE.D4] },
    { root: NOTE.F2, fifth: NOTE.C3, third: NOTE.A2, octave: NOTE.F3, melody: [NOTE.C4, NOTE.F4, NOTE.E4, NOTE.D4] },
    { root: NOTE.E2, fifth: NOTE.B2, third: NOTE.G2, octave: NOTE.E3, melody: [NOTE.E4, NOTE.G4, NOTE.E4, 0] },
  ],
];

const WAR_PROGRESSIONS: { root: number; fifth: number; third: number; octave: number; melody: number[] }[][] = [
  // D Phrygian/Minor martial march
  [
    { root: NOTE.D2, fifth: NOTE.A2, third: NOTE.F2, octave: NOTE.D3, melody: [NOTE.D4, 0, NOTE.F4, NOTE.E4] },
    { root: NOTE.Eb3 * 0.5, fifth: NOTE.Bb2, third: NOTE.G2, octave: NOTE.Eb3, melody: [NOTE.G4, NOTE.F4, NOTE.Eb4, NOTE.D4] },
    { root: NOTE.C3 * 0.5, fifth: NOTE.G2, third: NOTE.Eb3 * 0.5, octave: NOTE.C3, melody: [NOTE.C4, 0, NOTE.Eb4, NOTE.G4] },
    { root: NOTE.D2, fifth: NOTE.A2, third: NOTE.F2, octave: NOTE.D3, melody: [NOTE.F4, NOTE.E4, NOTE.D4, 0] },
  ],
  // A Minor siege advance
  [
    { root: NOTE.A1, fifth: NOTE.E2, third: NOTE.C2, octave: NOTE.A2, melody: [NOTE.A3, NOTE.C4, NOTE.E4, 0] },
    { root: NOTE.F2, fifth: NOTE.C3, third: NOTE.A2, octave: NOTE.F3, melody: [NOTE.F4, 0, NOTE.E4, NOTE.C4] },
    { root: NOTE.G2, fifth: NOTE.D3, third: NOTE.Bb2, octave: NOTE.G3, melody: [NOTE.D4, NOTE.G4, NOTE.F4, NOTE.D4] },
    { root: NOTE.E2, fifth: NOTE.B2, third: NOTE.G2, octave: NOTE.E3, melody: [NOTE.E4, 0, NOTE.D4, 0] },
  ],
];

const WINTER_PROGRESSIONS: { root: number; fifth: number; third: number; octave: number; melody: number[] }[][] = [
  // Stark Northern Hall (D Aeolian)
  [
    { root: NOTE.D2, fifth: NOTE.A2, third: NOTE.F2, octave: NOTE.D3, melody: [NOTE.A4, 0, 0, NOTE.F4] },
    { root: NOTE.Bb2 * 0.5, fifth: NOTE.F2, third: NOTE.D2, octave: NOTE.Bb2, melody: [NOTE.G4, 0, NOTE.F4, 0] },
    { root: NOTE.C3 * 0.5, fifth: NOTE.G2, third: NOTE.E2, octave: NOTE.C3, melody: [NOTE.E4, 0, 0, NOTE.G4] },
    { root: NOTE.D2, fifth: NOTE.A2, third: NOTE.F2, octave: NOTE.D3, melody: [NOTE.F4, NOTE.E4, NOTE.D4, 0] },
  ],
  // Cold Iron Watch (E Aeolian)
  [
    { root: NOTE.E2, fifth: NOTE.B2, third: NOTE.G2, octave: NOTE.E3, melody: [NOTE.B4, 0, NOTE.G4, 0] },
    { root: NOTE.C2, fifth: NOTE.G2, third: NOTE.E2, octave: NOTE.C3, melody: [NOTE.A4, 0, NOTE.G4, NOTE.E4] },
    { root: NOTE.D2, fifth: NOTE.A2, third: NOTE.Fs3 * 0.5, octave: NOTE.D3, melody: [NOTE.Fs4, 0, 0, NOTE.E4] },
    { root: NOTE.E2, fifth: NOTE.B2, third: NOTE.G2, octave: NOTE.E3, melody: [NOTE.E4, 0, 0, 0] },
  ],
];

class MedievalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private uiGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private bgPaused = false;
  private idleSuspendTimer: number | null = null;
  private stingerTimers: number[] = [];
  private introTimers: number[] = [];
  private lastSfxAt = 0;
  private lastUiClickAt = 0;
  private uiStepIndex = 0;

  // Background music scheduler state
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private musicMood: MusicMood = 'menu';
  private musicBarIndex = 0;
  private musicPhraseIndex = 0;
  private musicNextBarTime = 0;
  private activeMusicNodes: Set<AudioNode> = new Set();

  public muted = false;
  public musicEnabled = true;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(MUSIC_PREF_KEY);
        if (stored === '0') this.musicEnabled = false;
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private buildStoneHallImpulse(ctx: AudioContext): AudioBuffer {
    // 2.15s warm dark medieval cathedral / stone castle hall impulse response
    const duration = 2.15;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.75) * (i < rate * 0.018 ? i / (rate * 0.018) : 1);
        const white = Math.random() * 2 - 1;
        // One-pole low-pass darkening over time so reverb sounds like warm stone, not bright hiss
        const damp = 0.28 + 0.48 * t;
        lp = lp * damp + white * (1 - damp);
        data[i] = lp * env * 0.65;
      }
      // Subtle early stone-wall reflections for spatial depth
      const reflections = [0.021, 0.037, 0.059, 0.089, 0.123];
      for (let r = 0; r < reflections.length; r++) {
        const idx = Math.floor((reflections[r] + ch * 0.004) * rate);
        if (idx < length) {
          data[idx] += (0.24 - r * 0.035) * (r % 2 === 0 ? 1 : -1);
        }
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.bgPaused || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master chain: soft warm silk low-pass -> gentle glue compressor -> master gain -> output
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3.2;
      compressor.attack.value = 0.012;
      compressor.release.value = 0.22;

      const warmShelf = this.ctx.createBiquadFilter();
      warmShelf.type = 'lowpass';
      warmShelf.frequency.value = 6800;
      warmShelf.Q.value = 0.5;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.88;

      warmShelf.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Cathedral / great-hall reverb bus
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.buildStoneHallImpulse(this.ctx);

      this.reverbSendGain = this.ctx.createGain();
      this.reverbSendGain.gain.value = 0.42;
      this.reverbSendGain.connect(this.reverbNode);
      this.reverbNode.connect(warmShelf);

      // SFX bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.9;
      this.sfxGain.connect(warmShelf);
      const sfxVerb = this.ctx.createGain();
      sfxVerb.gain.value = 0.48;
      this.sfxGain.connect(sfxVerb);
      sfxVerb.connect(this.reverbSendGain);

      // Intimate UI bus (mostly dry oak/vellum feel with a tiny whisper of room air so rapid clicks never get tiring)
      this.uiGain = this.ctx.createGain();
      this.uiGain.gain.value = 0.72;
      this.uiGain.connect(warmShelf);
      const uiVerb = this.ctx.createGain();
      uiVerb.gain.value = 0.12;
      this.uiGain.connect(uiVerb);
      uiVerb.connect(this.reverbSendGain);

      // Music bus (separate volume + smooth ducking during dramatic event stingers)
      this.musicDuckGain = this.ctx.createGain();
      this.musicDuckGain.gain.value = 1.0;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.52;
      this.musicGain.connect(this.musicDuckGain);
      this.musicDuckGain.connect(warmShelf);
      const musicVerb = this.ctx.createGain();
      musicVerb.gain.value = 0.78;
      this.musicDuckGain.connect(musicVerb);
      musicVerb.connect(this.reverbSendGain);

      // Pre-build 2s pink-ish noise buffer for parchment, steel, drums, breath & northern wind
      const len = Math.floor(this.ctx.sampleRate * 2.0);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.16) * 0.52;
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.scheduleIdleSuspend();
    return this.ctx;
  }

  private scheduleIdleSuspend() {
    if (typeof window === 'undefined') return;
    if (this.idleSuspendTimer !== null) {
      window.clearTimeout(this.idleSuspendTimer);
      this.idleSuspendTimer = null;
    }
    // Never suspend while background music is actively playing!
    if (this.musicPlaying && this.musicEnabled && !this.muted && !this.bgPaused) {
      return;
    }
    this.idleSuspendTimer = window.setTimeout(() => {
      this.idleSuspendTimer = null;
      if (this.musicPlaying && this.musicEnabled && !this.muted && !this.bgPaused) return;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, 4000);
  }

  private clearStingerTimers() {
    if (typeof window === 'undefined') return;
    for (const id of this.stingerTimers) window.clearTimeout(id);
    this.stingerTimers = [];
  }

  private scheduleStingerTimer(fn: () => void, ms: number) {
    if (typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      this.stingerTimers = this.stingerTimers.filter((t) => t !== id);
      if (!this.muted && !this.bgPaused) fn();
    }, ms);
    this.stingerTimers.push(id);
  }

  private duckMusic(durationSec = 1.6, duckLevel = 0.34) {
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    const g = this.musicDuckGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.05, g.value), now);
    g.linearRampToValueAtTime(duckLevel, now + 0.08);
    g.setValueAtTime(duckLevel, now + durationSec * 0.55);
    g.linearRampToValueAtTime(1.0, now + durationSec + 0.45);
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx && this.musicEnabled && !this.musicPlaying && !this.muted && !this.bgPaused) {
      this.startMusic();
    }
  }

  public isAudioUnlocked(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUSIC_PREF_KEY, enabled ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
    }
    if (enabled && !this.muted && !this.bgPaused) {
      this.startMusic();
    } else {
      this.stopMusic();
      this.scheduleIdleSuspend();
    }
  }

  public setMusicMood(mood: MusicMood) {
    if (this.musicMood === mood) return;
    this.musicMood = mood;
    this.musicBarIndex = 0;
  }

  public startMusic() {
    if (!this.musicEnabled || this.muted || this.bgPaused) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;
    if (this.musicPlaying) return;

    this.musicPlaying = true;
    if (this.idleSuspendTimer !== null) {
      window.clearTimeout(this.idleSuspendTimer);
      this.idleSuspendTimer = null;
    }
    this.musicGain.gain.cancelScheduledValues(ctx.currentTime);
    this.musicGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.musicGain.gain.linearRampToValueAtTime(0.52, ctx.currentTime + 1.4);

    this.musicNextBarTime = ctx.currentTime + 0.12;
    this.scheduleNextBar();
  }

  public stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(0.001, now, 0.12);
    }
    // Gently release active scheduled music nodes
    this.activeMusicNodes.clear();
  }

  public setBackgroundPaused(paused: boolean) {
    if (this.bgPaused === paused) return;
    this.bgPaused = paused;
    if (paused) {
      this.clearStingerTimers();
      this.stopIntroSounds();
      if (this.musicTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
      if (this.idleSuspendTimer !== null) {
        window.clearTimeout(this.idleSuspendTimer);
        this.idleSuspendTimer = null;
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (!this.muted) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && this.musicPlaying && this.ctx) {
        this.musicNextBarTime = this.ctx.currentTime + 0.18;
        this.scheduleNextBar();
      } else {
        this.scheduleIdleSuspend();
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.88, this.ctx.currentTime, 0.05);
    }
    if (muted) {
      this.clearStingerTimers();
      this.stopIntroSounds();
      if (this.musicTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
      if (this.idleSuspendTimer !== null) {
        window.clearTimeout(this.idleSuspendTimer);
        this.idleSuspendTimer = null;
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (!this.bgPaused) {
      this.ensureContext();
      if (this.musicEnabled) {
        if (this.musicPlaying && this.ctx) {
          this.musicNextBarTime = this.ctx.currentTime + 0.15;
          this.scheduleNextBar();
        } else {
          this.startMusic();
        }
      }
    }
  }

  // ==================== ACOUSTIC MEDIEVAL INSTRUMENTS ====================

  private playFrameDrum(startTime: number, level = 0.2, pitch = 112, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out) return;

    // Warm resonant bodhrán / goatskin shell
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.18, startTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.44, startTime + 0.18);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(level, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.34);

    osc.connect(gain);
    gain.connect(out);
    osc.start(startTime);
    osc.stop(startTime + 0.36);

    // Subtle beater / palm strike transient
    if (this.noiseBuffer) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(pitch * 3.1, startTime);
      bp.Q.setValueAtTime(1.6, startTime);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(level * 0.42, startTime);
      ng.gain.exponentialRampToValueAtTime(0.001, startTime + 0.065);
      n.connect(bp);
      bp.connect(ng);
      ng.connect(out);
      n.start(startTime);
      n.stop(startTime + 0.08);
    }
  }

  private playNoiseBurst(
    filterFreq: number,
    q: number,
    dur: number,
    level: number,
    startTime?: number,
    filterType: BiquadFilterType = 'bandpass',
    bus?: AudioNode
  ) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer) return;
    const now = startTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(level, now + Math.min(0.025, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  private playLuteNote(freq: number, startTime: number, dur = 1.4, level = 0.14, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(3600, freq * 6.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(280, freq * 1.45), startTime + dur * 0.65);
    filter.Q.value = 1.1;

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.001, startTime);
    bodyGain.gain.linearRampToValueAtTime(level, startTime + 0.008);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    // Warm plucked double-course string (subtle chorusing like real medieval lute)
    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'sawtooth';
    o2.frequency.setValueAtTime(freq * 1.0022, startTime);
    const o2g = ctx.createGain();
    o2g.gain.value = 0.3;

    o1.connect(filter);
    o2.connect(o2g);
    o2g.connect(filter);
    filter.connect(bodyGain);
    bodyGain.connect(out);

    o1.start(startTime);
    o2.start(startTime);
    o1.stop(startTime + dur + 0.05);
    o2.stop(startTime + dur + 0.05);

    // Tiny fingernail pluck transient
    if (this.noiseBuffer) {
      this.playNoiseBurst(Math.min(4200, freq * 5.2), 2.4, 0.028, level * 0.3, startTime, 'bandpass', out);
    }
  }

  private playFluteNote(freq: number, startTime: number, dur = 1.2, level = 0.11, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.09);
    env.gain.setValueAtTime(level * 0.9, startTime + Math.max(0.11, dur - 0.16));
    env.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq * 2, startTime);
    const o2g = ctx.createGain();
    o2g.gain.value = 0.09;

    // Gentle player vibrato entering softly after note attack
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 4.9;
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0085, startTime + Math.min(0.28, dur * 0.4));
    lfo.connect(lfoGain);
    lfoGain.connect(o1.frequency);

    o1.connect(env);
    o2.connect(o2g);
    o2g.connect(env);
    env.connect(out);

    // Subtle wooden breath whisper
    this.playNoiseBurst(freq * 2.4, 3.6, Math.min(0.24, dur * 0.45), level * 0.22, startTime, 'bandpass', out);

    o1.start(startTime);
    o2.start(startTime);
    lfo.start(startTime);
    o1.stop(startTime + dur + 0.04);
    o2.stop(startTime + dur + 0.04);
    lfo.stop(startTime + dur + 0.04);
  }

  private playStringPad(freqs: number[], startTime: number, dur = 3.6, level = 0.065, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(360, startTime);
    filter.frequency.linearRampToValueAtTime(760, startTime + dur * 0.42);
    filter.frequency.linearRampToValueAtTime(320, startTime + dur);
    filter.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + Math.min(0.65, dur * 0.25));
    env.gain.setValueAtTime(level * 0.9, startTime + dur * 0.65);
    env.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.2);

    filter.connect(env);
    env.connect(out);

    for (const f of freqs) {
      // Bowed pair slightly detuned for warm chamber-string ensemble richness
      const detunes = [-5.5, 5.5];
      for (const cents of detunes) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime(cents, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(startTime + dur + 0.25);
      }
    }
  }

  private playHornNote(freq: number, startTime: number, dur = 0.9, level = 0.095, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(220, freq * 1.4), startTime);
    filter.frequency.linearRampToValueAtTime(Math.min(1800, freq * 4.4), startTime + Math.min(0.14, dur * 0.28));
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, freq * 1.8), startTime + dur);
    filter.Q.value = 1.6;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + 0.065);
    env.gain.setValueAtTime(level * 0.85, startTime + Math.max(0.09, dur - 0.16));
    env.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    filter.connect(env);
    env.connect(out);

    // Dual detuned bronze horns
    for (const cents of [-4.5, 4.5]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime(cents, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.06);
    }
    this.playNoiseBurst(freq * 2.2, 1.5, 0.06, level * 0.26, startTime, 'bandpass', out);
  }

  private playBronzeBell(baseFreq: number, startTime: number, dur = 2.6, level = 0.095, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out) return;

    // Authentic bronze church bell partial ratios (hum, prime, minor-third tierce, quint, nominal, superquint)
    const partials: [number, number, number][] = [
      [0.5, 0.55, 1.25],
      [1.0, 1.0, 1.0],
      [1.2, 0.65, 0.82],
      [1.5, 0.42, 0.65],
      [2.0, 0.68, 0.52],
      [2.756, 0.28, 0.3],
    ];

    for (const [ratio, amp, decayScale] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, startTime);
      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.linearRampToValueAtTime(level * amp, startTime + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + dur * decayScale);
      osc.connect(gain);
      gain.connect(out);
      osc.start(startTime);
      osc.stop(startTime + dur * decayScale + 0.05);
    }
  }

  // ==================== PROCEDURAL MEDIEVAL SOUNDTRACK ====================

  private scheduleNextBar() {
    if (!this.musicPlaying || !this.musicEnabled || this.muted || this.bgPaused) return;
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;

    if (this.musicNextBarTime < ctx.currentTime + 0.05) {
      this.musicNextBarTime = ctx.currentTime + 0.08;
    }

    const t0 = this.musicNextBarTime;
    const mood = this.musicMood;
    const pool =
      mood === 'war'
        ? WAR_PROGRESSIONS
        : mood === 'winter'
        ? WINTER_PROGRESSIONS
        : PEACE_PROGRESSIONS;

    const prog = pool[this.musicPhraseIndex % pool.length];
    const barIdx = this.musicBarIndex % prog.length;
    const chord = prog[barIdx];

    const beatSec = mood === 'war' ? 0.56 : mood === 'winter' ? 0.88 : mood === 'menu' ? 0.82 : 0.74;
    const barSec = beatSec * 4;

    // 1. Warm bowed string pad (every bar, breathing quietly like a medieval string consort)
    this.playStringPad(
      [chord.root, chord.fifth, barIdx % 2 === 0 ? chord.third : chord.octave],
      t0,
      barSec + 0.6,
      mood === 'winter' ? 0.042 : mood === 'war' ? 0.052 : 0.048,
      bus
    );

    if (mood === 'war') {
      // Martial war-drum bodhrán cadence
      this.playFrameDrum(t0, 0.14, 96, bus);
      this.playFrameDrum(t0 + beatSec * 1.5, 0.085, 118, bus);
      this.playFrameDrum(t0 + beatSec * 2, 0.11, 92, bus);
      this.playFrameDrum(t0 + beatSec * 3, 0.075, 116, bus);
      this.playFrameDrum(t0 + beatSec * 3.5, 0.095, 108, bus);

      // Driving cello/lute ostinato
      const ostinato = [chord.root * 2, chord.fifth * 2, chord.root * 2, chord.octave * 2];
      ostinato.forEach((f, i) => {
        this.playLuteNote(f, t0 + i * beatSec, beatSec * 1.1, 0.085, bus);
      });

      // Noble medieval horn melody on alternating bars
      if (barIdx === 0 || barIdx === 2) {
        chord.melody.forEach((f, i) => {
          if (f > 0) this.playHornNote(f * 0.5, t0 + i * beatSec, beatSec * 1.45, 0.068, bus);
        });
      }
      if (barIdx === 3) {
        this.playBronzeBell(NOTE.D3, t0, barSec * 0.9, 0.045, bus);
      }
    } else if (mood === 'winter') {
      // Sparse icy wind shimmer across northern walls
      this.playNoiseBurst(920, 1.4, barSec * 0.95, 0.018, t0, 'bandpass', bus);
      // Sparse harp/lute plucks echoing across the great hall
      this.playLuteNote(chord.root * 2, t0, beatSec * 2.4, 0.075, bus);
      this.playLuteNote(chord.fifth * 2, t0 + beatSec * 1.5, beatSec * 2.2, 0.062, bus);
      if (barIdx % 2 === 1) {
        this.playLuteNote(chord.octave * 2, t0 + beatSec * 2.5, beatSec * 2.0, 0.055, bus);
      }
      // Mournful solo flute/horn call
      chord.melody.forEach((f, i) => {
        if (f > 0) {
          this.playFluteNote(f, t0 + i * beatSec + 0.05, beatSec * 2.1, 0.055, bus);
        }
      });
    } else {
      // Courtly Peace / Main Menu: authentic medieval lute arpeggio + wooden flute melody
      const arp = [chord.root * 2, chord.fifth * 2, chord.octave * 2, chord.third * 2, chord.fifth * 2, chord.root * 2];
      const step = barSec / 6;
      arp.forEach((f, i) => {
        // Gentle rubato timing feel
        const jitter = i % 2 === 1 ? 0.012 : 0;
        this.playLuteNote(f, t0 + i * step + jitter, step * 2.2, i === 0 ? 0.09 : 0.068, bus);
      });

      // Soft wooden flute sings the melody on most phrases (rests occasionally to breathe!)
      const includeFlute = (this.musicPhraseIndex + barIdx) % 5 !== 4;
      if (includeFlute) {
        chord.melody.forEach((f, i) => {
          if (f > 0) {
            this.playFluteNote(f, t0 + i * beatSec, beatSec * 1.35, mood === 'menu' ? 0.052 : 0.058, bus);
          }
        });
      }

      // Very gentle distant castle frame-drum on bar starts
      if (mood === 'peace' && barIdx % 2 === 0) {
        this.playFrameDrum(t0, 0.068, 102, bus);
        this.playFrameDrum(t0 + beatSec * 2.5, 0.045, 124, bus);
      }

      // Rare distant abbey bell chime ending a 4-bar phrase
      if (barIdx === 3 && this.musicPhraseIndex % 2 === 1) {
        this.playBronzeBell(chord.octave * 2, t0 + beatSec * 2, 2.8, 0.032, bus);
      }
    }

    this.musicBarIndex += 1;
    if (this.musicBarIndex >= prog.length) {
      this.musicBarIndex = 0;
      this.musicPhraseIndex += 1;
    }

    this.musicNextBarTime = t0 + barSec;
    const waitMs = Math.max(120, Math.round((this.musicNextBarTime - ctx.currentTime - 0.14) * 1000));
    if (typeof window !== 'undefined') {
      this.musicTimer = window.setTimeout(() => {
        this.musicTimer = null;
        this.scheduleNextBar();
      }, waitMs);
    }
  }

  // ==================== UI & TACTICAL SOUND EFFECTS ====================

  private markSfxPlayed() {
    if (typeof performance !== 'undefined') {
      this.lastSfxAt = performance.now();
    }
  }

  private playWoodKnock(startTime: number, startFreq: number, endFreq: number, dur: number, level: number, bus: AudioNode) {
    const ctx = this.ctx;
    if (!ctx) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(1850, startFreq * 4.5), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, endFreq * 2.0), startTime + dur);
    filter.Q.value = 0.85;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(level, startTime + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.015);
  }

  /**
   * Subtle, tactile, non-fatiguing medieval UI button sound.
   * Uses an intimate low-reverb bus, round-robin D-Dorian tones, organic jitter,
   * and automatic suppression when an explicit SFX just fired on the same click.
   */
  public playUiClick(variant: UiClickVariant = 'button', isActiveToggle?: boolean) {
    if (this.muted || this.bgPaused) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    // Skip if an explicit SFX (seal, gold, sword, horn, bell, parchment) already played for this click
    if (perfNow - this.lastSfxAt < 95) return;
    // Gentle anti-spam cooldown so rapid double-taps never stack harshly
    if (perfNow - this.lastUiClickAt < 42) return;

    const ctx = this.ensureContext();
    const out = this.uiGain || this.sfxGain;
    if (!ctx || !out) return;

    this.lastUiClickAt = perfNow;
    const now = ctx.currentTime;
    const jitter = 0.975 + Math.random() * 0.05;
    const volJitter = 0.94 + Math.random() * 0.12;
    const step = this.uiStepIndex % UI_SCALE.length;
    this.uiStepIndex = (this.uiStepIndex + 1) % UI_SCALE.length;

    if (variant === 'close') {
      // Soft settling leather-tome / wooden latch closing (lower descending pitch)
      this.playWoodKnock(now, 182 * jitter, 94 * jitter, 0.058, 0.072 * volJitter, out);
      this.playNoiseBurst(920 * jitter, 1.15, 0.045, 0.055 * volJitter, now, 'bandpass', out);
      return;
    }

    if (variant === 'tab') {
      // Silky vellum page flip + hushed muted lute pluck stepping through D Dorian
      const note = UI_SCALE[step] * 2 * jitter;
      this.playNoiseBurst(1650 * jitter, 1.45, 0.052, 0.058 * volJitter, now, 'bandpass', out);
      this.playWoodKnock(now, 215 * jitter, 125 * jitter, 0.036, 0.042 * volJitter, out);
      this.playLuteNote(note, now + 0.004, 0.18, 0.034 * volJitter, out);
      return;
    }

    if (variant === 'toggle') {
      // Crisp quiet carved ivory/wood latch click (slightly warmer when OFF, lifted when ON)
      const lifted = isActiveToggle === false ? 0.86 : 1.08;
      this.playWoodKnock(now, 275 * lifted * jitter, 140 * lifted * jitter, 0.038, 0.068 * volJitter, out);
      this.playNoiseBurst(1480 * lifted * jitter, 1.8, 0.024, 0.042 * volJitter, now, 'bandpass', out);
      return;
    }

    if (variant === 'confirm') {
      // Dignified oak-table press + quiet warm damped lute fifth
      const root = (step % 2 === 0 ? NOTE.D4 : NOTE.A3) * jitter;
      this.playWoodKnock(now, 198 * jitter, 96 * jitter, 0.06, 0.078 * volJitter, out);
      this.playNoiseBurst(1180 * jitter, 1.3, 0.042, 0.048 * volJitter, now, 'bandpass', out);
      this.playLuteNote(root, now + 0.006, 0.24, 0.042 * volJitter, out);
      this.playLuteNote(root * 1.5, now + 0.028, 0.28, 0.03 * volJitter, out);
      return;
    }

    // Default 'button': warm carved oakwood piece tap + subtle parchment whisper
    const pitchLift = 0.94 + (step % 3) * 0.055;
    this.playWoodKnock(now, 232 * pitchLift * jitter, 118 * pitchLift * jitter, 0.046, 0.072 * volJitter, out);
    this.playNoiseBurst(1380 * pitchLift * jitter, 1.35, 0.036, 0.05 * volJitter, now, 'bandpass', out);
  }

  public playParchmentTap() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    const out = this.uiGain || this.sfxGain;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const step = this.uiStepIndex % UI_SCALE.length;
    this.uiStepIndex = (this.uiStepIndex + 1) % UI_SCALE.length;
    const rand = (0.96 + Math.random() * 0.08) * (0.95 + (step % 3) * 0.04);
    // Warm silky vellum rustle + smooth wooden desk tap (intimate, never fatiguing)
    this.playNoiseBurst(1520 * rand, 1.35, 0.058, 0.095, now, 'bandpass', out);
    this.playWoodKnock(now, 224 * rand, 112 * rand, 0.048, 0.076, out);
  }

  public playSealStamp() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Heavy signet ring stamping hot wax onto parchment over oak
    this.playFrameDrum(now, 0.28, 92);
    this.playNoiseBurst(680, 1.1, 0.09, 0.2, now);
    this.playNoiseBurst(2100, 1.8, 0.045, 0.09, now + 0.025);
  }

  public playGoldChime() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Authentic scattered silver/gold coins clinking inside a leather pouch
    this.playNoiseBurst(950, 0.9, 0.075, 0.08, now);
    const hits = [
      { t: 0, f: 2480 },
      { t: 0.038, f: 3120 },
      { t: 0.082, f: 2790 },
      { t: 0.135, f: 3640 },
    ];
    for (const h of hits) {
      const freq = h.f * (0.96 + Math.random() * 0.08);
      for (const ratio of [1.0, 2.34]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, now + h.t);
        gain.gain.setValueAtTime(0.001, now + h.t);
        gain.gain.linearRampToValueAtTime(ratio === 1 ? 0.055 : 0.025, now + h.t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.001, now + h.t + (ratio === 1 ? 0.24 : 0.11));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + h.t);
        osc.stop(now + h.t + 0.26);
      }
    }
  }

  public playHornFanfare() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(1.5, 0.36);
    this.playFrameDrum(now, 0.28, 94);
    this.playFrameDrum(now + 0.2, 0.16, 108);
    this.playHornNote(NOTE.D3, now + 0.02, 0.55, 0.1);
    this.playHornNote(NOTE.A3, now + 0.18, 0.55, 0.1);
    this.playHornNote(NOTE.D4, now + 0.36, 0.95, 0.11);
  }

  public playSwordClash() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Wood shield thud + bright steel-on-steel parry ring + metallic shimmer
    this.playFrameDrum(now, 0.18, 128);
    this.playNoiseBurst(3800, 3.0, 0.18, 0.28, now, 'bandpass');
    this.playNoiseBurst(5600, 1.2, 0.06, 0.22, now, 'highpass');
    const partials = [1180, 1795, 2510, 3340];
    for (const freq of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = freq * (0.95 + Math.random() * 0.1);
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.24);
      gain.gain.setValueAtTime(0.036, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  }

  public playMarchStep() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Rhythmic war-drum & marching host footsteps on packed earth
    this.playFrameDrum(now, 0.22, 98);
    this.playNoiseBurst(460, 0.9, 0.095, 0.14, now + 0.02);
    this.playFrameDrum(now + 0.22, 0.16, 108);
    this.playNoiseBurst(540, 0.9, 0.09, 0.12, now + 0.24);
  }

  public playBellChime() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(2.0, 0.42);
    this.playBronzeBell(NOTE.D4, now, 2.8, 0.095);
    this.playBronzeBell(NOTE.A4, now + 0.28, 2.5, 0.068);
  }

  public stopIntroSounds() {
    for (const t of this.introTimers) window.clearTimeout(t);
    this.introTimers = [];
  }

  private scheduleIntroTimer(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      this.introTimers = this.introTimers.filter((t) => t !== id);
      if (!this.muted && !this.bgPaused) fn();
    }, ms);
    this.introTimers.push(id);
  }

  // Synchronized dramatic SFX cues for the animated war & map-expansion intro
  public playIntroChapterCue(chapterIdx: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    if (chapterIdx === 0) {
      this.playFrameDrum(now, 0.34, 82);
      this.playFrameDrum(now + 0.24, 0.22, 96);
      this.playHornNote(NOTE.D3, now + 0.08, 1.35, 0.11);
      this.playStringPad([NOTE.D2, NOTE.A2], now, 2.0, 0.06);
      return;
    }

    if (chapterIdx >= 4) {
      this.playFrameDrum(now, 0.36, 78);
      this.playHornNote(NOTE.D3, now, 1.6, 0.11);
      this.playHornNote(NOTE.A3, now + 0.14, 1.45, 0.1);
      this.playHornNote(NOTE.D4, now + 0.3, 1.5, 0.11);
      this.scheduleIntroTimer(() => this.playBronzeBell(NOTE.D4, ctx.currentTime, 3.2, 0.11), 220);
      return;
    }

    this.playNoiseBurst(1100, 1.0, 0.26, 0.12, now);
    this.playFrameDrum(now, 0.28, 92);
    this.playFrameDrum(now + 0.22, 0.2, 108);
    const rootFreq = chapterIdx === 1 ? NOTE.E3 : chapterIdx === 2 ? NOTE.G3 : NOTE.A3;
    this.playHornNote(rootFreq, now + 0.05, 0.85, 0.09);
    this.playHornNote(rootFreq * 1.5, now + 0.2, 0.9, 0.085);
  }

  public playIntroExpansionPulse() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playNoiseBurst(620, 0.85, 0.36, 0.1, now);
    this.playFrameDrum(now + 0.04, 0.15, 96);
  }

  public playIntroBattleClash(intensity = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const scale = Math.max(0.55, Math.min(1.25, intensity));
    this.playFrameDrum(now, 0.22 * scale, 102);
    this.playNoiseBurst(3400, 2.8, 0.2, 0.22 * scale, now);
    this.playNoiseBurst(5200, 1.3, 0.06, 0.16 * scale, now, 'highpass');
    [1040, 1610, 2290].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + 0.22);
      gain.gain.setValueAtTime(0.032 * scale, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.27);
    });
    this.scheduleIntroTimer(() => {
      this.playNoiseBurst(2800, 2.4, 0.12, 0.12 * scale);
    }, 125);
  }

  // ==================== DEDICATED MEDIEVAL EVENT STINGERS ====================

  public playEventStinger(illustration: IllustrationKey) {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(2.2, 0.28);

    if (illustration === 'battle' || illustration === 'tourney') {
      this.playHornFanfare();
      this.scheduleStingerTimer(() => this.playSwordClash(), 190);
      return;
    }

    if (illustration === 'birth' || illustration === 'coronation') {
      this.playBellChime();
      this.playLuteNote(NOTE.D4, now + 0.08, 1.8, 0.11);
      this.playLuteNote(NOTE.Fs4, now + 0.18, 1.7, 0.11);
      this.playLuteNote(NOTE.A4, now + 0.28, 2.0, 0.12);
      if (illustration === 'coronation') {
        this.scheduleStingerTimer(() => this.playHornFanfare(), 280);
      }
      return;
    }

    if (illustration === 'plague') {
      // Deep solemn funeral abbey bell + sorrowful minor string sigh
      this.playBronzeBell(NOTE.C3, now, 3.4, 0.115);
      this.playStringPad([NOTE.C3, NOTE.Eb3, NOTE.G3], now + 0.15, 2.4, 0.075);
      this.playNoiseBurst(480, 0.9, 0.95, 0.11, now);
      return;
    }

    if (illustration === 'crusade') {
      // Grand brass crusade call + solemn bronze cathedral bell
      this.playFrameDrum(now, 0.3, 84);
      this.playHornNote(NOTE.A2, now, 0.85, 0.1);
      this.playHornNote(NOTE.E3, now + 0.15, 0.95, 0.105);
      this.playHornNote(NOTE.A3, now + 0.32, 1.25, 0.115);
      this.scheduleStingerTimer(() => this.playBronzeBell(NOTE.A3, ctx.currentTime, 3.0, 0.1), 320);
      return;
    }

    if (illustration === 'trade') {
      this.playGoldChime();
      this.scheduleStingerTimer(() => this.playLuteNote(NOTE.D4, ctx.currentTime, 1.1, 0.1), 130);
      this.scheduleStingerTimer(() => this.playLuteNote(NOTE.A4, ctx.currentTime, 1.4, 0.1), 230);
      return;
    }

    if (illustration === 'omen') {
      // Ethereal vaulted cathedral harmonic chord
      this.playStringPad([NOTE.E3, NOTE.B3, NOTE.E4], now, 2.6, 0.07);
      this.playBronzeBell(NOTE.B4, now + 0.1, 3.0, 0.065);
      this.playFluteNote(NOTE.E5, now + 0.28, 1.8, 0.055);
      return;
    }

    if (illustration === 'intrigue') {
      // Dark whispered tritone string tension + dagger glint
      this.playNoiseBurst(1350, 2.0, 0.45, 0.11, now);
      this.playStringPad([NOTE.D3, NOTE.Eb3, NOTE.Gs3], now, 2.0, 0.072);
      this.playLuteNote(NOTE.D3, now + 0.12, 1.5, 0.095);
      this.playLuteNote(NOTE.Gs3, now + 0.32, 1.6, 0.085);
      return;
    }

    if (illustration === 'feast') {
      // Warm jovial tavern lute & recorder flourish
      const notes = [NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.D5];
      notes.forEach((f, i) => this.playLuteNote(f, now + i * 0.09, 1.1, 0.12));
      this.playFluteNote(NOTE.A4, now + 0.14, 0.65, 0.075);
      this.playFluteNote(NOTE.D5, now + 0.36, 0.9, 0.08);
      return;
    }

    if (illustration === 'hunt') {
      // Resonant forest hunting horn call
      this.playHornNote(NOTE.D4, now, 0.45, 0.095);
      this.playHornNote(NOTE.A4, now + 0.18, 0.72, 0.1);
      this.playHornNote(NOTE.D4, now + 0.44, 0.85, 0.09);
      return;
    }

    if (illustration === 'dragon_fire') {
      // Deep ancient brass roar & billowing flame noise
      this.playFrameDrum(now, 0.34, 72);
      this.playNoiseBurst(760, 0.65, 1.15, 0.24, now + 0.04, 'lowpass');
      this.playHornNote(NOTE.A1 * 2, now, 1.4, 0.11);
      this.playStringPad([NOTE.D2, NOTE.Eb3 * 0.5, NOTE.A2], now + 0.06, 2.2, 0.085);
      return;
    }

    if (illustration === 'winter_wall') {
      // Howling frost wind & stark lonely horn beyond the Wall
      this.playNoiseBurst(1350, 1.6, 1.6, 0.13, now);
      this.playHornNote(NOTE.D3, now + 0.12, 1.75, 0.085);
      this.playFluteNote(NOTE.A4, now + 0.35, 1.5, 0.055);
      return;
    }

    if (illustration === 'dungeon_trial') {
      // Heavy iron cell door thud + tolling prison bell
      this.playFrameDrum(now, 0.32, 76);
      this.playBronzeBell(NOTE.D3, now + 0.06, 2.8, 0.1);
      this.playStringPad([NOTE.D3, NOTE.F3], now + 0.18, 1.9, 0.065);
      return;
    }

    if (illustration === 'storm_fleet') {
      // Rolling sea thunder & crashing surf
      this.playNoiseBurst(340, 0.6, 1.35, 0.24, now, 'lowpass');
      this.playFrameDrum(now + 0.06, 0.3, 68);
      this.playNoiseBurst(1900, 1.1, 0.85, 0.14, now + 0.18);
      return;
    }

    if (illustration === 'war_council') {
      // Low martial drum cadence & stern brass fifth
      this.playFrameDrum(now, 0.26, 92);
      this.playFrameDrum(now + 0.22, 0.2, 102);
      this.playHornNote(NOTE.D3, now + 0.08, 0.8, 0.085);
      this.playHornNote(NOTE.A3, now + 0.22, 0.95, 0.09);
      return;
    }

    // Default royal court / Iron Throne chord (lute arpeggio + warm strings)
    const root = illustration === 'iron_throne' ? NOTE.D3 : NOTE.G3;
    this.playStringPad([root, root * 1.5], now, 1.9, 0.06);
    this.playLuteNote(root * 2, now, 1.2, 0.1);
    this.playLuteNote(root * 3, now + 0.12, 1.4, 0.1);
    this.playLuteNote(root * 4, now + 0.26, 1.6, 0.11);
  }
}

export const gameAudio = new MedievalAudioEngine();
