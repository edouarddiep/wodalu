import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { BoxService } from '../../core/box/box.service';
import { formatDisplayDate } from '../../core/common/date-format.util';
import { MyBooking } from '../../core/planning/planning.model';
import { PlanningService } from '../../core/planning/planning.service';
import { DayStatus, ProgramDay } from '../../core/program/program.model';
import { ProgramService } from '../../core/program/program.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';
import { BlockComponent } from '../today/block/block.component';
import { DayCalendarComponent, TODAY_ISO } from './day-calendar/day-calendar.component';
import { SlotCardComponent, SlotCardData } from './slot-card/slot-card.component';

interface DayViewModel {
  loading: boolean;
  day: ProgramDay | null;
  error: boolean;
}

const LOADING_VM: DayViewModel = { loading: true, day: null, error: false };

@Component({
  selector: 'app-planning',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink, BlockComponent, DayCalendarComponent, SlotCardComponent],
  templateUrl: './planning.component.html',
  styleUrl: './planning.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanningComponent {
  private readonly planningService = inject(PlanningService);
  private readonly boxService = inject(BoxService);
  private readonly programService = inject(ProgramService);

  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly bookings = signal<MyBooking[]>([]);
  protected readonly boxName = signal('');

  protected readonly todayIso = TODAY_ISO;
  protected readonly formatDisplayDate = formatDisplayDate;
  private readonly refreshTick = signal(0);

  protected readonly selectedDate = signal(TODAY_ISO);
  private readonly weekRange = signal({ start: TODAY_ISO, end: TODAY_ISO });

  protected readonly publishedDates = computed(
    () => new Set(this.weekStatuses().filter((s) => s.published).map((s) => s.date)),
  );
  private readonly weekStatuses = toSignal(
    combineLatest([toObservable(this.weekRange), toObservable(this.refreshTick)]).pipe(
      switchMap(([range]) => this.programService.weekStatus(range.start, range.end)),
      catchError(() => of([] as DayStatus[])),
    ),
    { initialValue: [] as DayStatus[] },
  );

  protected readonly scoredDates = computed(
    () => new Set(this.weekStatuses().filter((s) => s.scored).map((s) => s.date)),
  );

  protected readonly dayVm = toSignal(
    combineLatest([toObservable(this.selectedDate), toObservable(this.refreshTick)]).pipe(
      switchMap(([date]) =>
        this.programService.getDay(date).pipe(
          map((day): DayViewModel => ({ loading: false, day, error: false })),
          catchError((): Observable<DayViewModel> => of({ loading: false, day: null, error: true })),
        ),
      ),
    ),
    { initialValue: LOADING_VM },
  );

  protected readonly bookingSlots = computed<SlotCardData[]>(() =>
    this.bookings().map((b) => ({
      slotId: b.slotId,
      date: b.date,
      startTime: b.startTime,
      durationMinutes: b.durationMinutes,
      title: b.title,
      type: b.type,
      attendees: b.attendees,
      myStatus: b.status,
      cancelled: false,
    })),
  );

  constructor() {
    this.load();
    this.boxService.getTheme().subscribe((theme) => this.boxName.set(theme.name));
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.planningService.myBookings().subscribe({
      next: (bookings) => {
        this.loading.set(false);
        this.bookings.set(bookings.filter((b) => !this.isPastBooking(b)).sort(sortByDateTime));
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  protected onSelectedDateChange(date: string): void {
    this.selectedDate.set(date);
  }

  protected onWeekRangeChange(range: { start: string; end: string }): void {
    this.weekRange.set(range);
  }

  protected programmeTitle(): string {
    return `Programme du ${formatDisplayDate(this.selectedDate())}`;
  }

  protected isSelectedDayPast(): boolean {
    return this.selectedDate() < this.todayIso;
  }

  protected isSelectedDayFuture(): boolean {
    return this.selectedDate() > this.todayIso;
  }

  private isPastBooking(booking: MyBooking): boolean {
    return new Date(`${booking.date}T${booking.startTime}`).getTime() < Date.now();
  }
}

function sortByDateTime(a: MyBooking, b: MyBooking): number {
  return `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`);
}
