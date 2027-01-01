import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminInvoice } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatDisplayInstant } from '../../../core/common/date-format.util';
import { formatChf } from '../../../core/common/money.util';

@Component({
  selector: 'app-club-invoices',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './club-invoices.component.html',
  styleUrl: './club-invoices.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClubInvoicesComponent {
  private readonly billingService = inject(BillingService);

  protected readonly invoices = signal<AdminInvoice[]>([]);
  protected readonly formatDisplayInstant = formatDisplayInstant;
  protected readonly formatChf = formatChf;

  constructor() {
    this.billingService.allInvoices().subscribe((invoices) => this.invoices.set(invoices));
  }
}
