import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MySubscriptions, SubscriptionPlan } from '../../core/billing/billing.model';
import { BillingService } from '../../core/billing/billing.service';
import { benchmarkIconKey } from '../../core/common/benchmark-icon.util';
import { formatChf } from '../../core/common/money.util';
import { formatDisplayDate } from '../../core/common/date-format.util';
import { initialsOf } from '../../core/common/initials.util';
import { movementIconKey } from '../../core/common/movement-icon.util';
import { PdfImportService } from '../../core/pdfimport/pdfimport.service';
import { PublicProfile } from '../../core/profile/public-profile.model';
import { PublicProfileService } from '../../core/profile/public-profile.service';
import { formatScoreValue } from '../../core/score/score-format.util';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';
import { UserProfileService } from '../../core/user/user-profile.service';

const CARD_COLORS = ['card--rose', 'card--amber', 'card--mint', 'card--violet', 'card--sky'];

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [EmptyStateComponent, RouterLink, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  private readonly authService = inject(AuthService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly publicProfileService = inject(PublicProfileService);
  private readonly billingService = inject(BillingService);
  private readonly pdfImportService = inject(PdfImportService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly message = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly performance = signal<PublicProfile | null>(null);
  protected readonly subscriptions = signal<MySubscriptions | null>(null);
  protected readonly ptPlans = signal<SubscriptionPlan[]>([]);
  protected readonly pdfImportEnabled = signal(false);
  protected readonly initialsOf = initialsOf;
  protected readonly formatScoreValue = formatScoreValue;
  protected readonly formatChf = formatChf;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly movementIconKey = movementIconKey;
  protected readonly benchmarkIconKey = benchmarkIconKey;

  protected readonly editForm: FormGroup = this.fb.group({
    displayName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
  });

  constructor() {
    const user = this.currentUser();
    if (user) {
      this.publicProfileService.get(user.id).subscribe((profile) => this.performance.set(profile));
      this.billingService.mySubscriptions().subscribe((subscriptions) => this.subscriptions.set(subscriptions));
      this.billingService.plans().subscribe((plans) => this.ptPlans.set(plans.filter((plan) => plan.onRequest)));
      if (user.role === 'ADMIN' || user.role === 'COACH') {
        this.pdfImportService.status().subscribe({
          next: (status) => this.pdfImportEnabled.set(status.enabled),
          error: () => this.pdfImportEnabled.set(false),
        });
      }
    }
  }

  protected startEdit(): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }
    this.editForm.setValue({ displayName: user.displayName, email: user.email, phone: user.phone ?? '' });
    this.editing.set(true);
    this.message.set(null);
    this.errorMessage.set(null);
  }

  protected cancelEdit(): void {
    this.editing.set(false);
  }

  protected saveProfile(): void {
    if (this.editForm.invalid) {
      return;
    }
    this.saving.set(true);
    this.errorMessage.set(null);
    this.userProfileService.updateProfile(this.editForm.getRawValue()).subscribe({
      next: (user) => {
        this.saving.set(false);
        this.editing.set(false);
        this.message.set('Profil mis à jour.');
        this.authService.setCurrentUser(user);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.errorMessage.set(toErrorMessage(error));
      },
    });
  }

  protected onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    this.userProfileService.uploadAvatar(file).subscribe({
      next: (user) => {
        this.message.set('Photo mise à jour.');
        this.authService.setCurrentUser(user);
      },
      error: (error: unknown) => this.errorMessage.set(toErrorMessage(error)),
      complete: () => {
        input.value = '';
      },
    });
  }

  protected cardColor(index: number): string {
    return CARD_COLORS[index % CARD_COLORS.length];
  }

  protected logout(): void {
    this.authService.logout().subscribe({
      complete: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}

function toErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.error?.detail) {
    return error.error.detail;
  }
  return 'Une erreur est survenue';
}
