import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { addDays, dayAbbreviation, dayNumber, formatDisplayDate, toIsoDate } from '../../../core/common/date-format.util';

export const TODAY_ISO = toIsoDate(new Date());

@Component({
  selector: 'app-day-calendar',
  standalone: true,
  templateUrl: './day-calendar.component.html',
  styleUrl: './day-calendar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayCalendarComponent {
  readonly publishedDates = input<ReadonlySet<string>>(new Set());
  readonly scoredDates = input<ReadonlySet<string>>(new Set());

  readonly selectedDateChange = output<string>();
  readonly weekRangeChange = output<{ start: string; end: string }>();

  protected readonly todayIso = TODAY_ISO;
  protected readonly dayNumber = dayNumber;
  protected readonly dayAbbreviation = dayAbbreviation;

  protected readonly weekStart = signal(TODAY_ISO);
  protected readonly selectedDate = signal(TODAY_ISO);
  protected readonly canGoPrevious = computed(() => this.weekStart() > this.todayIso);
  protected readonly weekDays = computed(() => {
    const start = this.weekStart();
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  });

  private touchStartX: number | null = null;

  protected previousWeek(): void {
    this.weekStart.update((start) => {
      const prev = addDays(start, -7);
      return prev < this.todayIso ? this.todayIso : prev;
    });
    this.emitRange();
    this.selectDay(this.weekStart());
  }

  protected nextWeek(): void {
    this.weekStart.update((start) => addDays(start, 7));
    this.emitRange();
    this.selectDay(this.weekStart());
  }

  protected selectDay(date: string): void {
    this.selectedDate.set(date);
    this.selectedDateChange.emit(date);
  }

  protected weekRangeLabel(): string {
    const start = this.weekStart();
    const end = addDays(start, 6);
    return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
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

  private emitRange(): void {
    this.weekRangeChange.emit({ start: this.weekStart(), end: addDays(this.weekStart(), 6) });
  }
}
