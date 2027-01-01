import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PaymentOption, SubscriptionPlan } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatChf } from '../../../core/common/money.util';

@Component({
  selector: 'app-subscribe',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './subscribe.component.html',
  styleUrl: './subscribe.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SubscribeComponent {
  private readonly billingService = inject(BillingService);

  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly selectedPlanCode = signal<string | null>(null);
  protected readonly paymentOption = signal<PaymentOption>('MONTHLY');
  protected readonly paymentEnabled = signal(false);
  protected readonly confirming = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly registered = signal(false);
  protected readonly formatChf = formatChf;

  protected readonly selectedPlan = computed(() =>
    this.plans().find((plan) => plan.code === this.selectedPlanCode()),
  );

  protected readonly recapPrice = computed(() => {
    const plan = this.selectedPlan();
    if (!plan) {
      return null;
    }
    if (plan.nature === 'SINGLE') {
      return plan.upfrontPriceCentimes;
    }
    if (this.paymentOption() === 'UPFRONT' && plan.upfrontPriceCentimes != null) {
      return plan.upfrontPriceCentimes;
    }
    return plan.monthlyPriceCentimes;
  });

  constructor() {
    this.billingService.plans().subscribe((plans) => this.plans.set(plans.filter((plan) => !plan.onRequest)));
    this.billingService.paymentStatus().subscribe((status) => this.paymentEnabled.set(status.enabled));
  }

  protected selectPlan(code: string): void {
    this.selectedPlanCode.set(code);
    const plan = this.plans().find((p) => p.code === code);
    this.paymentOption.set(plan?.nature === 'SINGLE' ? 'UPFRONT' : 'MONTHLY');
    this.errorMessage.set(null);
  }

  protected confirm(): void {
    const planCode = this.selectedPlanCode();
    if (!planCode) {
      return;
    }
    this.confirming.set(true);
    this.errorMessage.set(null);
    this.billingService.subscribeMe({ planCode, paymentOption: this.paymentOption() }).subscribe({
      next: (result) => {
        if (this.paymentEnabled()) {
          this.billingService.checkout(result.invoiceId).subscribe({
            next: (session) => {
              window.location.href = session.url;
            },
            error: (error: unknown) => {
              this.confirming.set(false);
              this.errorMessage.set(toErrorMessage(error));
            },
          });
        } else {
          this.confirming.set(false);
          this.registered.set(true);
        }
      },
      error: (error: unknown) => {
        this.confirming.set(false);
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
