import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { formatDisplayDate } from '../../../core/common/date-format.util';
import { Slot } from '../../../core/planning/planning.model';
import { PlanningService } from '../../../core/planning/planning.service';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';
import { DayCalendarComponent, TODAY_ISO } from '../day-calendar/day-calendar.component';
import { SlotCardComponent, SlotCardData } from '../slot-card/slot-card.component';

interface SlotsViewModel {
  loading: boolean;
  error: boolean;
  slots: Slot[];
}

const LOADING_VM: SlotsViewModel = { loading: true, error: false, slots: [] };

@Component({
  selector: 'app-browse-slots',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink, DayCalendarComponent, SlotCardComponent],
  templateUrl: './browse-slots.component.html',
  styleUrl: './browse-slots.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BrowseSlotsComponent {
  private readonly planningService = inject(PlanningService);

  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly selectedDate = signal(TODAY_ISO);
  private readonly refreshTick = signal(0);

  protected readonly vm = toSignal(
    combineLatest([toObservable(this.selectedDate), toObservable(this.refreshTick)]).pipe(
      switchMap(([date]) =>
        this.planningService.listSlots(date, date).pipe(
          map((slots): SlotsViewModel => ({ loading: false, error: false, slots })),
          catchError((): Observable<SlotsViewModel> => of({ loading: false, error: true, slots: [] })),
        ),
      ),
    ),
    { initialValue: LOADING_VM },
  );

  protected readonly slotCards = computed<SlotCardData[]>(() =>
    (this.vm().slots ?? [])
      .filter((slot) => !this.isPast(slot))
      .map((slot) => ({
        slotId: slot.id,
        date: slot.date,
        startTime: slot.startTime,
        durationMinutes: slot.durationMinutes,
        title: slot.title,
        type: slot.type,
        attendees: slot.attendees,
        myStatus: slot.myStatus,
        cancelled: slot.cancelled,
      })),
  );

  private isPast(slot: Slot): boolean {
    return new Date(`${slot.date}T${slot.startTime}`).getTime() < Date.now();
  }

  protected onSelectedDateChange(date: string): void {
    this.selectedDate.set(date);
  }

  protected slotsTitle(): string {
    return `Créneaux du ${formatDisplayDate(this.selectedDate())}`;
  }
}
