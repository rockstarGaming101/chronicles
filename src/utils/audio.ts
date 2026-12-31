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

const MASTER_LEVEL = 0.62;
const MUSIC_LEVEL = 0.34;
const SFX_LEVEL = 0.46;
const UI_LEVEL = 0.34;

class MedievalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private uiGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicDuckGain: GainNode | null = null;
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

  /**
   * Builds a lightweight, silky stereo stone-hall reverb using prime-spaced delay lines
   * with low-pass damping and gentle cross-feedback. Avoids ConvolverNode CPU underruns
   * and raw impulse spikes that crackle on mobile WebViews.
   */
  private buildStereoHallReverb(ctx: AudioContext, destination: AudioNode): GainNode {
    const input = ctx.createGain();
    input.gain.value = 0.3;

    // Roll off sub-bass mud and high-frequency hiss before entering the hall
    const preHp = ctx.createBiquadFilter();
    preHp.type = 'highpass';
    preHp.frequency.value = 150;
    preHp.Q.value = 0.5;

    const preLp = ctx.createBiquadFilter();
    preLp.type = 'lowpass';
    preLp.frequency.value = 2150;
    preLp.Q.value = 0.5;

    input.connect(preHp);
    preHp.connect(preLp);

    const delayL = ctx.createDelay(0.5);
    const delayR = ctx.createDelay(0.5);
    delayL.delayTime.value = 0.089;
    delayR.delayTime.value = 0.131;

    const dampL = ctx.createBiquadFilter();
    dampL.type = 'lowpass';
    dampL.frequency.value = 1800;
    dampL.Q.value = 0.45;

    const dampR = ctx.createBiquadFilter();
    dampR.type = 'lowpass';
    dampR.frequency.value = 1650;
    dampR.Q.value = 0.45;

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.value = 0.38;
    fbR.gain.value = 0.38;

    const crossLtoR = ctx.createGain();
    const crossRtoL = ctx.createGain();
    crossLtoR.gain.value = 0.15;
    crossRtoL.gain.value = 0.15;

    const wetOut = ctx.createGain();
    wetOut.gain.value = 0.42;

    preLp.connect(delayL);
    preLp.connect(delayR);

    delayL.connect(dampL);
    delayR.connect(dampR);

    dampL.connect(fbL);
    dampR.connect(fbR);
    fbL.connect(delayL);
    fbR.connect(delayR);

    dampL.connect(crossLtoR);
    crossLtoR.connect(delayR);
    dampR.connect(crossRtoL);
    crossRtoL.connect(delayL);

    if (typeof ctx.createStereoPanner === 'function') {
      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.value = -0.55;
      panR.pan.value = 0.55;
      dampL.connect(panL);
      dampR.connect(panR);
      panL.connect(wetOut);
      panR.connect(wetOut);
    } else {
      dampL.connect(wetOut);
      dampR.connect(wetOut);
    }

    wetOut.connect(destination);
    return input;
  }

  /**
   * Builds a smooth, warm brown-pink noise buffer (3.0s) free of harsh digital crackle
   * or loop-boundary pops.
   */
  private buildWarmNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 3.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let brown = 0;
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.022 * white) / 1.022;
      lp = lp * 0.72 + brown * 0.28;
      // Gentle cosine fade at edges so looping never clicks
      const edge = Math.min(i / 2048, (len - 1 - i) / 2048, 1);
      data[i] = lp * 3.0 * edge;
    }
    return buf;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.bgPaused || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master chain: warm silk low-pass -> transparent soft limiter -> master gain -> output
      const warmShelf = this.ctx.createBiquadFilter();
      warmShelf.type = 'lowpass';
      warmShelf.frequency.value = 4800;
      warmShelf.Q.value = 0.42;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 24;
      compressor.ratio.value = 2.2;
      compressor.attack.value = 0.025;
      compressor.release.value = 0.28;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = MASTER_LEVEL;

      warmShelf.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Lightweight stereo hall reverb bus (no ConvolverNode CPU spikes)
      this.reverbSendGain = this.buildStereoHallReverb(this.ctx, warmShelf);

      // SFX bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = SFX_LEVEL;
      this.sfxGain.connect(warmShelf);
      const sfxVerb = this.ctx.createGain();
      sfxVerb.gain.value = 0.34;
      this.sfxGain.connect(sfxVerb);
      sfxVerb.connect(this.reverbSendGain);

      // Intimate UI bus (dry carved oak/harp touch with a whisper of room air)
      this.uiGain = this.ctx.createGain();
      this.uiGain.gain.value = UI_LEVEL;
      this.uiGain.connect(warmShelf);
      const uiVerb = this.ctx.createGain();
      uiVerb.gain.value = 0.08;
      this.uiGain.connect(uiVerb);
      uiVerb.connect(this.reverbSendGain);

      // Music bus (separate volume + smooth ducking during dramatic event stingers)
      this.musicDuckGain = this.ctx.createGain();
      this.musicDuckGain.gain.value = 1.0;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = MUSIC_LEVEL;
      this.musicGain.connect(this.musicDuckGain);
      this.musicDuckGain.connect(warmShelf);
      const musicVerb = this.ctx.createGain();
      musicVerb.gain.value = 0.45;
      this.musicDuckGain.connect(musicVerb);
      musicVerb.connect(this.reverbSendGain);

      this.noiseBuffer = this.buildWarmNoiseBuffer(this.ctx);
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
    if (this.musicPlaying && this.musicEnabled && !this.muted && !this.bgPaused) {
      return;
    }
    this.idleSuspendTimer = window.setTimeout(() => {
      this.idleSuspendTimer = null;
      if (this.musicPlaying && this.musicEnabled && !this.muted && !this.bgPaused) return;
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }, 4500);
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

  private duckMusic(durationSec = 1.6, duckLevel = 0.36) {
    if (!this.ctx || !this.musicDuckGain) return;
    const now = this.ctx.currentTime;
    const g = this.musicDuckGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.05, g.value), now);
    g.linearRampToValueAtTime(duckLevel, now + 0.12);
    g.setValueAtTime(duckLevel, now + durationSec * 0.55);
    g.linearRampToValueAtTime(1.0, now + durationSec + 0.55);
  }

  /**
   * Disconnects finished audio nodes cleanly so long WebView sessions never leak voices.
   */
  private cleanupOnEnd(src: AudioScheduledSourceNode, nodes: AudioNode[]) {
    src.onended = () => {
      for (const n of nodes) {
        try {
          n.disconnect();
        } catch {
          // Ignore already disconnected nodes
        }
      }
    };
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
    const now = ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setValueAtTime(0.0001, now);
    this.musicGain.gain.linearRampToValueAtTime(MUSIC_LEVEL, now + 1.4);

    this.musicNextBarTime = now + 0.14;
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
      this.musicGain.gain.setTargetAtTime(0.0001, now, 0.14);
    }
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
        this.musicNextBarTime = this.ctx.currentTime + 0.2;
        this.scheduleNextBar();
      } else {
        this.scheduleIdleSuspend();
      }
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_LEVEL, this.ctx.currentTime, 0.05);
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
          this.musicNextBarTime = this.ctx.currentTime + 0.18;
          this.scheduleNextBar();
        } else {
          this.startMusic();
        }
      }
    }
  }

  // ==================== WARM CLICK-FREE MEDIEVAL INSTRUMENTS ====================

  private playFrameDrum(startTime: number, level = 0.22, pitch = 108, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out) return;

    // Warm resonant bodhrán / goatskin shell (click-free ramp from 0.0001)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * 1.15, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, pitch * 0.45), startTime + 0.2);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(level, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.34);

    osc.connect(gain);
    gain.connect(out);
    this.cleanupOnEnd(osc, [osc, gain]);
    osc.start(startTime);
    osc.stop(startTime + 0.38);

    // Soft padded mallet thump (strictly low-passed & ramped from 0.0001 — zero pop)
    const mallet = ctx.createOscillator();
    const mg = ctx.createGain();
    mallet.type = 'triangle';
    mallet.frequency.setValueAtTime(pitch * 2.1, startTime);
    mallet.frequency.exponentialRampToValueAtTime(Math.max(60, pitch * 0.9), startTime + 0.045);

    mg.gain.setValueAtTime(0.0001, startTime);
    mg.gain.linearRampToValueAtTime(level * 0.28, startTime + 0.008);
    mg.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.065);

    mallet.connect(mg);
    mg.connect(out);
    this.cleanupOnEnd(mallet, [mallet, mg]);
    mallet.start(startTime);
    mallet.stop(startTime + 0.085);
  }

  private playNoiseBurst(
    filterFreq: number,
    q: number,
    dur: number,
    level: number,
    startTime?: number,
    filterType: BiquadFilterType = 'lowpass',
    bus?: AudioNode
  ) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || !this.noiseBuffer) return;
    const now = startTime ?? ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.min(3400, filterFreq), now);
    filter.Q.setValueAtTime(Math.min(2.2, q), now);

    const safeAttack = Math.max(0.012, Math.min(0.08, dur * 0.22));
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + safeAttack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    this.cleanupOnEnd(src, [src, filter, gain]);
    src.start(now, Math.random() * 1.4);
    src.stop(now + dur + 0.04);
  }

  private playLuteNote(freq: number, startTime: number, dur = 1.4, level = 0.14, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2600, freq * 4.4), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.35), startTime + dur * 0.65);
    filter.Q.value = 0.7;

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, startTime);
    bodyGain.gain.linearRampToValueAtTime(level, startTime + 0.012);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    // Warm gut-string medieval lute / harp (triangle + pure sine overtone, NO harsh sawtooth or noise burst)
    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, startTime);
    const o2g = ctx.createGain();
    o2g.gain.setValueAtTime(0.24, startTime);
    o2g.gain.exponentialRampToValueAtTime(0.02, startTime + dur * 0.45);

    const o3 = ctx.createOscillator();
    o3.type = 'sine';
    o3.frequency.setValueAtTime(freq * 1.002, startTime);
    const o3g = ctx.createGain();
    o3g.gain.value = 0.35;

    o1.connect(filter);
    o2.connect(o2g);
    o2g.connect(filter);
    o3.connect(o3g);
    o3g.connect(filter);
    filter.connect(bodyGain);
    bodyGain.connect(out);

    this.cleanupOnEnd(o1, [o1, o2, o2g, o3, o3g, filter, bodyGain]);
    o1.start(startTime);
    o2.start(startTime);
    o3.start(startTime);
    const stopAt = startTime + dur + 0.05;
    o1.stop(stopAt);
    o2.stop(stopAt);
    o3.stop(stopAt);
  }

  private playFluteNote(freq: number, startTime: number, dur = 1.2, level = 0.1, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + Math.min(0.11, dur * 0.25));
    env.gain.setValueAtTime(level * 0.88, startTime + Math.max(0.14, dur - 0.18));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    // Pure woody recorder tone (no noisy breath hiss)
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(freq, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, startTime);
    const o2g = ctx.createGain();
    o2g.gain.value = 0.065;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 4.6;
    lfoGain.gain.setValueAtTime(0, startTime);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.0065, startTime + Math.min(0.32, dur * 0.45));
    lfo.connect(lfoGain);
    lfoGain.connect(o1.frequency);

    o1.connect(env);
    o2.connect(o2g);
    o2g.connect(env);
    env.connect(out);

    this.cleanupOnEnd(o1, [o1, o2, o2g, lfo, lfoGain, env]);
    o1.start(startTime);
    o2.start(startTime);
    lfo.start(startTime);
    const stopAt = startTime + dur + 0.05;
    o1.stop(stopAt);
    o2.stop(stopAt);
    lfo.stop(stopAt);
  }

  private playStringPad(freqs: number[], startTime: number, dur = 3.6, level = 0.065, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freqs.length === 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, startTime);
    filter.frequency.linearRampToValueAtTime(640, startTime + dur * 0.42);
    filter.frequency.linearRampToValueAtTime(290, startTime + dur);
    filter.Q.value = 0.5;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + Math.min(0.75, dur * 0.28));
    env.gain.setValueAtTime(level * 0.88, startTime + dur * 0.66);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur + 0.22);

    filter.connect(env);
    env.connect(out);

    const created: AudioNode[] = [filter, env];
    let firstOsc: OscillatorNode | null = null;

    // Velvet chamber-string consort using warm detuned triangles & sines (zero sawtooth buzz)
    const stopAt = startTime + dur + 0.28;
    for (const f of freqs) {
      for (const cents of [-3.5, 3.5]) {
        const osc = ctx.createOscillator();
        osc.type = cents < 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, startTime);
        osc.detune.setValueAtTime(cents, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(stopAt);
        created.push(osc);
        if (!firstOsc) firstOsc = osc;
      }
    }

    if (firstOsc) {
      this.cleanupOnEnd(firstOsc, created);
    }
  }

  private playHornNote(freq: number, startTime: number, dur = 0.9, level = 0.095, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(200, freq * 1.25), startTime);
    filter.frequency.linearRampToValueAtTime(Math.min(1350, freq * 3.1), startTime + Math.min(0.16, dur * 0.28));
    filter.frequency.exponentialRampToValueAtTime(Math.max(220, freq * 1.5), startTime + dur);
    filter.Q.value = 1.05;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(level, startTime + Math.min(0.085, dur * 0.22));
    env.gain.setValueAtTime(level * 0.85, startTime + Math.max(0.12, dur - 0.18));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    filter.connect(env);
    env.connect(out);

    // Warm medieval bronze horn: dual detuned triangles + smooth fundamental sine
    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(freq, startTime);
    o1.detune.setValueAtTime(-3.5, startTime);

    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq, startTime);
    o2.detune.setValueAtTime(3.5, startTime);

    const o3 = ctx.createOscillator();
    o3.type = 'sine';
    o3.frequency.setValueAtTime(freq * 0.5, startTime);
    const o3g = ctx.createGain();
    o3g.gain.value = 0.26;

    o1.connect(filter);
    o2.connect(filter);
    o3.connect(o3g);
    o3g.connect(filter);

    this.cleanupOnEnd(o1, [o1, o2, o3, o3g, filter, env]);
    o1.start(startTime);
    o2.start(startTime);
    o3.start(startTime);
    const stopAt = startTime + dur + 0.06;
    o1.stop(stopAt);
    o2.stop(stopAt);
    o3.stop(stopAt);
  }

  private playBronzeBell(baseFreq: number, startTime: number, dur = 2.6, level = 0.095, bus?: AudioNode) {
    const ctx = this.ctx;
    const out = bus || this.sfxGain;
    if (!ctx || !out) return;

    // Authentic bronze church bell partial ratios (pure sine partials — silky & crystal clear)
    const partials: [number, number, number][] = [
      [0.5, 0.52, 1.25],
      [1.0, 1.0, 1.0],
      [1.2, 0.55, 0.8],
      [1.5, 0.36, 0.62],
      [2.0, 0.56, 0.5],
      [2.756, 0.2, 0.28],
    ];

    for (const [ratio, amp, decayScale] of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(level * amp, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * decayScale);
      osc.connect(gain);
      gain.connect(out);
      this.cleanupOnEnd(osc, [osc, gain]);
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

    if (this.musicNextBarTime < ctx.currentTime + 0.06) {
      this.musicNextBarTime = ctx.currentTime + 0.1;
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

    const beatSec = mood === 'war' ? 0.58 : mood === 'winter' ? 0.9 : mood === 'menu' ? 0.84 : 0.76;
    const barSec = beatSec * 4;

    // 1. Warm velvet chamber-string pad
    this.playStringPad(
      [chord.root, chord.fifth, barIdx % 2 === 0 ? chord.third : chord.octave],
      t0,
      barSec + 0.65,
      mood === 'winter' ? 0.055 : mood === 'war' ? 0.068 : 0.062,
      bus
    );

    if (mood === 'war') {
      // Martial war-drum bodhrán cadence
      this.playFrameDrum(t0, 0.15, 96, bus);
      this.playFrameDrum(t0 + beatSec * 1.5, 0.09, 116, bus);
      this.playFrameDrum(t0 + beatSec * 2, 0.12, 92, bus);
      this.playFrameDrum(t0 + beatSec * 3, 0.08, 114, bus);
      this.playFrameDrum(t0 + beatSec * 3.5, 0.1, 106, bus);

      // Driving lute ostinato
      const ostinato = [chord.root * 2, chord.fifth * 2, chord.root * 2, chord.octave * 2];
      ostinato.forEach((f, i) => {
        this.playLuteNote(f, t0 + i * beatSec, beatSec * 1.15, 0.095, bus);
      });

      // Noble medieval horn melody on alternating bars
      if (barIdx === 0 || barIdx === 2) {
        chord.melody.forEach((f, i) => {
          if (f > 0) this.playHornNote(f * 0.5, t0 + i * beatSec, beatSec * 1.45, 0.082, bus);
        });
      }
      if (barIdx === 3) {
        this.playBronzeBell(NOTE.D3, t0, barSec * 0.88, 0.048, bus);
      }
    } else if (mood === 'winter') {
      // Gentle sparse harp/lute plucks echoing across a quiet snowy hall (no harsh continuous hiss)
      this.playLuteNote(chord.root * 2, t0, beatSec * 2.4, 0.09, bus);
      this.playLuteNote(chord.fifth * 2, t0 + beatSec * 1.5, beatSec * 2.2, 0.075, bus);
      if (barIdx % 2 === 1) {
        this.playLuteNote(chord.octave * 2, t0 + beatSec * 2.5, beatSec * 2.0, 0.068, bus);
      }
      // Subtle low northern wind sigh only once every 2 bars
      if (barIdx % 2 === 0) {
        this.playNoiseBurst(520, 0.85, barSec * 0.85, 0.016, t0, 'lowpass', bus);
      }
      chord.melody.forEach((f, i) => {
        if (f > 0) {
          this.playFluteNote(f, t0 + i * beatSec + 0.05, beatSec * 2.05, 0.065, bus);
        }
      });
    } else {
      // Courtly Peace / Main Menu: authentic medieval lute arpeggio + wooden flute melody
      const arp = [chord.root * 2, chord.fifth * 2, chord.octave * 2, chord.third * 2, chord.fifth * 2, chord.root * 2];
      const step = barSec / 6;
      arp.forEach((f, i) => {
        const jitter = i % 2 === 1 ? 0.012 : 0;
        this.playLuteNote(f, t0 + i * step + jitter, step * 2.25, i === 0 ? 0.1 : 0.078, bus);
      });

      const includeFlute = (this.musicPhraseIndex + barIdx) % 5 !== 4;
      if (includeFlute) {
        chord.melody.forEach((f, i) => {
          if (f > 0) {
            this.playFluteNote(f, t0 + i * beatSec, beatSec * 1.38, mood === 'menu' ? 0.06 : 0.066, bus);
          }
        });
      }

      if (mood === 'peace' && barIdx % 2 === 0) {
        this.playFrameDrum(t0, 0.075, 102, bus);
        this.playFrameDrum(t0 + beatSec * 2.5, 0.048, 122, bus);
      }

      if (barIdx === 3 && this.musicPhraseIndex % 2 === 1) {
        this.playBronzeBell(chord.octave * 2, t0 + beatSec * 2, 2.8, 0.036, bus);
      }
    }

    this.musicBarIndex += 1;
    if (this.musicBarIndex >= prog.length) {
      this.musicBarIndex = 0;
      this.musicPhraseIndex += 1;
    }

    this.musicNextBarTime = t0 + barSec;
    const waitMs = Math.max(140, Math.round((this.musicNextBarTime - ctx.currentTime - 0.16) * 1000));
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
    filter.frequency.setValueAtTime(Math.min(1400, startFreq * 3.8), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(200, endFreq * 1.8), startTime + dur);
    filter.Q.value = 0.6;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(55, endFreq), startTime + dur);

    const oscBody = ctx.createOscillator();
    oscBody.type = 'triangle';
    oscBody.frequency.setValueAtTime(startFreq * 0.5, startTime);
    oscBody.frequency.exponentialRampToValueAtTime(Math.max(45, endFreq * 0.5), startTime + dur);
    const bodyG = ctx.createGain();
    bodyG.gain.value = 0.35;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(level, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(filter);
    oscBody.connect(bodyG);
    bodyG.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    this.cleanupOnEnd(osc, [osc, oscBody, bodyG, filter, gain]);
    osc.start(startTime);
    oscBody.start(startTime);
    osc.stop(startTime + dur + 0.025);
    oscBody.stop(startTime + dur + 0.025);
  }

  /**
   * Subtle, tactile, crystal-clean medieval UI button sound.
   * Uses pure carved-wood sine/triangle tones + D-Dorian harp harmonics (zero scratchy noise bursts!).
   */
  public playUiClick(variant: UiClickVariant = 'button', isActiveToggle?: boolean) {
    if (this.muted || this.bgPaused) return;
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastSfxAt < 95) return;
    if (perfNow - this.lastUiClickAt < 45) return;

    const ctx = this.ensureContext();
    const out = this.uiGain || this.sfxGain;
    if (!ctx || !out) return;

    this.lastUiClickAt = perfNow;
    const now = ctx.currentTime;
    const jitter = 0.98 + Math.random() * 0.04;
    const volJitter = 0.94 + Math.random() * 0.1;
    const step = this.uiStepIndex % UI_SCALE.length;
    this.uiStepIndex = (this.uiStepIndex + 1) % UI_SCALE.length;

    if (variant === 'close') {
      // Soft settling carved-wood latch closing
      this.playWoodKnock(now, 190 * jitter, 98 * jitter, 0.068, 0.095 * volJitter, out);
      return;
    }

    if (variant === 'tab') {
      // Smooth wooden tap + quiet D-Dorian lute harmonic
      const note = UI_SCALE[step] * 2 * jitter;
      this.playWoodKnock(now, 224 * jitter, 130 * jitter, 0.048, 0.062 * volJitter, out);
      this.playLuteNote(note, now + 0.005, 0.2, 0.046 * volJitter, out);
      return;
    }

    if (variant === 'toggle') {
      // Warm carved ivory/oak switch
      const lifted = isActiveToggle === false ? 0.86 : 1.1;
      this.playWoodKnock(now, 268 * lifted * jitter, 146 * lifted * jitter, 0.048, 0.088 * volJitter, out);
      return;
    }

    if (variant === 'confirm') {
      // Dignified oak-table press + quiet warm lute fifth
      const root = (step % 2 === 0 ? NOTE.D4 : NOTE.A3) * jitter;
      this.playWoodKnock(now, 205 * jitter, 102 * jitter, 0.068, 0.095 * volJitter, out);
      this.playLuteNote(root, now + 0.008, 0.26, 0.056 * volJitter, out);
      this.playLuteNote(root * 1.5, now + 0.032, 0.3, 0.04 * volJitter, out);
      return;
    }

    // Default 'button': warm carved oakwood piece tap
    const pitchLift = 0.94 + (step % 3) * 0.055;
    this.playWoodKnock(now, 236 * pitchLift * jitter, 122 * pitchLift * jitter, 0.055, 0.092 * volJitter, out);
  }

  public playParchmentTap() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    const out = this.uiGain || this.sfxGain;
    if (!ctx || !out) return;
    const now = ctx.currentTime;
    const step = this.uiStepIndex % UI_SCALE.length;
    this.uiStepIndex = (this.uiStepIndex + 1) % UI_SCALE.length;
    const rand = (0.97 + Math.random() * 0.06) * (0.95 + (step % 3) * 0.04);
    // Clean, gentle wooden folio tap + subtle soft harp grace tone (no static hiss)
    this.playWoodKnock(now, 224 * rand, 118 * rand, 0.058, 0.098, out);
    this.playLuteNote(UI_SCALE[step] * 2 * rand, now + 0.008, 0.16, 0.032, out);
  }

  public playSealStamp() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Heavy signet ring stamping warm wax onto parchment over oak
    this.playFrameDrum(now, 0.32, 92);
    this.playWoodKnock(now + 0.015, 165, 76, 0.09, 0.14, this.sfxGain);
    this.playBronzeBell(NOTE.D4, now + 0.02, 0.85, 0.028);
  }

  public playGoldChime() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Pure crystalline gold/silver coin chimes
    const hits = [
      { t: 0, f: 1760 },
      { t: 0.042, f: 2217 },
      { t: 0.088, f: 1975 },
      { t: 0.14, f: 2637 },
    ];
    for (const h of hits) {
      const freq = h.f * (0.97 + Math.random() * 0.06);
      for (const ratio of [1.0, 2.0]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, now + h.t);
        gain.gain.setValueAtTime(0.0001, now + h.t);
        gain.gain.linearRampToValueAtTime(ratio === 1 ? 0.065 : 0.022, now + h.t + 0.009);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + h.t + (ratio === 1 ? 0.28 : 0.14));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        this.cleanupOnEnd(osc, [osc, gain]);
        osc.start(now + h.t);
        osc.stop(now + h.t + 0.32);
      }
    }
  }

  public playHornFanfare() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(1.5, 0.38);
    this.playFrameDrum(now, 0.28, 94);
    this.playFrameDrum(now + 0.2, 0.17, 108);
    this.playHornNote(NOTE.D3, now + 0.02, 0.58, 0.12);
    this.playHornNote(NOTE.A3, now + 0.18, 0.58, 0.12);
    this.playHornNote(NOTE.D4, now + 0.36, 0.98, 0.13);
  }

  public playSwordClash() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    // Wood shield thud + smooth ringing steel harmonics (click-free attack from 0.0001)
    this.playFrameDrum(now, 0.22, 122);
    this.playNoiseBurst(2600, 1.8, 0.15, 0.12, now, 'bandpass');
    const partials = [1120, 1680, 2320];
    for (const freq of partials) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const f = freq * (0.96 + Math.random() * 0.08);
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.24);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.cleanupOnEnd(osc, [osc, gain]);
      osc.start(now);
      osc.stop(now + 0.32);
    }
  }

  public playMarchStep() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playFrameDrum(now, 0.24, 98);
    this.playNoiseBurst(420, 0.85, 0.09, 0.09, now + 0.02, 'lowpass');
    this.playFrameDrum(now + 0.22, 0.18, 108);
    this.playNoiseBurst(480, 0.85, 0.09, 0.08, now + 0.24, 'lowpass');
  }

  public playBellChime() {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(2.0, 0.42);
    this.playBronzeBell(NOTE.D4, now, 2.8, 0.105);
    this.playBronzeBell(NOTE.A4, now + 0.28, 2.5, 0.075);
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
      this.playHornNote(NOTE.D3, now + 0.08, 1.35, 0.12);
      this.playStringPad([NOTE.D2, NOTE.A2], now, 2.0, 0.07);
      return;
    }

    if (chapterIdx >= 4) {
      this.playFrameDrum(now, 0.34, 78);
      this.playHornNote(NOTE.D3, now, 1.6, 0.12);
      this.playHornNote(NOTE.A3, now + 0.14, 1.45, 0.11);
      this.playHornNote(NOTE.D4, now + 0.3, 1.5, 0.12);
      this.scheduleIntroTimer(() => this.playBronzeBell(NOTE.D4, ctx.currentTime, 3.2, 0.11), 220);
      return;
    }

    this.playNoiseBurst(820, 0.9, 0.24, 0.07, now, 'lowpass');
    this.playFrameDrum(now, 0.28, 92);
    this.playFrameDrum(now + 0.22, 0.2, 108);
    const rootFreq = chapterIdx === 1 ? NOTE.E3 : chapterIdx === 2 ? NOTE.G3 : NOTE.A3;
    this.playHornNote(rootFreq, now + 0.05, 0.85, 0.105);
    this.playHornNote(rootFreq * 1.5, now + 0.2, 0.9, 0.095);
  }

  public playIntroExpansionPulse() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.playNoiseBurst(520, 0.8, 0.32, 0.06, now, 'lowpass');
    this.playFrameDrum(now + 0.04, 0.16, 96);
  }

  public playIntroBattleClash(intensity = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const scale = Math.max(0.55, Math.min(1.2, intensity));
    this.playFrameDrum(now, 0.24 * scale, 102);
    this.playNoiseBurst(2400, 1.7, 0.16, 0.1 * scale, now, 'bandpass');
    [1040, 1560, 2120].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.036 * scale, now + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      this.cleanupOnEnd(osc, [osc, gain]);
      osc.start(now);
      osc.stop(now + 0.3);
    });
    this.scheduleIntroTimer(() => {
      this.playNoiseBurst(2100, 1.6, 0.12, 0.065 * scale, undefined, 'bandpass');
    }, 125);
  }

  // ==================== DEDICATED MEDIEVAL EVENT STINGERS ====================

  public playEventStinger(illustration: IllustrationKey) {
    this.markSfxPlayed();
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.duckMusic(2.2, 0.3);

    if (illustration === 'battle' || illustration === 'tourney') {
      this.playHornFanfare();
      this.scheduleStingerTimer(() => this.playSwordClash(), 190);
      return;
    }

    if (illustration === 'birth' || illustration === 'coronation') {
      this.playBellChime();
      this.playLuteNote(NOTE.D4, now + 0.08, 1.8, 0.12);
      this.playLuteNote(NOTE.Fs4, now + 0.18, 1.7, 0.12);
      this.playLuteNote(NOTE.A4, now + 0.28, 2.0, 0.13);
      if (illustration === 'coronation') {
        this.scheduleStingerTimer(() => this.playHornFanfare(), 280);
      }
      return;
    }

    if (illustration === 'plague') {
      this.playBronzeBell(NOTE.C3, now, 3.4, 0.115);
      this.playStringPad([NOTE.C3, NOTE.Eb3, NOTE.G3], now + 0.15, 2.4, 0.08);
      this.playNoiseBurst(420, 0.85, 0.9, 0.05, now, 'lowpass');
      return;
    }

    if (illustration === 'crusade') {
      this.playFrameDrum(now, 0.3, 84);
      this.playHornNote(NOTE.A2, now, 0.85, 0.115);
      this.playHornNote(NOTE.E3, now + 0.15, 0.95, 0.12);
      this.playHornNote(NOTE.A3, now + 0.32, 1.25, 0.125);
      this.scheduleStingerTimer(() => this.playBronzeBell(NOTE.A3, ctx.currentTime, 3.0, 0.105), 320);
      return;
    }

    if (illustration === 'trade') {
      this.playGoldChime();
      this.scheduleStingerTimer(() => this.playLuteNote(NOTE.D4, ctx.currentTime, 1.1, 0.11), 130);
      this.scheduleStingerTimer(() => this.playLuteNote(NOTE.A4, ctx.currentTime, 1.4, 0.11), 230);
      return;
    }

    if (illustration === 'omen') {
      this.playStringPad([NOTE.E3, NOTE.B3, NOTE.E4], now, 2.6, 0.075);
      this.playBronzeBell(NOTE.B4, now + 0.1, 3.0, 0.07);
      this.playFluteNote(NOTE.E5, now + 0.28, 1.8, 0.062);
      return;
    }

    if (illustration === 'intrigue') {
      this.playStringPad([NOTE.D3, NOTE.Eb3, NOTE.Gs3], now, 2.0, 0.08);
      this.playLuteNote(NOTE.D3, now + 0.12, 1.5, 0.1);
      this.playLuteNote(NOTE.Gs3, now + 0.32, 1.6, 0.095);
      return;
    }

    if (illustration === 'feast') {
      const notes = [NOTE.D4, NOTE.Fs4, NOTE.A4, NOTE.D5];
      notes.forEach((f, i) => this.playLuteNote(f, now + i * 0.09, 1.1, 0.125));
      this.playFluteNote(NOTE.A4, now + 0.14, 0.65, 0.08);
      this.playFluteNote(NOTE.D5, now + 0.36, 0.9, 0.085);
      return;
    }

    if (illustration === 'hunt') {
      this.playHornNote(NOTE.D4, now, 0.45, 0.11);
      this.playHornNote(NOTE.A4, now + 0.18, 0.72, 0.115);
      this.playHornNote(NOTE.D4, now + 0.44, 0.85, 0.105);
      return;
    }

    if (illustration === 'dragon_fire') {
      this.playFrameDrum(now, 0.34, 72);
      this.playNoiseBurst(560, 0.65, 1.1, 0.13, now + 0.04, 'lowpass');
      this.playHornNote(NOTE.A1 * 2, now, 1.4, 0.12);
      this.playStringPad([NOTE.D2, NOTE.Eb3 * 0.5, NOTE.A2], now + 0.06, 2.2, 0.09);
      return;
    }

    if (illustration === 'winter_wall') {
      this.playNoiseBurst(680, 0.9, 1.4, 0.055, now, 'lowpass');
      this.playHornNote(NOTE.D3, now + 0.12, 1.75, 0.098);
      this.playFluteNote(NOTE.A4, now + 0.35, 1.5, 0.062);
      return;
    }

    if (illustration === 'dungeon_trial') {
      this.playFrameDrum(now, 0.32, 76);
      this.playBronzeBell(NOTE.D3, now + 0.06, 2.8, 0.105);
      this.playStringPad([NOTE.D3, NOTE.F3], now + 0.18, 1.9, 0.072);
      return;
    }

    if (illustration === 'storm_fleet') {
      this.playNoiseBurst(340, 0.6, 1.25, 0.13, now, 'lowpass');
      this.playFrameDrum(now + 0.06, 0.3, 68);
      this.playNoiseBurst(920, 0.8, 0.8, 0.065, now + 0.18, 'lowpass');
      return;
    }

    if (illustration === 'war_council') {
      this.playFrameDrum(now, 0.26, 92);
      this.playFrameDrum(now + 0.22, 0.2, 102);
      this.playHornNote(NOTE.D3, now + 0.08, 0.8, 0.098);
      this.playHornNote(NOTE.A3, now + 0.22, 0.95, 0.105);
      return;
    }

    // Default royal court / Iron Throne chord (lute arpeggio + warm strings)
    const root = illustration === 'iron_throne' ? NOTE.D3 : NOTE.G3;
    this.playStringPad([root, root * 1.5], now, 1.9, 0.068);
    this.playLuteNote(root * 2, now, 1.2, 0.11);
    this.playLuteNote(root * 3, now + 0.12, 1.4, 0.11);
    this.playLuteNote(root * 4, now + 0.26, 1.6, 0.115);
  }
}

export const gameAudio = new MedievalAudioEngine();
