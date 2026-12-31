import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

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

  protected readonly members = signal<Member[]>([]);
  protected readonly search = signal('');
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly filteredMembers = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return this.members();
    }
    return this.members().filter(
      (member) =>
        member.displayName.toLowerCase().includes(query) || member.email.toLowerCase().includes(query),
    );
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.memberService.list().subscribe((members) => this.members.set(members));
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
