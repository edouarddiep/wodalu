export type Level = 'RX_PLUS' | 'RX' | 'SCALED';
export type Sex = 'M' | 'F';

export interface ScoreSetRequest {
  blockItemId: number;
  setNumber: number;
  reps: number;
  loadKg: number | null;
  success: boolean;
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
}

export interface ScoreDto {
  id: number;
  userId: number;
  userDisplayName: string;
  blockId: number | null;
  benchmarkId: number | null;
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
