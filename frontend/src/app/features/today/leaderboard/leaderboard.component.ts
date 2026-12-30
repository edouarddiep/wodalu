import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { ScoreType } from '../../../core/catalogue/catalogue.model';
import { LeaderboardEntry } from '../../../core/score/score.model';
import { ScoreService } from '../../../core/score/score.service';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LeaderboardComponent {
  private readonly scoreService = inject(ScoreService);

  readonly blockId = input.required<number>();
  readonly scoreType = input.required<ScoreType>();

  protected readonly sexFilter = signal<string | undefined>(undefined);

  protected readonly entries = toSignal(
    toObservable(this.sexFilter).pipe(switchMap((sex) => this.scoreService.leaderboardForBlock(this.blockId(), sex))),
    { initialValue: [] as LeaderboardEntry[] },
  );

  protected formatValue(entry: LeaderboardEntry): string {
    const score = entry.score;
    switch (this.scoreType()) {
      case 'FOR_TIME':
        if (score.capped) {
          return `${score.reps ?? 0} reps (non fini)`;
        }
        return formatDuration(score.timeSeconds ?? 0);
      case 'AMRAP':
        return `${score.rounds ?? 0} tours + ${score.reps ?? 0} reps`;
      case 'LOAD':
        return `${score.loadKg ?? '-'} kg`;
      case 'REPS':
      case 'CALORIES':
        return `${score.reps ?? 0}`;
      default:
        return '';
    }
  }
}

function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = minutes.toString().padStart(2, '0');
  const paddedSeconds = seconds.toString().padStart(2, '0');
  return hours > 0 ? `${hours}:${paddedMinutes}:${paddedSeconds}` : `${minutes}:${paddedSeconds}`;
}
