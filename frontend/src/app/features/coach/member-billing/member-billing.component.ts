import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { MySubscriptions, PaymentOption, SubscriptionPlan } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatDisplayDate } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { formatChf } from '../../../core/common/money.util';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

@Component({
  selector: 'app-member-billing',
  standalone: true,
  imports: [FormsModule, RouterLink, AutocompleteComponent],
  templateUrl: './member-billing.component.html',
  styleUrl: './member-billing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberBillingComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly billingService = inject(BillingService);
  private readonly memberService = inject(MemberService);
  private readonly authService = inject(AuthService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

  protected readonly userId = Number(this.route.snapshot.paramMap.get('id'));
  protected readonly member = signal<Member | null>(null);
  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly subscriptions = signal<MySubscriptions | null>(null);
  protected readonly selectedPlanCode = signal<string | null>(null);
  protected readonly paymentOption = signal<PaymentOption>('MONTHLY');
  protected readonly saving = signal(false);
  protected readonly formatChf = formatChf;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly grantStart = signal('');
  protected readonly grantEnd = signal('');
  protected readonly grantReason = signal('');

  protected readonly planOptions = computed(() =>
    this.plans()
      .filter((plan) => !plan.onRequest)
      .map((plan) => ({ id: plan.code, label: plan.name })),
  );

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

  protected async grantAdminFree(): Promise<void> {
    const member = this.member();
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Attribuer un accès Admin KŌA gratuit ?',
      message: `${member?.displayName ?? 'Ce membre'} obtiendra un accès gratuit du ${this.grantStart()} au ${this.grantEnd()}.`,
      confirmLabel: 'Attribuer',
    });
    if (!confirmed) {
      return;
    }
    this.saving.set(true);
    this.billingService
      .adminGrant(this.userId, { startDate: this.grantStart(), endDate: this.grantEnd(), reason: this.grantReason() })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.toastService.success('Admin KŌA attribué.');
          this.grantStart.set('');
          this.grantEnd.set('');
          this.grantReason.set('');
          this.load();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.toastService.error(toErrorMessage(error));
        },
      });
  }

  protected load(): void {
    this.billingService.memberSubscriptions(this.userId).subscribe((subscriptions) => this.subscriptions.set(subscriptions));
  }

  protected async subscribe(): Promise<void> {
    const planCode = this.selectedPlanCode();
    if (!planCode) {
      return;
    }
    const member = this.member();
    const plan = this.selectedPlan();
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Enregistrer cet abonnement ?',
      message: `${plan?.name ?? planCode} pour ${member?.displayName ?? 'ce membre'}.`,
      confirmLabel: 'Enregistrer',
    });
    if (!confirmed) {
      return;
    }
    this.saving.set(true);
    this.billingService.subscribe(this.userId, { planCode, paymentOption: this.paymentOption() }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toastService.success('Abonnement enregistré.');
        this.selectedPlanCode.set(null);
        this.load();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }
}
