import { ScoreType } from '../catalogue/catalogue.model';
import { ScoreDto } from './score.model';

export function formatScoreValue(score: ScoreDto, scoreType: ScoreType): string {
  switch (scoreType) {
    case 'FOR_TIME':
      if (score.capped) {
        return `${score.reps ?? 0} reps (non fini)`;
      }
      if (score.timeSeconds == null) {
        return 'Non chronométré';
      }
      return formatDuration(score.timeSeconds);
    case 'AMRAP':
      return `${score.rounds ?? 0} tours + ${score.reps ?? 0} reps`;
    case 'LOAD':
      return `${score.loadKg ?? '-'} kg`;
    case 'REPS':
    case 'CALORIES':
      return `${score.reps ?? 0}`;
    case 'COMPLETION':
      return `${score.reps ?? 0} intervalles complétés`;
    case 'INTERVAL_REPS':
      return `${score.reps ?? 0} reps (total)`;
    case 'INTERVAL_CAL':
      return `${score.reps ?? 0} cal (total)`;
    default:
      return '';
  }
}

export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = minutes.toString().padStart(2, '0');
  const paddedSeconds = seconds.toString().padStart(2, '0');
  return hours > 0 ? `${hours}:${paddedMinutes}:${paddedSeconds}` : `${minutes}:${paddedSeconds}`;
}
