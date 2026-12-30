import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BlockedMember } from '../../core/social/social.model';
import { SocialService } from '../../core/social/social.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-blocked-members',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './blocked-members.component.html',
  styleUrl: './blocked-members.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockedMembersComponent {
  private readonly socialService = inject(SocialService);

  protected readonly blocked = signal<BlockedMember[]>([]);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.socialService.blockedMembers().subscribe((members) => this.blocked.set(members));
  }

  protected unblock(member: BlockedMember): void {
    this.socialService.unblock(member.userId).subscribe(() => this.load());
  }
}
