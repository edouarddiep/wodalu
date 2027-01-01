import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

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

  protected readonly currentUser = this.authService.currentUser;
}
