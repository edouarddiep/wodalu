import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Role } from '../../../core/auth/auth.model';
import { InviteService } from '../../../core/auth/invite.service';
import { Invite } from '../../../core/auth/invite.model';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './team.component.html',
  styleUrl: './team.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamComponent {
  private readonly memberService = inject(MemberService);
  private readonly inviteService = inject(InviteService);

  protected readonly members = signal<Member[]>([]);
  protected readonly staff = computed(() => this.members().filter((m) => m.role === 'ADMIN' || m.role === 'COACH'));
  protected readonly editingId = signal<number | null>(null);
  protected readonly editRole = signal<Role>('COACH');
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly inviteRole = signal<Role>('COACH');
  protected readonly createdInvite = signal<Invite | null>(null);
  protected readonly creatingInvite = signal(false);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.memberService.list().subscribe((members) => this.members.set(members));
  }

  protected startEdit(member: Member): void {
    this.editingId.set(member.id);
    this.editRole.set(member.role);
    this.message.set(null);
    this.errorMessage.set(null);
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected saveRole(member: Member): void {
    this.memberService.changeRole(member.id, this.editRole()).subscribe({
      next: () => {
        this.message.set('Rôle mis à jour.');
        this.editingId.set(null);
        this.load();
      },
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }

  protected toggleActive(member: Member): void {
    this.memberService.setActive(member.id, !member.active).subscribe({
      next: () => this.load(),
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
    });
  }

  protected createInvite(): void {
    this.creatingInvite.set(true);
    this.errorMessage.set(null);
    this.createdInvite.set(null);
    this.inviteService.create({ expiresInHours: 72, maxUses: 1, role: this.inviteRole() }).subscribe({
      next: (invite) => {
        this.creatingInvite.set(false);
        this.createdInvite.set(invite);
      },
      error: (error: unknown) => {
        this.creatingInvite.set(false);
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
