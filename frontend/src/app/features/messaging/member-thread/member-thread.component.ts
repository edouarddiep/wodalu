import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Message } from '../../../core/messaging/messaging.model';
import { MessagingService } from '../../../core/messaging/messaging.service';
import { formatTime } from '../../../core/common/date-format.util';
import { EmptyStateComponent } from '../../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-member-thread',
  standalone: true,
  imports: [FormsModule, RouterLink, EmptyStateComponent],
  templateUrl: './member-thread.component.html',
  styleUrl: './member-thread.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberThreadComponent {
  private readonly messagingService = inject(MessagingService);
  private readonly route = inject(ActivatedRoute);

  protected readonly messages = signal<Message[] | null>(null);
  protected readonly draft = signal('');
  protected readonly sending = signal(false);
  protected readonly formatTime = formatTime;

  constructor() {
    const prefill = this.route.snapshot.queryParamMap.get('prefill');
    if (prefill) {
      this.draft.set(prefill);
    }
    this.load();
  }

  private load(): void {
    this.messagingService.myThread().subscribe((messages) => this.messages.set(messages));
  }

  protected send(): void {
    const body = this.draft().trim();
    if (!body) {
      return;
    }
    this.sending.set(true);
    this.messagingService.sendAsMember(body).subscribe({
      next: (message) => {
        this.sending.set(false);
        this.draft.set('');
        this.messages.update((current) => [...(current ?? []), message]);
      },
      error: () => this.sending.set(false),
    });
  }
}
