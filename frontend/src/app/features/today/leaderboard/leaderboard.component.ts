import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { ScoreType } from '../../../core/catalogue/catalogue.model';
import { formatScoreValue } from '../../../core/score/score-format.util';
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
    return formatScoreValue(entry.score, this.scoreType());
  }
}
