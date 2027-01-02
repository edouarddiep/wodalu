import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { Block } from '../../../core/program/program.model';
import { ScoreEntryComponent } from '../score-entry/score-entry.component';
import { LeaderboardComponent } from '../leaderboard/leaderboard.component';

const BLOCK_TYPE_LABELS: Record<Block['type'], string> = {
  WARMUP: 'Warm-up',
  STRENGTH_SKILL: 'Strength / Skill',
  WOD_METCON: 'WOD / Metcon',
  FINISHER: 'Finisher',
};

@Component({
  selector: 'app-block',
  standalone: true,
  imports: [ScoreEntryComponent, LeaderboardComponent],
  templateUrl: './block.component.html',
  styleUrl: './block.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlockComponent {
  readonly block = input.required<Block>();
  readonly day = input.required<string>();
  readonly isFuture = input<boolean>(false);

  protected readonly showScoreEntry = signal(false);
  protected readonly showLeaderboard = signal(false);

  protected get typeLabel(): string {
    return BLOCK_TYPE_LABELS[this.block().type];
  }

  protected toggleScoreEntry(): void {
    this.showScoreEntry.update((value) => !value);
  }

  protected toggleLeaderboard(): void {
    if (this.isFuture()) {
      return;
    }
    this.showLeaderboard.update((value) => !value);
  }
}
