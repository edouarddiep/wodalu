import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { MySubscriptions, PaymentOption, SubscriptionPlan } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatDisplayDate } from '../../../core/common/date-format.util';
import { formatChf } from '../../../core/common/money.util';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

@Component({
  selector: 'app-member-billing',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './member-billing.component.html',
  styleUrl: './member-billing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberBillingComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly billingService = inject(BillingService);
  private readonly memberService = inject(MemberService);
  private readonly authService = inject(AuthService);

  protected readonly userId = Number(this.route.snapshot.paramMap.get('id'));
  protected readonly member = signal<Member | null>(null);
  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly subscriptions = signal<MySubscriptions | null>(null);
  protected readonly selectedPlanCode = signal<string | null>(null);
  protected readonly paymentOption = signal<PaymentOption>('MONTHLY');
  protected readonly saving = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly formatChf = formatChf;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly grantStart = signal('');
  protected readonly grantEnd = signal('');
  protected readonly grantReason = signal('');

  constructor() {
    this.memberService.list().subscribe((members) => {
      this.member.set(members.find((m) => m.id === this.userId) ?? null);
    });
    this.billingService.plans().subscribe((plans) => this.plans.set(plans));
    this.load();
  }

  protected selectedPlan(): SubscriptionPlan | undefined {
    return this.plans().find((p) => p.code === this.selectedPlanCode());
  }

  protected isAdmin(): boolean {
    return this.authService.currentUser()?.role === 'ADMIN';
  }

  protected grantAdminFree(): void {
    this.saving.set(true);
    this.message.set(null);
    this.errorMessage.set(null);
    this.billingService
      .adminGrant(this.userId, { startDate: this.grantStart(), endDate: this.grantEnd(), reason: this.grantReason() })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.message.set('Admin KŌA attribué.');
          this.grantStart.set('');
          this.grantEnd.set('');
          this.grantReason.set('');
          this.load();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.errorMessage.set(toErrorMessage(error));
        },
      });
  }

  protected load(): void {
    this.billingService.memberSubscriptions(this.userId).subscribe((subscriptions) => this.subscriptions.set(subscriptions));
  }

  protected subscribe(): void {
    const planCode = this.selectedPlanCode();
    if (!planCode) {
      return;
    }
    this.saving.set(true);
    this.message.set(null);
    this.errorMessage.set(null);
    this.billingService.subscribe(this.userId, { planCode, paymentOption: this.paymentOption() }).subscribe({
      next: () => {
        this.saving.set(false);
        this.message.set('Abonnement enregistré.');
        this.selectedPlanCode.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(toErrorMessage(error));
      },
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
