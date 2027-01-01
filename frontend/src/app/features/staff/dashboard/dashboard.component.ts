import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BillingService } from '../../../core/billing/billing.service';
import { BillingSummary } from '../../../core/billing/billing.model';
import { formatDisplayDate, addDays, toIsoDate } from '../../../core/common/date-format.util';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { PlanningService } from '../../../core/planning/planning.service';
import { CLASS_TYPE_LABELS } from '../../../core/planning/class-type.util';
import { Slot } from '../../../core/planning/planning.model';
import { ProgramService } from '../../../core/program/program.service';
import { DayStatus } from '../../../core/program/program.model';

@Component({
  selector: 'app-staff-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffDashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly planningService = inject(PlanningService);
  private readonly messagingService = inject(MessagingService);
  private readonly billingService = inject(BillingService);
  private readonly programService = inject(ProgramService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly today = toIsoDate(new Date());

  protected readonly todaySlots = signal<Slot[]>([]);
  protected readonly unreadMessages = signal(0);
  protected readonly billingSummary = signal<BillingSummary | null>(null);
  protected readonly weekStatuses = signal<DayStatus[]>([]);
  protected readonly weekSlots = signal<Slot[]>([]);

  protected readonly draftCount = computed(() => this.weekStatuses().filter((s) => s.draftWithContent).length);
  protected readonly cancelledSlotsCount = computed(() => this.weekSlots().filter((s) => s.cancelled).length);

  constructor() {
    this.planningService.listSlots(this.today, this.today).subscribe((slots) => this.todaySlots.set(slots));

    const weekEnd = addDays(this.today, 6);
    this.planningService.listSlots(this.today, weekEnd).subscribe((slots) => this.weekSlots.set(slots));
    this.programService.weekStatus(this.today, weekEnd).subscribe((statuses) => this.weekStatuses.set(statuses));

    if (this.currentUser()?.role === 'ADMIN' || this.currentUser()?.role === 'COACH') {
      this.messagingService
        .inbox()
        .subscribe((conversations) =>
          this.unreadMessages.set(conversations.reduce((sum, c) => sum + c.unreadCount, 0)),
        );
      this.billingService.summary().subscribe((summary) => this.billingSummary.set(summary));
    }
  }

  protected bookedTotal(): number {
    return this.todaySlots().reduce((sum, slot) => sum + slot.bookedCount, 0);
  }

  protected capacityTotal(): number {
    return this.todaySlots().reduce((sum, slot) => sum + slot.capacity, 0);
  }
}
