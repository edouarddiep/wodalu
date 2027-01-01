import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { formatScoreValue } from '../../core/score/score-format.util';
import { PublicProfile } from '../../core/profile/public-profile.model';
import { PublicProfileService } from '../../core/profile/public-profile.service';
import { initialsOf } from '../../core/common/initials.util';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

const CARD_COLORS = ['card--rose', 'card--amber', 'card--mint', 'card--violet', 'card--sky'];

@Component({
  selector: 'app-public-profile',
  standalone: true,
  imports: [RouterLink, EmptyStateComponent],
  templateUrl: './public-profile.component.html',
  styleUrl: './public-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly publicProfileService = inject(PublicProfileService);

  protected readonly profile = signal<PublicProfile | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly initialsOf = initialsOf;
  protected readonly formatScoreValue = formatScoreValue;
  protected readonly backTo = this.route.snapshot.queryParamMap.get('from') ?? '/planning';
  protected readonly backLabel = this.route.snapshot.queryParamMap.get('fromLabel') ?? 'Accueil';
  protected readonly pageTitle = this.route.snapshot.queryParamMap.get('ctx') ?? 'Profil';

  constructor() {
    const userId = Number(this.route.snapshot.paramMap.get('id'));
    this.publicProfileService.get(userId).subscribe({
      next: (profile) => {
        this.loading.set(false);
        this.profile.set(profile);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  protected cardColor(index: number): string {
    return CARD_COLORS[index % CARD_COLORS.length];
  }
}
