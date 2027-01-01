import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Observable, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { BoxService } from '../../core/box/box.service';
import {
  addDays,
  addMinutes,
  dayAbbreviation,
  dayName,
  dayNumber,
  formatDisplayDate,
  monthAbbreviation,
  toIsoDate,
} from '../../core/common/date-format.util';
import { initialsOf } from '../../core/common/initials.util';
import { MyBooking } from '../../core/planning/planning.model';
import { PlanningService } from '../../core/planning/planning.service';
import { CLASS_TYPE_LABELS } from '../../core/planning/class-type.util';
import { DayStatus, ProgramDay } from '../../core/program/program.model';
import { ProgramService } from '../../core/program/program.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';
import { BlockComponent } from '../today/block/block.component';

interface DayViewModel {
  loading: boolean;
  day: ProgramDay | null;
  error: boolean;
}

interface StripDay {
  date: string;
  status: DayStatus | undefined;
}

const LOADING_VM: DayViewModel = { loading: true, day: null, error: false };
const TODAY_ISO = toIsoDate(new Date());

@Component({
  selector: 'app-planning',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink, BlockComponent],
  templateUrl: './planning.component.html',
  styleUrl: './planning.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanningComponent {
  private readonly planningService = inject(PlanningService);
  private readonly boxService = inject(BoxService);
  private readonly programService = inject(ProgramService);

  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly bookings = signal<MyBooking[]>([]);
  protected readonly boxName = signal('');

  protected readonly dayNumber = dayNumber;
  protected readonly monthAbbreviation = monthAbbreviation;
  protected readonly initialsOf = initialsOf;

  protected readonly todayIso = TODAY_ISO;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly dayAbbreviation = dayAbbreviation;
  private readonly refreshTick = signal(0);

  protected readonly selectedDate = signal(TODAY_ISO);
  protected readonly weekStart = signal(TODAY_ISO);
  protected readonly canGoPrevious = computed(() => this.weekStart() > this.todayIso);
  private touchStartX: number | null = null;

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

  protected previousWeek(): void {
    this.weekStart.update((start) => {
      const prev = addDays(start, -7);
      return prev < this.todayIso ? this.todayIso : prev;
    });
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

  protected isSelectedDayPast(): boolean {
    return this.selectedDate() < this.todayIso;
  }

  protected programmeTitle(): string {
    return `Programme du ${formatDisplayDate(this.selectedDate())}`;
  }

  protected onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0]?.clientX ?? null;
  }

  protected onTouchEnd(event: TouchEvent): void {
    if (this.touchStartX === null) {
      return;
    }
    const endX = event.changedTouches[0]?.clientX ?? this.touchStartX;
    const deltaX = endX - this.touchStartX;
    this.touchStartX = null;
    const SWIPE_THRESHOLD = 40;
    if (deltaX <= -SWIPE_THRESHOLD) {
      this.nextWeek();
    } else if (deltaX >= SWIPE_THRESHOLD) {
      this.previousWeek();
    }
  }

  protected timeRange(booking: MyBooking): string {
    return `${booking.startTime.slice(0, 5)}–${addMinutes(booking.startTime.slice(0, 5), booking.durationMinutes)}`;
  }

  protected dayLabel(booking: MyBooking): string {
    const name = dayName(booking.date);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  protected statusLabel(booking: MyBooking): string {
    return booking.status === 'WAITLISTED' ? 'Liste d’attente' : 'Confirmé';
  }

  private isPastBooking(booking: MyBooking): boolean {
    return new Date(`${booking.date}T${booking.startTime}`).getTime() < Date.now();
  }
}

function sortByDateTime(a: MyBooking, b: MyBooking): number {
  return `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`);
}
