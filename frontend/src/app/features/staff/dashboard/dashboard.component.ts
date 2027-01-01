import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { formatDisplayDate, toIsoDate } from '../../../core/common/date-format.util';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { PlanningService } from '../../../core/planning/planning.service';
import { CLASS_TYPE_LABELS } from '../../../core/planning/class-type.util';
import { Slot } from '../../../core/planning/planning.model';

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

  protected readonly currentUser = this.authService.currentUser;
  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly today = toIsoDate(new Date());

  protected readonly todaySlots = signal<Slot[]>([]);
  protected readonly unreadMessages = signal(0);

  constructor() {
    this.planningService.listSlots(this.today, this.today).subscribe((slots) => this.todaySlots.set(slots));
    if (this.currentUser()?.role === 'ADMIN' || this.currentUser()?.role === 'COACH') {
      this.messagingService
        .inbox()
        .subscribe((conversations) =>
          this.unreadMessages.set(conversations.reduce((sum, c) => sum + c.unreadCount, 0)),
        );
    }
  }

  protected bookedTotal(): number {
    return this.todaySlots().reduce((sum, slot) => sum + slot.bookedCount, 0);
  }

  protected capacityTotal(): number {
    return this.todaySlots().reduce((sum, slot) => sum + slot.capacity, 0);
  }
}
