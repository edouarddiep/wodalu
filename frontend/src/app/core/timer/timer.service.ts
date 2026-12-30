import { Injectable, computed, signal } from '@angular/core';
import { TimerConfig, TimerPhase, TimerSubPhase } from './timer.model';

const COUNTDOWN_SECONDS = 3;
const TICK_MS = 200;

@Injectable({ providedIn: 'root' })
export class TimerService {
  private readonly phaseSignal = signal<TimerPhase>('idle');
  private readonly displaySecondsSignal = signal(0);
  private readonly currentRoundSignal = signal(1);
  private readonly subPhaseSignal = signal<TimerSubPhase>(null);
  private readonly cappedSignal = signal(false);
  private readonly finalElapsedSecondsSignal = signal<number | null>(null);
  private readonly countdownValueSignal = signal(COUNTDOWN_SECONDS);

  readonly phase = this.phaseSignal.asReadonly();
  readonly displaySeconds = this.displaySecondsSignal.asReadonly();
  readonly currentRound = this.currentRoundSignal.asReadonly();
  readonly subPhase = this.subPhaseSignal.asReadonly();
  readonly capped = this.cappedSignal.asReadonly();
  readonly finalElapsedSeconds = this.finalElapsedSecondsSignal.asReadonly();
  readonly countdownValue = this.countdownValueSignal.asReadonly();
  readonly isActive = computed(() => this.phaseSignal() === 'running' || this.phaseSignal() === 'paused');

  private config: TimerConfig | null = null;
  private referenceEpochMs = 0;
  private pausedAtMs: number | null = null;
  private intervalHandle: ReturnType<typeof setInterval> | null = null;
  private wakeLock: WakeLockSentinel | null = null;
  private lastRoundBeeped = 0;
  private lastSubPhaseBeeped: TimerSubPhase = null;

  configure(config: TimerConfig): void {
    this.stopInterval();
    this.config = config;
    this.phaseSignal.set('idle');
    this.displaySecondsSignal.set(this.initialDisplaySeconds(config));
    this.currentRoundSignal.set(1);
    this.subPhaseSignal.set(config.format === 'TABATA' ? 'work' : null);
    this.cappedSignal.set(false);
    this.finalElapsedSecondsSignal.set(null);
    this.lastRoundBeeped = 0;
    this.lastSubPhaseBeeped = null;
  }

  start(): void {
    if (!this.config || this.phaseSignal() === 'running') {
      return;
    }
    this.requestWakeLock();
    this.phaseSignal.set('countdown');
    this.countdownValueSignal.set(COUNTDOWN_SECONDS);
    const countdownStart = Date.now();
    this.intervalHandle = setInterval(() => {
      const elapsed = Math.floor((Date.now() - countdownStart) / 1000);
      const remaining = COUNTDOWN_SECONDS - elapsed;
      if (remaining <= 0) {
        this.stopInterval();
        this.beginRunning();
      } else {
        this.countdownValueSignal.set(remaining);
      }
    }, TICK_MS);
  }

  pause(): void {
    if (this.phaseSignal() !== 'running') {
      return;
    }
    this.pausedAtMs = Date.now();
    this.phaseSignal.set('paused');
    this.stopInterval();
  }

  resume(): void {
    if (this.phaseSignal() !== 'paused' || this.pausedAtMs === null) {
      return;
    }
    const pausedDurationMs = Date.now() - this.pausedAtMs;
    this.referenceEpochMs += pausedDurationMs;
    this.pausedAtMs = null;
    this.phaseSignal.set('running');
    this.runInterval();
  }

  stop(): void {
    this.stopInterval();
    this.releaseWakeLock();
    if (this.phaseSignal() === 'running' || this.phaseSignal() === 'paused') {
      const elapsedSeconds = Math.floor((Date.now() - this.referenceEpochMs) / 1000);
      this.finalElapsedSecondsSignal.set(elapsedSeconds);
    }
    this.phaseSignal.set('finished');
  }

  reset(): void {
    this.stopInterval();
    this.releaseWakeLock();
    if (this.config) {
      this.configure(this.config);
    }
  }

  private beginRunning(): void {
    this.referenceEpochMs = Date.now();
    this.phaseSignal.set('running');
    this.runInterval();
  }

  private runInterval(): void {
    this.intervalHandle = setInterval(() => this.tick(), TICK_MS);
  }

  private stopInterval(): void {
    if (this.intervalHandle !== null) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
  }

  private tick(): void {
    if (!this.config) {
      return;
    }
    const elapsedSeconds = Math.floor((Date.now() - this.referenceEpochMs) / 1000);

    switch (this.config.format) {
      case 'FOR_TIME':
        this.tickForTime(elapsedSeconds);
        break;
      case 'AMRAP':
        this.tickAmrap(elapsedSeconds);
        break;
      case 'EMOM':
        this.tickEmom(elapsedSeconds);
        break;
      case 'TABATA':
        this.tickTabata(elapsedSeconds);
        break;
      default:
        break;
    }
  }

  private tickForTime(elapsedSeconds: number): void {
    const cap = this.config?.timeCapSeconds ?? null;
    if (cap !== null && elapsedSeconds >= cap) {
      this.displaySecondsSignal.set(cap);
      this.cappedSignal.set(true);
      this.finalElapsedSecondsSignal.set(cap);
      this.stopInterval();
      this.releaseWakeLock();
      this.phaseSignal.set('finished');
      this.beep();
      return;
    }
    this.displaySecondsSignal.set(elapsedSeconds);
  }

  private tickAmrap(elapsedSeconds: number): void {
    const total = this.config?.timeCapSeconds ?? 0;
    const remaining = Math.max(0, total - elapsedSeconds);
    this.displaySecondsSignal.set(remaining);
    if (remaining <= 0) {
      this.finalElapsedSecondsSignal.set(total);
      this.stopInterval();
      this.releaseWakeLock();
      this.phaseSignal.set('finished');
      this.beep();
    }
  }

  private tickEmom(elapsedSeconds: number): void {
    const interval = this.config?.intervalSeconds ?? 60;
    const rounds = this.config?.rounds ?? 1;
    const round = Math.floor(elapsedSeconds / interval) + 1;
    if (round > rounds) {
      this.finalElapsedSecondsSignal.set(rounds * interval);
      this.stopInterval();
      this.releaseWakeLock();
      this.phaseSignal.set('finished');
      this.beep();
      return;
    }
    const secondsIntoRound = elapsedSeconds % interval;
    this.displaySecondsSignal.set(interval - secondsIntoRound);
    this.currentRoundSignal.set(round);
    if (round !== this.lastRoundBeeped) {
      this.lastRoundBeeped = round;
      this.beep();
    }
  }

  private tickTabata(elapsedSeconds: number): void {
    const work = this.config?.workSeconds ?? 20;
    const rest = this.config?.restSeconds ?? 10;
    const rounds = this.config?.rounds ?? 8;
    const cycle = work + rest;
    const round = Math.floor(elapsedSeconds / cycle) + 1;
    if (round > rounds) {
      this.finalElapsedSecondsSignal.set(rounds * cycle);
      this.stopInterval();
      this.releaseWakeLock();
      this.phaseSignal.set('finished');
      this.beep();
      return;
    }
    const secondsIntoCycle = elapsedSeconds % cycle;
    const inWork = secondsIntoCycle < work;
    const subPhase: TimerSubPhase = inWork ? 'work' : 'rest';
    this.displaySecondsSignal.set(inWork ? work - secondsIntoCycle : cycle - secondsIntoCycle);
    this.currentRoundSignal.set(round);
    this.subPhaseSignal.set(subPhase);
    if (round !== this.lastRoundBeeped || subPhase !== this.lastSubPhaseBeeped) {
      this.lastRoundBeeped = round;
      this.lastSubPhaseBeeped = subPhase;
      this.beep();
    }
  }

  private initialDisplaySeconds(config: TimerConfig): number {
    if (config.format === 'AMRAP') {
      return config.timeCapSeconds ?? 0;
    }
    if (config.format === 'EMOM') {
      return config.intervalSeconds ?? 60;
    }
    if (config.format === 'TABATA') {
      return config.workSeconds ?? 20;
    }
    return 0;
  }

  private beep(): void {
    try {
      const AudioContextCtor = window.AudioContext;
      const context = new AudioContextCtor();
      const oscillator = context.createOscillator();
      oscillator.frequency.value = 880;
      oscillator.connect(context.destination);
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        context.close();
      }, 200);
    } catch {
      // Appareil sans support audio : pas de bip, pas bloquant.
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }
  }

  private requestWakeLock(): void {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then((lock) => (this.wakeLock = lock)).catch(() => {
        // Wake lock indisponible : pas bloquant pour le timer.
      });
    }
  }

  private releaseWakeLock(): void {
    this.wakeLock?.release().catch(() => undefined);
    this.wakeLock = null;
  }
}
