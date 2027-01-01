import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, switchMap } from 'rxjs';
import { ScoreType } from '../../../core/catalogue/catalogue.model';
import { formatScoreValue } from '../../../core/score/score-format.util';
import { LeaderboardEntry } from '../../../core/score/score.model';
import { ScoreService } from '../../../core/score/score.service';

type SexFilter = 'F' | 'M' | undefined;
type LevelFilter = 'RX' | 'SCALED' | undefined;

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

  protected readonly sexFilter = signal<SexFilter>(undefined);
  protected readonly levelFilter = signal<LevelFilter>(undefined);

  protected readonly entries = toSignal(
    combineLatest([toObservable(this.sexFilter), toObservable(this.levelFilter)]).pipe(
      switchMap(([sex, levelGroup]) => this.scoreService.leaderboardForBlock(this.blockId(), sex, levelGroup)),
    ),
    { initialValue: [] as LeaderboardEntry[] },
  );

  protected setSexFilter(value: SexFilter): void {
    this.sexFilter.set(value);
  }

  protected setLevelFilter(value: LevelFilter): void {
    this.levelFilter.set(value);
  }

  protected formatValue(entry: LeaderboardEntry): string {
    return formatScoreValue(entry.score, this.scoreType());
  }
}
