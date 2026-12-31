import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConversationSummary } from '../../../core/messaging/messaging.model';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { formatDisplayInstant, formatTime } from '../../../core/common/date-format.util';
import { initialsOf } from '../../../core/common/initials.util';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [RouterLink, EmptyStateComponent],
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InboxComponent {
  private readonly messagingService = inject(MessagingService);

  protected readonly conversations = signal<ConversationSummary[] | null>(null);
  protected readonly initialsOf = initialsOf;
  protected readonly formatDisplayInstant = formatDisplayInstant;
  protected readonly formatTime = formatTime;

  constructor() {
    this.messagingService.inbox().subscribe((conversations) => this.conversations.set(conversations));
  }
}
