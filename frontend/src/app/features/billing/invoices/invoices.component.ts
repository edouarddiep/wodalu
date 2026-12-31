import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Invoice } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { formatDisplayDate, formatDisplayInstant } from '../../../core/common/date-format.util';
import { formatChf } from '../../../core/common/money.util';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';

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

  protected readonly invoices = signal<Invoice[] | null>(null);
  protected readonly paymentEnabled = signal(false);
  protected readonly payingId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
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
    this.errorMessage.set(null);
    this.billingService.checkout(invoice.id).subscribe({
      next: (session) => {
        window.location.href = session.url;
      },
      error: (error: unknown) => {
        this.payingId.set(null);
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
