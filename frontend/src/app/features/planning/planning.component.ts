import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-planning',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './planning.component.html',
  styleUrl: './planning.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanningComponent {}
