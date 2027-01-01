import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  dayAbbreviation,
  dayName,
  dayNumber,
  monthAbbreviation,
  toIsoDate,
} from '../../common/date-format.util';

export interface DayStripDay {
  date: string;
  hasEvents: boolean;
}

@Component({
  selector: 'app-day-strip',
  standalone: true,
  templateUrl: './day-strip.component.html',
  styleUrl: './day-strip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayStripComponent {
  readonly days = input.required<DayStripDay[]>();
  readonly selectedDate = input.required<string>();

  readonly weekDelta = output<number>();
  readonly dateSelected = output<string>();
  readonly backToToday = output<void>();

  protected readonly todayIso = toIsoDate(new Date());
  protected readonly dayNumber = dayNumber;

  protected dayAbbreviationUpper(date: string): string {
    return dayAbbreviation(date).toUpperCase();
  }

  protected weekRangeLabel(): string {
    const days = this.days();
    if (days.length === 0) {
      return '';
    }
    const first = days[0].date;
    const last = days[days.length - 1].date;
    const firstLabel = `${dayNumber(first)} ${monthAbbreviation(first)}`;
    const lastLabel = `${dayNumber(last)} ${monthAbbreviation(last)} ${last.slice(0, 4)}`;
    return `${firstLabel} – ${lastLabel}`;
  }

  protected selectedDayLabel(): string {
    const selected = this.selectedDate();
    const name = dayName(selected);
    return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${dayNumber(selected)} ${monthAbbreviation(selected)}`;
  }
}
