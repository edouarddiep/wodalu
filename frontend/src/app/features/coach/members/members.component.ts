import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BillingService } from '../../../core/billing/billing.service';
import { MemberSubscriptionSummary } from '../../../core/billing/billing.model';
import { InviteService } from '../../../core/auth/invite.service';
import { initialsOf } from '../../../core/common/initials.util';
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

  protected readonly initialsOf = initialsOf;
  protected readonly members = signal<Member[]>([]);
  protected readonly subscriptionByUserId = signal<Map<number, MemberSubscriptionSummary>>(new Map());
  protected readonly search = signal('');
  protected readonly errorMessage = signal<string | null>(null);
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
    this.errorMessage.set(null);
    this.newMemberCode.set(null);
    this.inviteService.create({ expiresInHours: 72, maxUses: 1, role: 'MEMBER' }).subscribe({
      next: (invite) => this.newMemberCode.set(invite.code),
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }

  protected toggleActive(member: Member): void {
    this.errorMessage.set(null);
    this.memberService.setActive(member.id, !member.active).subscribe({
      next: () => this.load(),
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
