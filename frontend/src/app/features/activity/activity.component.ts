import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './activity.component.html',
  styleUrl: './activity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityComponent {}
