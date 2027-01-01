import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { dayName, formatDisplayDate } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { initialsOf } from '../../../core/common/initials.util';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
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
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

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
        this.error.set('Impossible de charger cette classe');
      },
    });
  }

  protected pageTitle(): string {
    const slot = this.slot();
    return slot ? this.formatDisplayDate(slot.date) : 'Classe';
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
    this.router.navigate(['/members', userId], {
      queryParams: {
        from: `/planning/session/${this.slotId}`,
        fromLabel: this.pageTitle(),
        ctx: `Classe du ${this.pageTitle()}`,
      },
    });
  }

  protected async reserve(): Promise<void> {
    const slot = this.slot();
    if (!slot) {
      return;
    }
    const waitlist = slot.bookedCount >= slot.capacity;
    const confirmed = await this.confirmDialogService.confirm({
      title: waitlist ? "Rejoindre la liste d'attente ?" : 'Confirmer la réservation ?',
      message: `${slot.title} · ${this.dayLabel()} à ${this.timeRange()}`,
      confirmLabel: waitlist ? "Rejoindre la liste d'attente" : 'Réserver',
    });
    if (!confirmed) {
      return;
    }
    this.planningService.book(this.slotId).subscribe({
      next: () => {
        this.load();
        this.toastService.success(waitlist ? "Inscription en liste d'attente confirmée." : 'Réservation confirmée.');
      },
      error: (err: unknown) => this.toastService.error(toErrorMessage(err)),
    });
  }

  protected async cancel(): Promise<void> {
    const slot = this.slot();
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Annuler cette réservation ?',
      message: slot ? `${slot.title} · ${this.dayLabel()} à ${this.timeRange()}` : 'Cette réservation sera annulée.',
      confirmLabel: 'Annuler la réservation',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.planningService.cancelBooking(this.slotId).subscribe({
      next: () => {
        this.load();
        this.toastService.success('Réservation annulée.');
      },
      error: (err: unknown) => this.toastService.error(toErrorMessage(err)),
    });
  }
}
