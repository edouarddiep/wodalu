import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { MySubscriptions, SubscriptionPlan } from '../../core/billing/billing.model';
import { BillingService } from '../../core/billing/billing.service';
import { formatChf } from '../../core/common/money.util';
import { formatDisplayDate } from '../../core/common/date-format.util';
import { toErrorMessage } from '../../core/common/http-error.util';
import { initialsOf } from '../../core/common/initials.util';
import { ToastService } from '../../core/ui/toast/toast.service';
import { UserProfileService } from '../../core/user/user-profile.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent {
  private readonly authService = inject(AuthService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly billingService = inject(BillingService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly subscriptions = signal<MySubscriptions | null>(null);
  protected readonly plans = signal<SubscriptionPlan[]>([]);
  protected readonly initialsOf = initialsOf;
  protected readonly formatChf = formatChf;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly editForm: FormGroup = this.fb.group({
    displayName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
  });

  constructor() {
    const user = this.currentUser();
    if (user) {
      this.billingService.mySubscriptions().subscribe((subscriptions) => this.subscriptions.set(subscriptions));
      this.billingService.plans().subscribe((plans) => this.plans.set(plans));
    }
  }

  protected startEdit(): void {
    const user = this.currentUser();
    if (!user) {
      return;
    }
    this.editForm.setValue({ displayName: user.displayName, email: user.email, phone: user.phone ?? '' });
    this.editing.set(true);
  }

  protected cancelEdit(): void {
    this.editing.set(false);
  }

  protected saveProfile(): void {
    if (this.editForm.invalid) {
      return;
    }
    this.saving.set(true);
    this.userProfileService.updateProfile(this.editForm.getRawValue()).subscribe({
      next: (user) => {
        this.saving.set(false);
        this.editing.set(false);
        this.toastService.success('Profil mis à jour.');
        this.authService.setCurrentUser(user);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error));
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
        this.toastService.success('Photo mise à jour.');
        this.authService.setCurrentUser(user);
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
      complete: () => {
        input.value = '';
      },
    });
  }

  protected logout(): void {
    this.authService.logout().subscribe({
      complete: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
