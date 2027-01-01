import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { MessagingService } from '../../../core/messaging/messaging.service';

@Component({
  selector: 'app-staff-more',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './more.component.html',
  styleUrl: './more.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffMoreComponent {
  private readonly authService = inject(AuthService);
  private readonly messagingService = inject(MessagingService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly unreadMessages = signal(0);

  constructor() {
    this.messagingService
      .inbox()
      .subscribe((conversations) => this.unreadMessages.set(conversations.reduce((sum, c) => sum + c.unreadCount, 0)));
  }
}
