import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { formatDisplayDate } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { initialsOf } from '../../../core/common/initials.util';
import { CLASS_TYPE_LABELS, CLASS_TYPE_OPTIONS } from '../../../core/planning/class-type.util';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';
import { Slot } from '../../../core/planning/planning.model';
import { PlanningService } from '../../../core/planning/planning.service';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';
import { Member } from '../../../core/user/member.model';
import { MemberService } from '../../../core/user/member.service';

type AddMode = 'member' | 'guest';

@Component({
  selector: 'app-class-detail',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink, AutocompleteComponent],
  templateUrl: './class-detail.component.html',
  styleUrl: './class-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly planningService = inject(PlanningService);
  private readonly memberService = inject(MemberService);
  private readonly authService = inject(AuthService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

  private readonly slotId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly classTypeOptions = CLASS_TYPE_OPTIONS;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly initialsOf = initialsOf;

  protected readonly slot = signal<Slot | null>(null);
  protected readonly loading = signal(true);

  protected readonly addParticipantOpen = signal(false);
  protected readonly addMode = signal<AddMode>('member');
  protected readonly memberSearch = signal('');
  protected readonly allMembers = signal<Member[]>([]);
  protected readonly selectedMemberId = signal<number | null>(null);
  protected readonly guestFirstName = signal('');
  protected readonly guestLastName = signal('');
  protected readonly adding = signal(false);

  protected readonly editOpen = signal(false);
  protected readonly editForm: FormGroup = this.fb.group({
    title: ['', Validators.required],
    type: ['CROSSFIT_WOD', Validators.required],
    durationMinutes: [60, Validators.required],
    capacity: [12, Validators.required],
    coachName: [''],
  });

  protected readonly memberSuggestions = computed(() => {
    const query = this.memberSearch().trim().toLowerCase();
    const bookedUserIds = new Set(
      (this.slot()?.attendees ?? []).filter((a) => !a.guest).map((a) => a.userId),
    );
    const candidates = this.allMembers().filter((m) => !bookedUserIds.has(m.id));
    if (!query) {
      return candidates.slice(0, 8);
    }
    return candidates.filter((m) => m.displayName.toLowerCase().includes(query)).slice(0, 8);
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.planningService.getSlot(this.slotId).subscribe({
      next: (slot) => {
        this.loading.set(false);
        this.slot.set(slot);
      },
      error: () => this.loading.set(false),
    });
  }

  protected timeRange(): string {
    const slot = this.slot();
    if (!slot) {
      return '';
    }
    const [h, m] = slot.startTime.slice(0, 5).split(':').map(Number);
    const total = h * 60 + m + slot.durationMinutes;
    const endH = Math.floor((total % 1440) / 60).toString().padStart(2, '0');
    const endM = (total % 60).toString().padStart(2, '0');
    return `${slot.startTime.slice(0, 5)} – ${endH}:${endM}`;
  }

  protected messageMember(userId: number): void {
    this.router.navigate(['/staff/messages', userId]);
  }

  protected toggleAddParticipant(): void {
    this.addParticipantOpen.update((open) => !open);
    if (this.addParticipantOpen() && this.allMembers().length === 0) {
      this.memberService.list().subscribe((members) => this.allMembers.set(members.filter((m) => m.active)));
    }
  }

  protected selectMember(id: number): void {
    this.selectedMemberId.set(id);
    this.memberSearch.set(this.allMembers().find((m) => m.id === id)?.displayName ?? '');
  }

  protected onMemberSearchChange(value: string): void {
    this.memberSearch.set(value);
    this.selectedMemberId.set(null);
  }

  protected bookSelectedMember(): void {
    const memberId = this.selectedMemberId();
    if (!memberId) {
      return;
    }
    this.adding.set(true);
    this.planningService.bookMember(this.slotId, memberId).subscribe({
      next: () => {
        this.adding.set(false);
        this.memberSearch.set('');
        this.selectedMemberId.set(null);
        this.toastService.success('Participant ajouté.');
        this.load();
      },
      error: (error: unknown) => {
        this.adding.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }

  protected addGuestDropIn(): void {
    if (!this.guestFirstName().trim() || !this.guestLastName().trim()) {
      return;
    }
    this.adding.set(true);
    this.planningService.addGuest(this.slotId, this.guestFirstName(), this.guestLastName()).subscribe({
      next: () => {
        this.adding.set(false);
        this.guestFirstName.set('');
        this.guestLastName.set('');
        this.toastService.success('Invité ajouté.');
        this.load();
      },
      error: (error: unknown) => {
        this.adding.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }

  protected async removeAttendee(userId: number, displayName: string): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Retirer cet inscrit ?',
      message: `${displayName} sera désinscrit·e de cette classe.`,
      confirmLabel: 'Retirer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.planningService.cancelMemberBooking(this.slotId, userId).subscribe({
      next: () => {
        this.toastService.success('Inscrit retiré.');
        this.load();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected async removeGuestAttendee(bookingId: number, displayName: string): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Retirer cet invité ?',
      message: `${displayName} sera retiré·e de cette classe.`,
      confirmLabel: 'Retirer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.planningService.removeGuest(this.slotId, bookingId).subscribe({
      next: () => {
        this.toastService.success('Invité retiré.');
        this.load();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected toggleEdit(): void {
    const slot = this.slot();
    if (!slot) {
      return;
    }
    this.editForm.reset({
      title: slot.title,
      type: slot.type,
      durationMinutes: slot.durationMinutes,
      capacity: slot.capacity,
      coachName: slot.coachName ?? '',
    });
    this.editOpen.update((open) => !open);
  }

  protected saveEdit(): void {
    const raw = this.editForm.getRawValue();
    this.planningService
      .updateSlot(this.slotId, {
        durationMinutes: Number(raw.durationMinutes),
        capacity: Number(raw.capacity),
        title: raw.title,
        type: raw.type,
        coachName: raw.coachName || null,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Classe mise à jour.');
          this.editOpen.set(false);
          this.load();
        },
        error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
      });
  }

  protected async cancelClass(): Promise<void> {
    const slot = this.slot();
    if (!slot) {
      return;
    }
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Annuler cette classe ?',
      message: `${slot.title} · ${this.formatDisplayDate(slot.date)} à ${slot.startTime.slice(0, 5)} — les inscriptions seront libérées et les inscrits notifiés.`,
      confirmLabel: "Confirmer l'annulation",
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.planningService.cancelSlot(this.slotId).subscribe({
      next: () => {
        this.toastService.success('Classe annulée.');
        this.editOpen.set(false);
        this.load();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }
}
