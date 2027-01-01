export type MovementCategory = 'WEIGHTLIFTING' | 'GYMNASTICS' | 'MONOSTRUCTURAL' | 'CORE' | 'OTHER';
export type BenchmarkCategory = 'GIRL' | 'HERO' | 'CUSTOM';
export type ScoreType =
  | 'FOR_TIME'
  | 'AMRAP'
  | 'LOAD'
  | 'REPS'
  | 'CALORIES'
  | 'COMPLETION'
  | 'INTERVAL_REPS'
  | 'INTERVAL_CAL'
  | 'NONE';

export interface Movement {
  id: number;
  name: string;
  category: MovementCategory;
  weighted: boolean;
  aliases: string[];
}

export interface ComplexPart {
  position: number;
  movementId: number;
  movementName: string;
  reps: number;
}

export interface Complex {
  id: number;
  name: string;
  signature: string;
  parts: ComplexPart[];
}

export interface Benchmark {
  id: number;
  name: string;
  category: BenchmarkCategory;
  description: string | null;
  scoreType: ScoreType;
  timeCapSeconds: number | null;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
