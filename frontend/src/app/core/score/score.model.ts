import { BlockFormat } from '../program/program.model';

export type Level = 'RX_PLUS' | 'RX' | 'SCALED';
export type Sex = 'M' | 'F';

export interface ScoreSetRequest {
  blockItemId: number;
  setNumber: number;
  reps: number;
  loadKg: number | null;
  success: boolean;
}

export interface ScoreIntervalRequest {
  roundNumber: number;
  value: number;
}

export interface ScoreInterval {
  roundNumber: number;
  value: number;
}

export interface SubstitutionRequest {
  blockItemId: number | null;
  movementId: number;
  reps: number | null;
  distanceMeters: number | null;
  loadKg: number | null;
  note: string | null;
}

export interface SaveScoreRequest {
  level: Level;
  performedOn: string;
  timeSeconds: number | null;
  capped: boolean;
  rounds: number | null;
  reps: number | null;
  loadKg: number | null;
  note: string | null;
  sets: ScoreSetRequest[];
  intervals: ScoreIntervalRequest[];
  substitutions: SubstitutionRequest[];
}

export interface SaveCustomScoreRequest {
  title: string;
  format: BlockFormat;
  performedOn: string;
  timeSeconds: number | null;
  capped: boolean;
  rounds: number | null;
  reps: number | null;
  note: string | null;
}

export interface Substitution {
  blockItemId: number | null;
  movementId: number;
  movementName: string;
  reps: number | null;
  distanceMeters: number | null;
  loadKg: number | null;
  note: string | null;
}

export interface ScoreSetDto {
  blockItemId: number;
  setNumber: number;
  reps: number;
  loadKg: number | null;
}

export interface ScoreDto {
  id: number;
  userId: number;
  userDisplayName: string;
  blockId: number | null;
  benchmarkId: number | null;
  customTitle: string | null;
  customFormat: BlockFormat | null;
  performedOn: string;
  level: Level;
  timeSeconds: number | null;
  capped: boolean;
  rounds: number | null;
  reps: number | null;
  loadKg: number | null;
  note: string | null;
  sortValue: number;
  personalRecord: boolean;
  photoUrl: string | null;
  prescriptionSnapshot: string | null;
  intervals: ScoreInterval[];
  substitutions: Substitution[];
  sets: ScoreSetDto[];
}

export interface LeaderboardEntry {
  rank: number;
  score: ScoreDto;
}

export interface SuggestedLoadResult {
  suggestedLoadKg: number | null;
  estimated: boolean;
  sourceRecordLoadKg: number | null;
  sourceRecordReps: number | null;
  sourceRecordDate: string | null;
  lastPerformanceLoadKg: number | null;
  lastPerformanceDate: string | null;
}

export interface LiftRecordDto {
  id: number;
  reps: number;
  loadKg: number;
  performedOn: string;
}

export interface PrResult {
  record: LiftRecordDto;
  personalRecord: boolean;
}
