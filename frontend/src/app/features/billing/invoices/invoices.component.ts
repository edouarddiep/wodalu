import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Invoice } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatDisplayDate, formatDisplayInstant } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { formatChf } from '../../../core/common/money.util';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';
import { ToastService } from '../../../core/ui/toast/toast.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [RouterLink, EmptyStateComponent],
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoicesComponent {
  private readonly billingService = inject(BillingService);
  private readonly toastService = inject(ToastService);

  protected readonly invoices = signal<Invoice[] | null>(null);
  protected readonly paymentEnabled = signal(false);
  protected readonly payingId = signal<number | null>(null);
  protected readonly formatChf = formatChf;
  protected readonly formatDisplayInstant = formatDisplayInstant;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly totalDueCentimes = computed(
    () => this.invoices()?.filter((invoice) => invoice.status === 'ISSUED')
      .reduce((sum, invoice) => sum + invoice.priceCentimes, 0) ?? 0,
  );

  constructor() {
    this.billingService.myInvoices().subscribe((invoices) => this.invoices.set(invoices));
    this.billingService.paymentStatus().subscribe((status) => this.paymentEnabled.set(status.enabled));
  }

  protected downloadPdf(invoice: Invoice): void {
    this.billingService.downloadInvoicePdf(invoice.id).subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoice.invoiceNumber}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  protected pay(invoice: Invoice): void {
    this.payingId.set(invoice.id);
    this.billingService.checkout(invoice.id).subscribe({
      next: (session) => {
        window.location.href = session.url;
      },
      error: (error: unknown) => {
        this.payingId.set(null);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }
}
