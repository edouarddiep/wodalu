import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { benchmarkIconKey } from '../../core/common/benchmark-icon.util';
import { dayNumber, monthAbbreviation } from '../../core/common/date-format.util';
import { movementIconKey } from '../../core/common/movement-icon.util';
import { PublicProfile } from '../../core/profile/public-profile.model';
import { PublicProfileService } from '../../core/profile/public-profile.service';
import { formatScoreValue } from '../../core/score/score-format.util';

const CARD_COLORS = ['card--rose', 'card--amber', 'card--mint', 'card--violet', 'card--sky'];

@Component({
  selector: 'app-score-history',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './score-history.component.html',
  styleUrl: './score-history.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScoreHistoryComponent {
  private readonly authService = inject(AuthService);
  private readonly publicProfileService = inject(PublicProfileService);

  protected readonly loading = signal(true);
  protected readonly performance = signal<PublicProfile | null>(null);
  protected readonly formatScoreValue = formatScoreValue;
  protected readonly movementIconKey = movementIconKey;
  protected readonly benchmarkIconKey = benchmarkIconKey;

  constructor() {
    const user = this.authService.currentUser();
    if (user) {
      this.publicProfileService.get(user.id).subscribe((profile) => {
        this.loading.set(false);
        this.performance.set(profile);
      });
    }
  }

  protected cardColor(index: number): string {
    return CARD_COLORS[index % CARD_COLORS.length];
  }

  protected shortDate(iso: string): string {
    return `${Number(dayNumber(iso))} ${monthAbbreviation(iso)}`;
  }
}
