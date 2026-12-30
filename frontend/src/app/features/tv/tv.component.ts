import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, forkJoin, map, of, switchMap, timer } from 'rxjs';
import { BoxService } from '../../core/box/box.service';
import { formatDisplayDate } from '../../core/common/date-format.util';
import { formatScoreValue } from '../../core/score/score-format.util';
import { LeaderboardEntry } from '../../core/score/score.model';
import { ScoreService } from '../../core/score/score.service';
import { ProgramService } from '../../core/program/program.service';
import { Block, ProgramDay } from '../../core/program/program.model';

interface TvViewModel {
  loading: boolean;
  error: boolean;
  day: ProgramDay | null;
  leaderboards: Record<number, LeaderboardEntry[]>;
}

const LOADING_VM: TvViewModel = { loading: true, error: false, day: null, leaderboards: {} };
const REFRESH_MS = 30000;

@Component({
  selector: 'app-tv',
  standalone: true,
  templateUrl: './tv.component.html',
  styleUrl: './tv.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TvComponent {
  private readonly programService = inject(ProgramService);
  private readonly scoreService = inject(ScoreService);
  private readonly boxService = inject(BoxService);

  protected readonly boxName = signal('Wodalu');
  protected readonly today = toIsoDate(new Date());
  protected readonly formatValue = formatScoreValue;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly vm = toSignal(
    timer(0, REFRESH_MS).pipe(
      switchMap(() =>
        this.programService.getDay(this.today).pipe(
          switchMap((day) => this.withLeaderboards(day)),
          map((result): TvViewModel => ({ loading: false, error: false, ...result })),
          catchError((): Observable<TvViewModel> => of({ loading: false, error: true, day: null, leaderboards: {} })),
        ),
      ),
    ),
    { initialValue: LOADING_VM },
  );

  constructor() {
    this.boxService.getTheme().subscribe((theme) => this.boxName.set(theme.name));
  }

  protected topEntries(block: Block): LeaderboardEntry[] {
    return (this.vm().leaderboards[block.id ?? -1] ?? []).slice(0, 8);
  }

  private withLeaderboards(day: ProgramDay): Observable<{ day: ProgramDay; leaderboards: Record<number, LeaderboardEntry[]> }> {
    const scoredBlocks = day.blocks.filter((block) => block.scoreType !== 'NONE' && block.id !== null);
    if (scoredBlocks.length === 0) {
      return of({ day, leaderboards: {} });
    }
    return forkJoin(
      scoredBlocks.map((block) =>
        this.scoreService.leaderboardForBlock(block.id as number).pipe(map((entries) => [block.id as number, entries] as const)),
      ),
    ).pipe(map((pairs) => ({ day, leaderboards: Object.fromEntries(pairs) })));
  }
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
