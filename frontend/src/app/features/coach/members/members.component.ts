import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BillingService } from '../../../core/billing/billing.service';
import { MemberSubscriptionSummary } from '../../../core/billing/billing.model';
import { InviteService } from '../../../core/auth/invite.service';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { initialsOf } from '../../../core/common/initials.util';
import { PublicProfile } from '../../../core/profile/public-profile.model';
import { PublicProfileService } from '../../../core/profile/public-profile.service';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

const RM_COLUMNS = [5, 3, 1];

interface MemberRow extends Member {
  planName: string | null;
  subscriptionStatus: MemberSubscriptionSummary['status'];
}

interface PrTableRow {
  movementName: string;
  values: (number | null)[];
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
  private readonly publicProfileService = inject(PublicProfileService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);
  private readonly authService = inject(AuthService);

  protected readonly initialsOf = initialsOf;
  protected readonly rmColumns = RM_COLUMNS;
  protected readonly isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  protected readonly members = signal<Member[]>([]);
  protected readonly subscriptionByUserId = signal<Map<number, MemberSubscriptionSummary>>(new Map());
  protected readonly search = signal('');
  protected readonly newMemberCode = signal<string | null>(null);

  protected readonly expandedMemberId = signal<number | null>(null);
  protected readonly profileByUserId = signal<Map<number, PublicProfile>>(new Map());
  protected readonly loadingProfileId = signal<number | null>(null);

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

  protected toggleExpanded(member: Member): void {
    if (this.expandedMemberId() === member.id) {
      this.expandedMemberId.set(null);
      return;
    }
    this.expandedMemberId.set(member.id);
    if (!this.profileByUserId().has(member.id)) {
      this.loadingProfileId.set(member.id);
      this.publicProfileService.get(member.id).subscribe({
        next: (profile) => {
          this.loadingProfileId.set(null);
          this.profileByUserId.update((map) => new Map(map).set(member.id, profile));
        },
        error: () => this.loadingProfileId.set(null),
      });
    }
  }

  protected prTable(memberId: number): PrTableRow[] {
    const profile = this.profileByUserId().get(memberId);
    if (!profile) {
      return [];
    }
    return profile.records.map((group) => ({
      movementName: group.movementName,
      values: RM_COLUMNS.map((reps) => group.reps.find((r) => r.reps === reps)?.loadKg ?? null),
    }));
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
