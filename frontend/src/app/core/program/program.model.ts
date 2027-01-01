import { ScoreType } from '../catalogue/catalogue.model';

export type ProgramDayStatus = 'DRAFT' | 'PUBLISHED';
export type BlockType = 'WARMUP' | 'STRENGTH_SKILL' | 'WOD_METCON' | 'FINISHER';
export type BlockFormat = 'FREE' | 'FOR_TIME' | 'AMRAP' | 'EMOM' | 'TABATA';

export interface PrescribedSet {
  setNumber: number;
  reps: number;
  percent1rm: number | null;
}

export interface BlockItem {
  id: number | null;
  position: number;
  movementId: number | null;
  movementName: string | null;
  complexId: number | null;
  complexName: string | null;
  reps: number | null;
  note: string | null;
  rxLoadA: number | null;
  rxLoadB: number | null;
  prescribedSets: PrescribedSet[];
}

export interface Block {
  id: number | null;
  position: number;
  type: BlockType;
  title: string;
  description: string | null;
  format: BlockFormat;
  intervalSeconds: number | null;
  rounds: number | null;
  workSeconds: number | null;
  restSeconds: number | null;
  scoreType: ScoreType;
  timeCapSeconds: number | null;
  benchmarkId: number | null;
  benchmarkName: string | null;
  items: BlockItem[];
}

export interface ProgramDay {
  id: number | null;
  date: string;
  status: ProgramDayStatus | null;
  coachNote: string | null;
  blocks: Block[];
}

export interface DayStatus {
  date: string;
  published: boolean;
  scored: boolean;
  draftWithContent: boolean;
}
