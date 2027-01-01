import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BillingService } from '../../../core/billing/billing.service';
import { MemberSubscriptionSummary } from '../../../core/billing/billing.model';
import { InviteService } from '../../../core/auth/invite.service';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { initialsOf } from '../../../core/common/initials.util';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

interface MemberRow extends Member {
  planName: string | null;
  subscriptionStatus: MemberSubscriptionSummary['status'];
}

@Component({
  selector: 'app-members',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './members.component.html',
  styleUrl: './members.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MembersComponent {
  private readonly memberService = inject(MemberService);
  private readonly billingService = inject(BillingService);
  private readonly inviteService = inject(InviteService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

  protected readonly initialsOf = initialsOf;
  protected readonly members = signal<Member[]>([]);
  protected readonly subscriptionByUserId = signal<Map<number, MemberSubscriptionSummary>>(new Map());
  protected readonly search = signal('');
  protected readonly newMemberCode = signal<string | null>(null);

  protected readonly rows = computed<MemberRow[]>(() => {
    const subscriptions = this.subscriptionByUserId();
    return this.members().map((member) => {
      const subscription = subscriptions.get(member.id);
      return {
        ...member,
        planName: subscription?.planName ?? null,
        subscriptionStatus: subscription?.status ?? 'NONE',
      };
    });
  });

  protected readonly filteredMembers = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return this.rows();
    }
    return this.rows().filter(
      (member) =>
        member.displayName.toLowerCase().includes(query) || member.email.toLowerCase().includes(query),
    );
  });

  constructor() {
    this.load();
    this.billingService.membersSummary().subscribe((summaries) => {
      this.subscriptionByUserId.set(new Map(summaries.map((s) => [s.userId, s])));
    });
  }

  protected load(): void {
    this.memberService.list().subscribe((members) => this.members.set(members));
  }

  protected inviteNewMember(): void {
    this.newMemberCode.set(null);
    this.inviteService.create({ expiresInHours: 72, maxUses: 1, role: 'MEMBER' }).subscribe({
      next: (invite) => this.newMemberCode.set(invite.code),
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected async toggleActive(member: Member): Promise<void> {
    if (member.active) {
      const confirmed = await this.confirmDialogService.confirm({
        title: 'Désactiver ce membre ?',
        message: `${member.displayName} ne pourra plus se connecter tant que son compte n'est pas réactivé.`,
        confirmLabel: 'Désactiver',
        danger: true,
      });
      if (!confirmed) {
        return;
      }
    }
    this.memberService.setActive(member.id, !member.active).subscribe({
      next: () => {
        this.load();
        this.toastService.success(member.active ? 'Membre désactivé.' : 'Membre réactivé.');
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }
}
