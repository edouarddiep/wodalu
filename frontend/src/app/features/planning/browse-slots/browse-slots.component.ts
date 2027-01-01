import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { addDays, formatDisplayDate, mondayOf, toIsoDate } from '../../../core/common/date-format.util';
import { PlanningService } from '../../../core/planning/planning.service';
import { Slot } from '../../../core/planning/planning.model';
import { CLASS_TYPE_LABELS } from '../../../core/planning/class-type.util';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';

interface DayGroup {
  date: string;
  slots: Slot[];
}

interface PlanningViewModel {
  loading: boolean;
  error: boolean;
  days: DayGroup[];
}

const LOADING_VM: PlanningViewModel = { loading: true, error: false, days: [] };

@Component({
  selector: 'app-browse-slots',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink],
  templateUrl: './browse-slots.component.html',
  styleUrl: './browse-slots.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowseSlotsComponent {
  private readonly planningService = inject(PlanningService);

  protected readonly weekStart = signal(mondayOf(toIsoDate(new Date())));
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly actionError = signal<string | null>(null);
  protected readonly expandedSlotId = signal<number | null>(null);
  private readonly refreshTick = signal(0);

  protected readonly vm = toSignal(
    combineLatest([toObservable(this.weekStart), toObservable(this.refreshTick)]).pipe(
      switchMap(([start]) => {
        const to = addDays(start, 6);
        return this.planningService.listSlots(start, to).pipe(
          map((slots): PlanningViewModel => ({ loading: false, error: false, days: groupByDay(start, slots) })),
          catchError((): Observable<PlanningViewModel> => of({ loading: false, error: true, days: [] })),
        );
      }),
    ),
    { initialValue: LOADING_VM },
  );

  protected previousWeek(): void {
    this.weekStart.update((start) => addDays(start, -7));
  }

  protected nextWeek(): void {
    this.weekStart.update((start) => addDays(start, 7));
  }

  protected toggleRoster(slotId: number): void {
    this.expandedSlotId.update((current) => (current === slotId ? null : slotId));
  }

  protected isPast(slot: Slot): boolean {
    return new Date(`${slot.date}T${slot.startTime}`).getTime() < Date.now();
  }

  protected reserve(slot: Slot): void {
    this.actionError.set(null);
    this.planningService.book(slot.id).subscribe({
      next: () => this.refresh(),
      error: (error: unknown) => this.actionError.set(toErrorMessage(error)),
    });
  }

  protected cancel(slot: Slot): void {
    this.actionError.set(null);
    this.planningService.cancelBooking(slot.id).subscribe({
      next: () => this.refresh(),
      error: (error: unknown) => this.actionError.set(toErrorMessage(error)),
    });
  }

  private refresh(): void {
    this.refreshTick.update((n) => n + 1);
  }
}

function groupByDay(weekStart: string, slots: Slot[]): DayGroup[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(weekStart, i);
    return { date, slots: slots.filter((slot) => slot.date === date) };
  });
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
