import { ScoreType } from '../catalogue/catalogue.model';
import { BlockFormat, BlockType } from './program.model';

export interface SavePrescribedSetRequest {
  setNumber: number;
  reps: number;
  percent1rm: number | null;
}

export interface SaveBlockItemRequest {
  movementId: number | null;
  complexId: number | null;
  reps: number | null;
  note: string | null;
  rxLoadM: number | null;
  rxLoadF: number | null;
  prescribedSets: SavePrescribedSetRequest[];
}

export interface SaveBlockRequest {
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
  items: SaveBlockItemRequest[];
}

export interface SaveProgramDayRequest {
  coachNote: string | null;
  blocks: SaveBlockRequest[];
}
