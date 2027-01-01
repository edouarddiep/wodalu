import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { dayName, formatDisplayDate } from '../../../core/common/date-format.util';
import { initialsOf } from '../../../core/common/initials.util';
import { Slot } from '../../../core/planning/planning.model';
import { PlanningService } from '../../../core/planning/planning.service';
import { CLASS_TYPE_LABELS } from '../../../core/planning/class-type.util';

@Component({
  selector: 'app-session-detail',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './session-detail.component.html',
  styleUrl: './session-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly planningService = inject(PlanningService);

  private readonly slotId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly slot = signal<Slot | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly initialsOf = initialsOf;
  protected readonly formatDisplayDate = formatDisplayDate;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.planningService.getSlot(this.slotId).subscribe({
      next: (slot) => {
        this.loading.set(false);
        this.slot.set(slot);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Impossible de charger cette séance');
      },
    });
  }

  protected dayLabel(): string {
    const slot = this.slot();
    if (!slot) {
      return '';
    }
    const name = dayName(slot.date);
    return `${name.charAt(0).toUpperCase() + name.slice(1)} ${formatDisplayDate(slot.date).slice(0, 5)}`;
  }

  protected timeRange(): string {
    const slot = this.slot();
    if (!slot) {
      return '';
    }
    const [h, m] = slot.startTime.slice(0, 5).split(':').map(Number);
    const total = h * 60 + m + slot.durationMinutes;
    const endH = Math.floor((total % 1440) / 60)
      .toString()
      .padStart(2, '0');
    const endM = (total % 60).toString().padStart(2, '0');
    return `${slot.startTime.slice(0, 5)} – ${endH}:${endM}`;
  }

  protected openProfile(userId: number): void {
    this.router.navigate(['/members', userId], { queryParams: { from: `/planning/session/${this.slotId}` } });
  }

  protected reserve(): void {
    this.error.set(null);
    this.planningService.book(this.slotId).subscribe({
      next: () => this.load(),
      error: (err: unknown) => this.error.set(toErrorMessage(err)),
    });
  }

  protected cancel(): void {
    this.error.set(null);
    this.planningService.cancelBooking(this.slotId).subscribe({
      next: () => this.load(),
      error: (err: unknown) => this.error.set(toErrorMessage(err)),
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
