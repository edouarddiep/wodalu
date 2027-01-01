import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MemberSubscriptionSummary } from '../../../core/billing/billing.model';
import { BillingService } from '../../../core/billing/billing.service';
import { initialsOf } from '../../../core/common/initials.util';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

interface SubscriptionRow {
  member: Member;
  planName: string | null;
  status: MemberSubscriptionSummary['status'];
}

@Component({
  selector: 'app-club-subscriptions',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './club-subscriptions.component.html',
  styleUrl: './club-subscriptions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClubSubscriptionsComponent {
  private readonly memberService = inject(MemberService);
  private readonly billingService = inject(BillingService);

  protected readonly initialsOf = initialsOf;
  private readonly members = signal<Member[]>([]);
  private readonly summaries = signal<MemberSubscriptionSummary[]>([]);

  protected readonly rows = computed<SubscriptionRow[]>(() => {
    const summaryByUserId = new Map(this.summaries().map((s) => [s.userId, s]));
    return this.members()
      .filter((m) => m.role === 'MEMBER')
      .map((member) => {
        const summary = summaryByUserId.get(member.id);
        return { member, planName: summary?.planName ?? null, status: summary?.status ?? 'NONE' };
      });
  });

  constructor() {
    this.memberService.list().subscribe((members) => this.members.set(members));
    this.billingService.membersSummary().subscribe((summaries) => this.summaries.set(summaries));
  }
}
