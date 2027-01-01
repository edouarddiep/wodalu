import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Role } from '../../../core/auth/auth.model';
import { InviteService } from '../../../core/auth/invite.service';
import { Invite } from '../../../core/auth/invite.model';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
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
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

  protected readonly members = signal<Member[]>([]);
  protected readonly staff = computed(() => this.members().filter((m) => m.role === 'ADMIN' || m.role === 'COACH'));
  protected readonly editingId = signal<number | null>(null);
  protected readonly editRole = signal<Role>('COACH');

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
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
  }

  protected async saveRole(member: Member): Promise<void> {
    const newRole = this.editRole();
    if (newRole !== member.role) {
      const confirmed = await this.confirmDialogService.confirm({
        title: 'Changer le rôle de ce compte ?',
        message: `${member.displayName} passera de ${member.role === 'ADMIN' ? 'Admin' : 'Coach'} à ${newRole === 'ADMIN' ? 'Admin' : 'Coach'}.`,
        confirmLabel: 'Changer le rôle',
      });
      if (!confirmed) {
        return;
      }
    }
    this.memberService.changeRole(member.id, newRole).subscribe({
      next: () => {
        this.toastService.success('Rôle mis à jour.');
        this.editingId.set(null);
        this.load();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected async toggleActive(member: Member): Promise<void> {
    if (member.active) {
      const confirmed = await this.confirmDialogService.confirm({
        title: 'Désactiver ce compte ?',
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
        this.toastService.success(member.active ? 'Compte désactivé.' : 'Compte réactivé.');
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected createInvite(): void {
    this.creatingInvite.set(true);
    this.createdInvite.set(null);
    this.inviteService.create({ expiresInHours: 72, maxUses: 1, role: this.inviteRole() }).subscribe({
      next: (invite) => {
        this.creatingInvite.set(false);
        this.createdInvite.set(invite);
      },
      error: (error: unknown) => {
        this.creatingInvite.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }
}
