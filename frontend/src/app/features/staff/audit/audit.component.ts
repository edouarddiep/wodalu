import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuditEvent } from '../../../core/audit/audit.model';
import { AuditService } from '../../../core/audit/audit.service';
import { formatDisplayInstant } from '../../../core/common/date-format.util';

const ACTION_LABELS: Record<string, string> = {
  TEAM_ROLE_CHANGED: "Changement de rôle",
  ADMIN_SUBSCRIPTION_GRANTED: "Attribution Admin KŌA",
  BOX_SETTINGS_UPDATED: "Modification des paramètres",
};

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditComponent {
  private readonly auditService = inject(AuditService);

  protected readonly events = signal<AuditEvent[]>([]);
  protected readonly page = signal(0);
  protected readonly totalPages = signal(0);
  protected readonly formatDisplayInstant = formatDisplayInstant;

  constructor() {
    this.load();
  }

  protected actionLabel(action: string): string {
    return ACTION_LABELS[action] ?? action;
  }

  protected load(): void {
    this.auditService.list(this.page()).subscribe((result) => {
      this.events.set(result.content);
      this.totalPages.set(result.totalPages);
    });
  }

  protected nextPage(): void {
    if (this.page() + 1 < this.totalPages()) {
      this.page.update((p) => p + 1);
      this.load();
    }
  }

  protected previousPage(): void {
    if (this.page() > 0) {
      this.page.update((p) => p - 1);
      this.load();
    }
  }
}
