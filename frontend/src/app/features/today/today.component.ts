import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Observable, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import {
  addDays,
  dayAbbreviation,
  dayNumber,
  formatDisplayDate,
  mondayOf,
  toIsoDate,
} from '../../core/common/date-format.util';
import { DayStatus, ProgramDay } from '../../core/program/program.model';
import { ProgramService } from '../../core/program/program.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';
import { BlockComponent } from './block/block.component';

interface TodayViewModel {
  loading: boolean;
  day: ProgramDay | null;
  error: boolean;
}

interface StripDay {
  date: string;
  status: DayStatus | undefined;
}

const LOADING_VM: TodayViewModel = { loading: true, day: null, error: false };
const TODAY_ISO = toIsoDate(new Date());

@Component({
  selector: 'app-today',
  standalone: true,
  imports: [EmptyStateComponent, BlockComponent],
  templateUrl: './today.component.html',
  styleUrl: './today.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayComponent {
  private readonly programService = inject(ProgramService);
  private readonly route = inject(ActivatedRoute);

  private readonly initialDate = this.route.snapshot.queryParamMap.get('date') ?? TODAY_ISO;

  protected readonly selectedDate = signal(this.initialDate);
  protected readonly weekStart = signal(mondayOf(this.initialDate));
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly dayNumber = dayNumber;
  protected readonly dayAbbreviation = dayAbbreviation;
  protected readonly todayIso = TODAY_ISO;
  private readonly refreshTick = signal(0);

  protected readonly weekDays = toSignal(
    combineLatest([toObservable(this.weekStart), toObservable(this.refreshTick)]).pipe(
      switchMap(([start]) =>
        this.programService.weekStatus(start, addDays(start, 6)).pipe(
          map((statuses): StripDay[] =>
            Array.from({ length: 7 }, (_, i) => {
              const date = addDays(start, i);
              return { date, status: statuses.find((s) => s.date === date) };
            }),
          ),
          catchError(() => of(Array.from({ length: 7 }, (_, i) => ({ date: addDays(start, i), status: undefined })))),
        ),
      ),
    ),
    { initialValue: [] as StripDay[] },
  );

  protected readonly vm = toSignal(
    combineLatest([toObservable(this.selectedDate), toObservable(this.refreshTick)]).pipe(
      switchMap(([date]) =>
        this.programService.getDay(date).pipe(
          map((day): TodayViewModel => ({ loading: false, day, error: false })),
          catchError((): Observable<TodayViewModel> => of({ loading: false, day: null, error: true })),
        ),
      ),
    ),
    { initialValue: LOADING_VM },
  );

  protected previousWeek(): void {
    this.weekStart.update((start) => addDays(start, -7));
  }

  protected nextWeek(): void {
    this.weekStart.update((start) => addDays(start, 7));
  }

  protected selectDay(date: string): void {
    this.selectedDate.set(date);
  }

  protected weekRangeLabel(): string {
    const start = this.weekStart();
    const end = addDays(start, 6);
    return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
  }
}
