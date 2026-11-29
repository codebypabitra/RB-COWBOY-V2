/**
 * Procedural Web Audio API soundscape for subtle Wild West / Cowboy ambiance:
 * - Rolling desert canyon wind with gentle gusts & soft whistle
 * - Distant cozy campfire hearth rumble with organic mesquite wood crackles
 * - Whisper-quiet distant desert dusk cricket shimmer
 *
 * Uses zero external audio URLs, loops seamlessly with organic non-repeating
 * variation, and smoothly fades in/out without clicks.
 */

type AmbientStateListener = (state: AmbientAudioState) => void;

export interface AmbientAudioState {
  isMuted: boolean;
  isPlaying: boolean;
  hasInteracted: boolean;
}

const STORAGE_KEY = 'robomania_western_ambient_muted';
const MASTER_TARGET_GAIN = 0.58;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext || w.webkitAudioContext || null;
}

function readInitialMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function persistMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Generates a seamless loopable stereo noise buffer (pink or brown)
 * by crossfading the tail into the head so loop boundaries never click.
 */
function createSeamlessNoiseBuffer(
  ctx: AudioContext,
  durationSeconds: number,
  type: 'pink' | 'brown' | 'white'
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSeconds);
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.4), Math.floor(length / 4));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const raw = new Float32Array(length + fadeSamples);

    if (type === 'white') {
      for (let i = 0; i < raw.length; i++) {
        raw[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
        b6 = white * 0.115926;
      }
    } else {
      // Warm brown noise for deep campfire rumble & wind lows
      let lastOut = 0;
      for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.025 * white) / 1.025;
        raw[i] = lastOut * 2.8;
      }
    }

    // Equal-power seamless loop crossfade
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const t = i / fadeSamples;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        data[i] = raw[i] * fadeIn + raw[length + i] * fadeOut;
      } else {
        data[i] = raw[i];
      }
    }
  }

  return buffer;
}

class WesternAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fireBus: GainNode | null = null;
  private ambianceBus: GainNode | null = null;
  private crackleNoiseBuffer: AudioBuffer | null = null;

  private isInitialized = false;
  private isMuted = readInitialMuted();
  private isPlaying = false;
  private hasInteracted = false;

  private crackleTimerId: number | null = null;
  private cricketTimerId: number | null = null;
  private suspendTimerId: number | null = null;

  private listeners = new Set<AmbientStateListener>();
  private visibilityBound = false;

  public getState(): AmbientAudioState {
    return {
      isMuted: this.isMuted,
      isPlaying: this.isPlaying,
      hasInteracted: this.hasInteracted,
    };
  }

  public subscribe(listener: AmbientStateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private ensureGraph(): AudioContext | null {
    if (this.ctx && this.isInitialized) return this.ctx;

    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master warm filter + gain bus
    const masterWarmth = ctx.createBiquadFilter();
    masterWarmth.type = 'lowpass';
    masterWarmth.frequency.value = 6200;
    masterWarmth.Q.value = 0.5;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterWarmth.connect(masterGain);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Noise buffers
    const pinkBuffer = createSeamlessNoiseBuffer(ctx, 10, 'pink');
    const brownBuffer = createSeamlessNoiseBuffer(ctx, 10, 'brown');
    this.crackleNoiseBuffer = createSeamlessNoiseBuffer(ctx, 2, 'white');

    // =========================================================================
    // LAYER 1: DESERT CANYON WIND (warm sweeping gusts + soft canyon air)
    // =========================================================================
    const windSource = ctx.createBufferSource();
    windSource.buffer = pinkBuffer;
    windSource.loop = true;

    const windBodyFilter = ctx.createBiquadFilter();
    windBodyFilter.type = 'bandpass';
    windBodyFilter.frequency.value = 250;
    windBodyFilter.Q.value = 1.25;

    const windBodyGain = ctx.createGain();
    windBodyGain.gain.value = 0.34;

    // Slow gust frequency sweep (every ~18 seconds)
    const windFreqLfo = ctx.createOscillator();
    windFreqLfo.type = 'sine';
    windFreqLfo.frequency.value = 0.055;
    const windFreqDepth = ctx.createGain();
    windFreqDepth.gain.value = 115;
    windFreqLfo.connect(windFreqDepth);
    windFreqDepth.connect(windBodyFilter.frequency);

    // Slow gust swell amplitude (every ~23 seconds)
    const windAmpLfo = ctx.createOscillator();
    windAmpLfo.type = 'sine';
    windAmpLfo.frequency.value = 0.043;
    const windAmpDepth = ctx.createGain();
    windAmpDepth.gain.value = 0.14;
    windAmpLfo.connect(windAmpDepth);
    windAmpDepth.connect(windBodyGain.gain);

    windSource.connect(windBodyFilter);
    windBodyFilter.connect(windBodyGain);
    windBodyGain.connect(masterWarmth);

    // Subtle high canyon breeze whistle (very faint hollow western wind)
    const whistleFilter = ctx.createBiquadFilter();
    whistleFilter.type = 'bandpass';
    whistleFilter.frequency.value = 610;
    whistleFilter.Q.value = 7.5;

    const whistleGain = ctx.createGain();
    whistleGain.gain.value = 0.032;

    const whistleFreqLfo = ctx.createOscillator();
    whistleFreqLfo.type = 'sine';
    whistleFreqLfo.frequency.value = 0.031;
    const whistleFreqDepth = ctx.createGain();
    whistleFreqDepth.gain.value = 165;
    whistleFreqLfo.connect(whistleFreqDepth);
    whistleFreqDepth.connect(whistleFilter.frequency);

    const whistleAmpLfo = ctx.createOscillator();
    whistleAmpLfo.type = 'sine';
    whistleAmpLfo.frequency.value = 0.067;
    const whistleAmpDepth = ctx.createGain();
    whistleAmpDepth.gain.value = 0.022;
    whistleAmpLfo.connect(whistleAmpDepth);
    whistleAmpDepth.connect(whistleGain.gain);

    windSource.connect(whistleFilter);
    whistleFilter.connect(whistleGain);
    whistleGain.connect(masterWarmth);

    // =========================================================================
    // LAYER 2: DISTANT CAMPFIRE (warm hearth rumble + crackle bus)
    // =========================================================================
    const fireBus = ctx.createGain();
    fireBus.gain.value = 0.85;
    fireBus.connect(masterWarmth);
    this.fireBus = fireBus;

    const fireRumbleSource = ctx.createBufferSource();
    fireRumbleSource.buffer = brownBuffer;
    fireRumbleSource.loop = true;

    const fireLowpass = ctx.createBiquadFilter();
    fireLowpass.type = 'lowpass';
    fireLowpass.frequency.value = 145;
    fireLowpass.Q.value = 0.7;

    const fireHighpass = ctx.createBiquadFilter();
    fireHighpass.type = 'highpass';
    fireHighpass.frequency.value = 38;

    const fireRumbleGain = ctx.createGain();
    fireRumbleGain.gain.value = 0.24;

    // Flame flicker modulation
    const flameLfoA = ctx.createOscillator();
    flameLfoA.type = 'sine';
    flameLfoA.frequency.value = 0.37;
    const flameDepthA = ctx.createGain();
    flameDepthA.gain.value = 0.055;
    flameLfoA.connect(flameDepthA);
    flameDepthA.connect(fireRumbleGain.gain);

    const flameLfoB = ctx.createOscillator();
    flameLfoB.type = 'triangle';
    flameLfoB.frequency.value = 0.91;
    const flameDepthB = ctx.createGain();
    flameDepthB.gain.value = 0.035;
    flameLfoB.connect(flameDepthB);
    flameDepthB.connect(fireRumbleGain.gain);

    fireRumbleSource.connect(fireHighpass);
    fireHighpass.connect(fireLowpass);
    fireLowpass.connect(fireRumbleGain);
    fireRumbleGain.connect(fireBus);

    // =========================================================================
    // LAYER 3: DISTANT DESERT DUSK AMBIANCE BUS (faint night crickets)
    // =========================================================================
    const ambianceBus = ctx.createGain();
    ambianceBus.gain.value = 0.7;
    ambianceBus.connect(masterWarmth);
    this.ambianceBus = ambianceBus;

    // Start continuous nodes
    windSource.start();
    fireRumbleSource.start();
    windFreqLfo.start();
    windAmpLfo.start();
    whistleFreqLfo.start();
    whistleAmpLfo.start();
    flameLfoA.start();
    flameLfoB.start();

    this.isInitialized = true;
    this.bindVisibilityHandler();
    return ctx;
  }

  private bindVisibilityHandler(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.masterGain || !this.hasInteracted) return;
      if (document.hidden) {
        if (this.isPlaying) {
          this.stopSchedulers();
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
          this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
          void this.ctx.suspend().catch(() => {});
        }
      } else if (!this.isMuted && this.isPlaying) {
        void this.ctx.resume().then(() => {
          if (!this.ctx || !this.masterGain || this.isMuted) return;
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(0.0001, now);
          this.masterGain.gain.linearRampToValueAtTime(MASTER_TARGET_GAIN, now + 0.9);
          this.startSchedulers();
        }).catch(() => {});
      }
    });
  }

  private triggerCampfireCrackle(): void {
    if (!this.ctx || !this.fireBus || !this.crackleNoiseBuffer || this.ctx.state !== 'running') {
      return;
    }

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Occasional tiny burst of 1–3 embers popping
    const burstCount = Math.random() < 0.28 ? (Math.random() < 0.5 ? 2 : 3) : 1;

    for (let i = 0; i < burstCount; i++) {
      const offset = i * (0.025 + Math.random() * 0.065);
      const startTime = now + offset;
      const duration = 0.008 + Math.random() * 0.028;

      const src = ctx.createBufferSource();
      src.buffer = this.crackleNoiseBuffer;
      const randomBufferStart = Math.random() * Math.max(0.1, this.crackleNoiseBuffer.duration - 0.1);

      const filter = ctx.createBiquadFilter();
      // Mix of woody mid-pops and crisp ember snaps
      const isSharpSnap = Math.random() < 0.55;
      filter.type = 'bandpass';
      filter.frequency.value = isSharpSnap
        ? 2600 + Math.random() * 2600
        : 950 + Math.random() * 1200;
      filter.Q.value = isSharpSnap ? 3.5 + Math.random() * 3.5 : 1.8 + Math.random() * 2;

      const env = ctx.createGain();
      const peak = (isSharpSnap ? 0.08 : 0.12) * (0.4 + Math.random() * 0.75);
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peak, startTime + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      src.connect(filter);
      filter.connect(env);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.value = -0.35 + Math.random() * 0.7;
        env.connect(panner);
        panner.connect(this.fireBus);
      } else {
        env.connect(this.fireBus);
      }

      src.start(startTime, randomBufferStart, duration + 0.01);
      src.stop(startTime + duration + 0.015);
    }
  }

  private triggerDistantCrickets(): void {
    if (!this.ctx || !this.ambianceBus || this.ctx.state !== 'running') return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chirps = 3 + Math.floor(Math.random() * 3);
    const baseFreq = 3950 + Math.random() * 320;
    const panPos = Math.random() < 0.5 ? -0.55 - Math.random() * 0.3 : 0.55 + Math.random() * 0.3;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);

    // Subtle frequency vibrato for natural insect chirp texture
    const vibrato = ctx.createOscillator();
    vibrato.type = 'sine';
    vibrato.frequency.value = 42;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 28;
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);

    let cursor = now + 0.02;
    for (let i = 0; i < chirps; i++) {
      const chirpLen = 0.045;
      const peak = 0.0065 + Math.random() * 0.003;
      env.gain.linearRampToValueAtTime(peak, cursor + 0.012);
      env.gain.linearRampToValueAtTime(0.0001, cursor + chirpLen);
      cursor += chirpLen + 0.032;
    }

    const totalEnd = cursor + 0.05;
    osc.connect(env);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = panPos;
      env.connect(panner);
      panner.connect(this.ambianceBus);
    } else {
      env.connect(this.ambianceBus);
    }

    osc.start(now);
    vibrato.start(now);
    osc.stop(totalEnd);
    vibrato.stop(totalEnd);
  }

  private startSchedulers(): void {
    this.stopSchedulers();

    const scheduleNextCrackle = () => {
      const delay = 110 + Math.random() * 640;
      this.crackleTimerId = window.setTimeout(() => {
        if (this.isPlaying && !this.isMuted && !document.hidden) {
          this.triggerCampfireCrackle();
          scheduleNextCrackle();
        }
      }, delay);
    };

    const scheduleNextCricket = () => {
      const delay = 7500 + Math.random() * 13000;
      this.cricketTimerId = window.setTimeout(() => {
        if (this.isPlaying && !this.isMuted && !document.hidden) {
          this.triggerDistantCrickets();
          scheduleNextCricket();
        }
      }, delay);
    };

    scheduleNextCrackle();
    scheduleNextCricket();
  }

  private stopSchedulers(): void {
    if (this.crackleTimerId !== null) {
      window.clearTimeout(this.crackleTimerId);
      this.crackleTimerId = null;
    }
    if (this.cricketTimerId !== null) {
      window.clearTimeout(this.cricketTimerId);
      this.cricketTimerId = null;
    }
  }

  /**
   * Called on user gestures in the app.
   * Starts playing subtle western ambient sound automatically unless the user muted it.
   * Returns true once audio is running or confirmed muted so global listeners can detach.
   */
  public async handleUserInteraction(): Promise<boolean> {
    if (this.isMuted) {
      this.hasInteracted = true;
      this.emit();
      return true;
    }
    if (this.isPlaying && this.ctx?.state === 'running') {
      this.hasInteracted = true;
      return true;
    }

    await this.play();
    return this.isPlaying;
  }

  public async play(): Promise<void> {
    if (this.suspendTimerId !== null) {
      window.clearTimeout(this.suspendTimerId);
      this.suspendTimerId = null;
    }

    const ctx = this.ensureGraph();
    if (!ctx || !this.masterGain) return;

    this.isMuted = false;
    persistMuted(false);

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      // Autoplay still restricted until explicit user gesture
      this.emit();
      return;
    }

    if (ctx.state !== 'running') {
      this.emit();
      return;
    }

    this.hasInteracted = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(MASTER_TARGET_GAIN, now + 1.15);

    this.isPlaying = true;
    this.startSchedulers();
    this.emit();
  }

  public mute(): void {
    this.hasInteracted = true;
    this.isMuted = true;
    this.isPlaying = false;
    persistMuted(true);
    this.stopSchedulers();

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);

      if (this.suspendTimerId !== null) {
        window.clearTimeout(this.suspendTimerId);
      }
      this.suspendTimerId = window.setTimeout(() => {
        if (this.isMuted && this.ctx && this.ctx.state === 'running') {
          void this.ctx.suspend().catch(() => {});
        }
      }, 500);
    }

    this.emit();
  }

  public toggle(): void {
    if (this.isMuted || !this.isPlaying) {
      void this.play();
    } else {
      this.mute();
    }
  }
}

export const westernAmbientAudio = new WesternAmbientEngine();
