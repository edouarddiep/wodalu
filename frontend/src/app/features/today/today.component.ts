import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { formatDisplayDate } from '../../core/common/date-format.util';
import { ProgramService } from '../../core/program/program.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';
import { BlockComponent } from './block/block.component';
import { ProgramDay } from '../../core/program/program.model';

interface TodayViewModel {
  loading: boolean;
  day: ProgramDay | null;
  error: boolean;
}

const LOADING_VM: TodayViewModel = { loading: true, day: null, error: false };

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

  protected readonly selectedDate = signal(
    this.route.snapshot.queryParamMap.get('date') ?? toIsoDate(new Date()),
  );
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly vm = toSignal(
    toObservable(this.selectedDate).pipe(
      switchMap((date) =>
        this.programService.getDay(date).pipe(
          map((day): TodayViewModel => ({ loading: false, day, error: false })),
          catchError((): Observable<TodayViewModel> => of({ loading: false, day: null, error: true })),
        ),
      ),
    ),
    { initialValue: LOADING_VM },
  );

  protected previousDay(): void {
    this.shiftDay(-1);
  }

  protected nextDay(): void {
    this.shiftDay(1);
  }

  private shiftDay(offset: number): void {
    const current = new Date(this.selectedDate());
    current.setDate(current.getDate() + offset);
    this.selectedDate.set(toIsoDate(current));
  }
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
