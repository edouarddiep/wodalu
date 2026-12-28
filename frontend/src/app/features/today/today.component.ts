import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-today',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './today.component.html',
  styleUrl: './today.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TodayComponent {}
