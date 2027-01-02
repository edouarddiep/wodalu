import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { addDays, formatDisplayDate, mondayOf, toIsoDate } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { DayStripComponent, DayStripDay } from '../../../core/layout/day-strip/day-strip.component';
import { ToastService } from '../../../core/ui/toast/toast.service';
import { PlanningService } from '../../../core/planning/planning.service';
import { ClassTemplate, Slot } from '../../../core/planning/planning.model';
import { CLASS_TYPE_CATEGORIES, CLASS_TYPE_LABELS, CLASS_TYPE_OPTIONS } from '../../../core/planning/class-type.util';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';

const TODAY_ISO = toIsoDate(new Date());

const DAYS = [
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
  { value: 6, label: 'Samedi' },
  { value: 7, label: 'Dimanche' },
];

@Component({
  selector: 'app-planning-admin',
  standalone: true,
  imports: [ReactiveFormsModule, DayStripComponent, AutocompleteComponent],
  templateUrl: './planning-admin.component.html',
  styleUrl: './planning-admin.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanningAdminComponent {
  private readonly fb = inject(FormBuilder);
  private readonly planningService = inject(PlanningService);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly isAdmin = computed(() => this.authService.currentUser()?.role === 'ADMIN');
  protected readonly dayOptions = DAYS.map((d) => ({ id: d.value, label: d.label }));
  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly classTypeOptions = CLASS_TYPE_OPTIONS;
  protected readonly classTypeCategories = CLASS_TYPE_CATEGORIES;
  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly slots = signal<Slot[]>([]);
  protected readonly settingsOpen = signal(false);
  protected readonly showNewSlotForm = signal(false);

  protected readonly templates: FormArray = this.fb.array([]);
  protected readonly newTemplate: FormGroup = this.buildTemplateGroup();

  protected readonly weekStart = signal(mondayOf(TODAY_ISO));
  protected readonly selectedDate = signal(TODAY_ISO);
  protected readonly todayIso = TODAY_ISO;

  protected readonly generateForm: FormGroup = this.fb.group({
    from: [TODAY_ISO, Validators.required],
    to: [addDays(TODAY_ISO, 6), Validators.required],
  });

  protected readonly newSlot: FormGroup = this.fb.group({
    date: [TODAY_ISO, Validators.required],
    startTime: ['18:00', Validators.required],
    durationMinutes: [60, Validators.required],
    capacity: [12, Validators.required],
    title: ['', Validators.required],
    type: ['CROSSFIT_WOD', Validators.required],
    coachName: [''],
  });

  protected readonly dayStripDays = computed<DayStripDay[]>(() => {
    const start = this.weekStart();
    const slotDates = new Set(this.slots().map((slot) => slot.date));
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      return { date, hasEvents: slotDates.has(date) };
    });
  });

  protected readonly daySlots = computed(() =>
    this.slots()
      .filter((slot) => slot.date === this.selectedDate())
      .sort((a, b) => a.startTime.localeCompare(b.startTime)),
  );

  constructor() {
    this.loadTemplates();
    this.loadSlots();
  }

  protected onWeekDelta(delta: number): void {
    this.weekStart.update((start) => addDays(start, delta * 7));
    this.loadSlots();
  }

  protected selectDay(date: string): void {
    this.selectedDate.set(date);
  }

  protected backToToday(): void {
    this.weekStart.set(mondayOf(TODAY_ISO));
    this.selectedDate.set(TODAY_ISO);
    this.loadSlots();
  }

  protected openSlot(slot: Slot): void {
    this.router.navigate(['/staff/planning', slot.id]);
  }

  protected openNewSlotForm(): void {
    this.newSlot.patchValue({ date: this.selectedDate() });
    this.showNewSlotForm.set(true);
  }

  protected templateGroupAt(index: number): FormGroup {
    return this.templates.at(index) as FormGroup;
  }

  protected loadTemplates(): void {
    this.planningService.listTemplates().subscribe((templates) => {
      this.templates.clear();
      templates.forEach((template) => this.templates.push(this.buildTemplateGroup(template)));
    });
  }

  protected saveTemplate(index: number): void {
    const group = this.templateGroupAt(index);
    const raw = group.getRawValue();
    const request = {
      dayOfWeek: Number(raw.dayOfWeek),
      startTime: raw.startTime,
      durationMinutes: Number(raw.durationMinutes),
      capacity: Number(raw.capacity),
      title: raw.title,
      type: raw.type,
      coachName: raw.coachName || null,
      active: raw.active,
    };
    const id = group.getRawValue().id as number | null;
    const result$ = id ? this.planningService.updateTemplate(id, request) : this.planningService.createTemplate(request);
    result$.subscribe({
      next: () => {
        this.toastService.success('Modèle enregistré.');
        this.loadTemplates();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected deleteTemplate(index: number): void {
    const id = this.templateGroupAt(index).getRawValue().id as number | null;
    if (!id) {
      this.templates.removeAt(index);
      return;
    }
    this.planningService.deleteTemplate(id).subscribe({
      next: () => {
        this.loadTemplates();
        this.toastService.success('Modèle supprimé.');
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected addTemplate(): void {
    const raw = this.newTemplate.getRawValue();
    this.planningService
      .createTemplate({
        dayOfWeek: Number(raw.dayOfWeek),
        startTime: raw.startTime,
        durationMinutes: Number(raw.durationMinutes),
        capacity: Number(raw.capacity),
        title: raw.title,
        type: raw.type,
        coachName: raw.coachName || null,
        active: true,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Modèle ajouté.');
          this.newTemplate.reset({
            dayOfWeek: 1,
            startTime: '18:00',
            durationMinutes: 60,
            capacity: 12,
            title: '',
            type: 'CROSSFIT_WOD',
            coachName: '',
          });
          this.loadTemplates();
        },
        error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
      });
  }

  protected generate(): void {
    const raw = this.generateForm.getRawValue();
    this.planningService.generate(raw.from, raw.to).subscribe({
      next: (created) => {
        this.toastService.success(`${created.length} créneau(x) généré(s).`);
        this.loadSlots();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  protected loadSlots(): void {
    const start = this.weekStart();
    this.planningService.listSlots(start, addDays(start, 6)).subscribe((slots) => this.slots.set(slots));
  }

  protected createSlot(): void {
    const raw = this.newSlot.getRawValue();
    this.planningService.createSlot(raw).subscribe({
      next: () => {
        this.toastService.success('Créneau créé.');
        this.newSlot.patchValue({ title: '' });
        this.showNewSlotForm.set(false);
        this.loadSlots();
      },
      error: (error: unknown) => this.toastService.error(toErrorMessage(error)),
    });
  }

  private buildTemplateGroup(template?: ClassTemplate): FormGroup {
    return this.fb.group({
      id: [template?.id ?? null],
      dayOfWeek: [template?.dayOfWeek ?? 1, Validators.required],
      startTime: [template?.startTime?.slice(0, 5) ?? '18:00', Validators.required],
      durationMinutes: [template?.durationMinutes ?? 60, Validators.required],
      capacity: [template?.capacity ?? 12, Validators.required],
      title: [template?.title ?? '', Validators.required],
      type: [template?.type ?? 'CROSSFIT_WOD', Validators.required],
      coachName: [template?.coachName ?? ''],
      active: [template?.active ?? true],
    });
  }
}
