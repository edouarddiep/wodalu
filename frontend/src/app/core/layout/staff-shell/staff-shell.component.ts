import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { initialsOf } from '../../common/initials.util';

interface StaffTabLink {
  path: string;
  label: string;
  icon: 'house' | 'calendar' | 'dumbbell' | 'users' | 'menu';
}

@Component({
  selector: 'app-staff-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './staff-shell.component.html',
  styleUrl: './staff-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaffShellComponent {
  private readonly authService = inject(AuthService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly initialsOf = initialsOf;

  protected readonly tabs: StaffTabLink[] = [
    { path: 'dashboard', label: 'Accueil', icon: 'house' },
    { path: 'planning', label: 'Planning', icon: 'calendar' },
    { path: 'wod', label: 'WOD', icon: 'dumbbell' },
    { path: 'members', label: 'Membres', icon: 'users' },
    { path: 'more', label: 'Plus', icon: 'menu' },
  ];
}
