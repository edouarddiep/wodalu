import { ScoreType } from '../catalogue/catalogue.model';

export type BenchmarkIconKey = 'flame' | 'repeat' | 'weight' | 'bolt';

export function benchmarkIconKey(scoreType: ScoreType): BenchmarkIconKey {
  switch (scoreType) {
    case 'FOR_TIME':
      return 'flame';
    case 'AMRAP':
      return 'repeat';
    case 'LOAD':
      return 'weight';
    default:
      return 'bolt';
  }
}
