import { ScoreType } from '../catalogue/catalogue.model';
import { ScoreDto } from '../score/score.model';

export interface RepRecord {
  reps: number;
  loadKg: number;
  performedOn: string;
}

export interface MovementRecordGroup {
  movementId: number;
  movementName: string;
  reps: RepRecord[];
}

export interface ComplexRecordGroup {
  complexId: number;
  complexName: string;
  reps: RepRecord[];
}

export interface BenchmarkResult {
  benchmarkId: number;
  benchmarkName: string;
  scoreType: ScoreType;
  score: ScoreDto;
}

export interface PublicProfile {
  userId: number;
  displayName: string;
  avatarUrl: string | null;
  records: MovementRecordGroup[];
  complexRecords: ComplexRecordGroup[];
  benchmarks: BenchmarkResult[];
  customScores: ScoreDto[];
}
