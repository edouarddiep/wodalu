import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface TabLink {
  path: string;
  label: string;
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
  protected readonly tabs: TabLink[] = [
    { path: 'today', label: 'Aujourd’hui' },
    { path: 'planning', label: 'Planning' },
    { path: 'activity', label: 'Activité' },
    { path: 'profile', label: 'Profil' },
  ];
}
