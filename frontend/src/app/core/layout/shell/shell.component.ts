import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { initialsOf } from '../../common/initials.util';

interface TabLink {
  path: string;
  label: string;
  icon: 'calendar' | 'chart' | 'person';
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent {
  private readonly authService = inject(AuthService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly initialsOf = initialsOf;

  protected readonly staffViewLabel = computed(() => (this.currentUser()?.role === 'ADMIN' ? 'Vue admin' : 'Vue coach'));
  protected readonly canAccessStaff = computed(() => {
    const role = this.currentUser()?.role;
    return role === 'ADMIN' || role === 'COACH';
  });

  protected readonly tabs: TabLink[] = [
    { path: 'planning', label: 'Accueil', icon: 'calendar' },
    { path: 'scores', label: 'Scores', icon: 'chart' },
    { path: 'profile', label: 'Profil', icon: 'person' },
  ];
}
