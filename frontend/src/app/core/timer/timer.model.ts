import { BlockFormat } from '../program/program.model';

export interface TimerConfig {
  format: BlockFormat;
  timeCapSeconds: number | null;
  intervalSeconds: number | null;
  rounds: number | null;
  workSeconds: number | null;
  restSeconds: number | null;
}

export type TimerPhase = 'idle' | 'countdown' | 'running' | 'paused' | 'finished';
export type TimerSubPhase = 'work' | 'rest' | null;
