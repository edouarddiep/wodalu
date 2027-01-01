import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BoxService } from '../../core/box/box.service';
import { addMinutes, dayName, dayNumber, monthAbbreviation } from '../../core/common/date-format.util';
import { initialsOf } from '../../core/common/initials.util';
import { MyBooking } from '../../core/planning/planning.model';
import { PlanningService } from '../../core/planning/planning.service';
import { CLASS_TYPE_LABELS } from '../../core/planning/class-type.util';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-planning',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink],
  templateUrl: './planning.component.html',
  styleUrl: './planning.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanningComponent {
  private readonly planningService = inject(PlanningService);
  private readonly boxService = inject(BoxService);

  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly bookings = signal<MyBooking[]>([]);
  protected readonly boxName = signal('');

  protected readonly dayNumber = dayNumber;
  protected readonly monthAbbreviation = monthAbbreviation;
  protected readonly initialsOf = initialsOf;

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
        this.bookings.set(bookings.filter((b) => !this.isPast(b)).sort(sortByDateTime));
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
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

  private isPast(booking: MyBooking): boolean {
    return new Date(`${booking.date}T${booking.startTime}`).getTime() < Date.now();
  }
}

function sortByDateTime(a: MyBooking, b: MyBooking): number {
  return `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`);
}
