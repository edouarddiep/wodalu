import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CatalogueService } from '../../../core/catalogue/catalogue.service';
import { Benchmark, Complex, Movement } from '../../../core/catalogue/catalogue.model';
import { addDays, formatDisplayDate, mondayOf, toIsoDate } from '../../../core/common/date-format.util';
import { toErrorMessage } from '../../../core/common/http-error.util';
import { DayStripComponent, DayStripDay } from '../../../core/layout/day-strip/day-strip.component';
import { PdfImportStagingService } from '../../../core/pdfimport/pdfimport-staging.service';
import { ProgramService } from '../../../core/program/program.service';
import { BlockFormat, BlockType, DayStatus, ProgramDay } from '../../../core/program/program.model';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';
import { ConfirmDialogService } from '../../../core/ui/confirm-dialog/confirm-dialog.service';
import { ToastService } from '../../../core/ui/toast/toast.service';

const TODAY_ISO = toIsoDate(new Date());

const BLOCK_TYPE_ORDER: BlockType[] = ['WARMUP', 'STRENGTH_SKILL', 'WOD_METCON', 'FINISHER'];
const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  WARMUP: 'Warm-up',
  STRENGTH_SKILL: 'Strength / Skill',
  WOD_METCON: 'WOD / Metcon',
  FINISHER: 'Finisher',
};
const TEXT_ONLY_TYPES: BlockType[] = ['WARMUP', 'FINISHER'];
const BLOCK_FORMATS: BlockFormat[] = ['FREE', 'FOR_TIME', 'AMRAP', 'EMOM', 'TABATA'];
const SCORE_TYPES = [
  'FOR_TIME',
  'AMRAP',
  'LOAD',
  'REPS',
  'CALORIES',
  'COMPLETION',
  'INTERVAL_REPS',
  'INTERVAL_CAL',
  'NONE',
] as const;

@Component({
  selector: 'app-day-editor',
  standalone: true,
  imports: [ReactiveFormsModule, DayStripComponent, AutocompleteComponent],
  templateUrl: './day-editor.component.html',
  styleUrl: './day-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayEditorComponent {
  private readonly fb = inject(FormBuilder);
  private readonly programService = inject(ProgramService);
  private readonly catalogueService = inject(CatalogueService);
  private readonly stagingService = inject(PdfImportStagingService);
  private readonly route = inject(ActivatedRoute);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly toastService = inject(ToastService);

  protected readonly formatDisplayDate = formatDisplayDate;
  protected readonly blockTypeOrder = BLOCK_TYPE_ORDER;
  protected readonly blockTypeLabels = BLOCK_TYPE_LABELS;
  protected readonly blockFormats = BLOCK_FORMATS;
  protected readonly scoreTypes = SCORE_TYPES;
  protected readonly blockFormatOptions = BLOCK_FORMATS.map((f) => ({ id: f, label: f }));
  protected readonly scoreTypeOptions = SCORE_TYPES.map((t) => ({ id: t, label: t }));

  protected readonly movements = signal<Movement[]>([]);
  protected readonly complexes = signal<Complex[]>([]);
  protected readonly benchmarks = signal<Benchmark[]>([]);
  protected readonly movementOptions = computed(() => this.movements().map((m) => ({ id: m.id, label: m.name })));
  protected readonly complexOptions = computed(() => this.complexes().map((c) => ({ id: c.id, label: c.name })));
  protected readonly benchmarkOptions = computed(() =>
    this.benchmarks().map((b) => ({ id: b.id, label: b.name })),
  );

  protected readonly date = signal(toIsoDate(new Date()));
  protected readonly duplicateTargetDate = signal('');
  protected readonly dayStatus = signal<ProgramDay['status']>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly loadError = signal<string | null>(null);

  protected readonly todayIso = TODAY_ISO;
  protected readonly weekStart = signal(mondayOf(this.date()));
  protected readonly weekStatuses = signal<DayStatus[]>([]);

  protected readonly dayStripDays = computed<DayStripDay[]>(() => {
    const start = this.weekStart();
    const statuses = this.weekStatuses();
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, i);
      return { date: day, hasEvents: statuses.find((s) => s.date === day)?.published ?? false };
    });
  });

  protected readonly form: FormGroup = this.fb.group({
    coachNote: [''],
    blocks: this.fb.array([]),
  });

  protected readonly expandedBlockIndex = signal<number | null>(null);
  protected readonly expandedItemKey = signal<string | null>(null);

  constructor() {
    this.catalogueService.searchMovements('', 200).subscribe((page) => this.movements.set(page.content));
    this.catalogueService.listComplexes().subscribe((page) => this.complexes.set(page.content));
    this.catalogueService.listBenchmarks().subscribe((page) => this.benchmarks.set(page.content));
    const queryDate = this.route.snapshot.queryParamMap.get('date');
    if (queryDate) {
      this.date.set(queryDate);
    }
    this.loadDay();
    this.loadWeekStatuses();
  }

  protected get blocks(): FormArray {
    return this.form.get('blocks') as FormArray;
  }

  protected itemsOf(block: FormGroup): FormArray {
    return block.get('items') as FormArray;
  }

  protected setsOf(item: FormGroup): FormArray {
    return item.get('prescribedSets') as FormArray;
  }

  protected onDateChange(value: string): void {
    this.date.set(value);
    this.loadDay();
  }

  protected onWeekDelta(delta: number): void {
    this.weekStart.update((start) => addDays(start, delta * 7));
    this.loadWeekStatuses();
  }

  protected selectDay(value: string): void {
    this.date.set(value);
    this.loadDay();
  }

  protected backToToday(): void {
    this.weekStart.set(mondayOf(TODAY_ISO));
    this.date.set(TODAY_ISO);
    this.loadDay();
    this.loadWeekStatuses();
  }

  protected loadWeekStatuses(): void {
    const start = this.weekStart();
    this.programService.weekStatus(start, addDays(start, 6)).subscribe((statuses) => this.weekStatuses.set(statuses));
  }

  protected loadDay(): void {
    this.loadError.set(null);

    const staged = this.stagingService.consume(this.date());
    if (staged) {
      this.applyDay(staged);
      this.toastService.success('Pré-rempli depuis un import PDF — vérifiez puis enregistrez.');
      return;
    }

    this.loading.set(true);
    this.programService.getDay(this.date()).subscribe({
      next: (day) => this.applyDay(day),
      error: () => {
        this.loading.set(false);
        this.loadError.set('Impossible de charger ce jour');
      },
    });
  }

  private applyDay(day: ProgramDay): void {
    this.loading.set(false);
    this.dayStatus.set(day.status);
    this.blocks.clear();
    day.blocks.forEach((block) => this.blocks.push(this.buildBlockGroup(block)));
    this.form.patchValue({ coachNote: day.coachNote ?? '' });
  }

  protected addBlockOfType(type: BlockType): void {
    this.blocks.push(this.buildBlockGroup(undefined, type));
    this.expandedBlockIndex.set(this.blocks.length - 1);
  }

  protected async removeBlock(index: number): Promise<void> {
    const title = this.blocks.at(index).get('title')?.value || 'ce bloc';
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Supprimer ce bloc ?',
      message: `« ${title} » et son contenu seront retirés de ce jour (pas encore enregistré tant que vous ne cliquez pas sur Enregistrer).`,
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.blocks.removeAt(index);
    this.expandedBlockIndex.set(null);
    this.expandedItemKey.set(null);
  }

  protected blocksOfType(type: BlockType): FormGroup[] {
    return this.blocks.controls.filter((c) => c.get('type')?.value === type) as FormGroup[];
  }

  protected blockIndex(group: FormGroup): number {
    return this.blocks.controls.indexOf(group);
  }

  protected isTextOnly(group: FormGroup): boolean {
    return TEXT_ONLY_TYPES.includes(group.get('type')?.value);
  }

  protected toggleBlock(index: number): void {
    this.expandedBlockIndex.update((current) => (current === index ? null : index));
  }

  protected toggleItem(blockIndex: number, itemIndex: number): void {
    const key = `${blockIndex}-${itemIndex}`;
    this.expandedItemKey.update((current) => (current === key ? null : key));
  }

  protected isItemExpanded(blockIndex: number, itemIndex: number): boolean {
    return this.expandedItemKey() === `${blockIndex}-${itemIndex}`;
  }

  protected blockSummary(block: FormGroup): string {
    const raw = block.getRawValue();
    if (this.isTextOnly(block)) {
      return raw.description ? raw.description.slice(0, 70) : 'Texte libre';
    }
    const benchmark = this.benchmarks().find((b) => b.id === raw.benchmarkId);
    const parts = [raw.format, raw.scoreType];
    if (benchmark) {
      parts.push(benchmark.name);
    }
    return parts.filter(Boolean).join(' · ');
  }

  protected itemSummary(block: FormGroup, itemIndex: number): string {
    const raw = this.itemsOf(block).at(itemIndex).getRawValue();
    const name =
      raw.targetType === 'complex'
        ? this.complexes().find((c) => c.id === raw.complexId)?.name
        : this.movements().find((m) => m.id === raw.movementId)?.name;
    const reps = raw.reps ? ` · ${raw.reps} reps` : '';
    return (name ?? 'Mouvement non choisi') + reps;
  }

  protected addItem(block: FormGroup): void {
    this.itemsOf(block).push(this.buildItemGroup());
    this.expandedItemKey.set(`${this.blockIndex(block)}-${this.itemsOf(block).length - 1}`);
  }

  protected async removeItem(block: FormGroup, index: number): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Supprimer ce mouvement ?',
      message: 'Ce mouvement et ses séries prescrites seront retirés du bloc.',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.itemsOf(block).removeAt(index);
    this.expandedItemKey.set(null);
  }

  protected addSet(item: FormGroup): void {
    const sets = this.setsOf(item);
    sets.push(this.buildSetGroup(sets.length + 1));
  }

  protected async removeSet(item: FormGroup, index: number): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Supprimer cette série ?',
      message: 'Cette série prescrite sera retirée.',
      confirmLabel: 'Supprimer',
      danger: true,
    });
    if (!confirmed) {
      return;
    }
    this.setsOf(item).removeAt(index);
  }

  protected save(): void {
    this.saving.set(true);
    const payload = this.buildPayload();
    this.programService.save(this.date(), payload).subscribe({
      next: (day) => {
        this.saving.set(false);
        this.dayStatus.set(day.status);
        this.toastService.success('Enregistré.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }

  protected async publish(): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Publier cette programmation ?',
      message: `Le programme du ${this.formatDisplayDate(this.date())} sera visible par les membres.`,
      confirmLabel: 'Publier',
    });
    if (!confirmed) {
      return;
    }
    this.saving.set(true);
    this.programService.publish(this.date()).subscribe({
      next: (day) => {
        this.saving.set(false);
        this.dayStatus.set(day.status);
        this.toastService.success('Publié.');
        this.loadWeekStatuses();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }

  protected duplicate(): void {
    if (!this.duplicateTargetDate()) {
      return;
    }
    this.saving.set(true);
    this.programService.duplicateDay(this.date(), this.duplicateTargetDate()).subscribe({
      next: () => {
        this.saving.set(false);
        this.toastService.success(`Dupliqué vers le ${this.duplicateTargetDate()}.`);
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.toastService.error(toErrorMessage(error));
      },
    });
  }

  private buildBlockGroup(block?: ProgramDay['blocks'][number], defaultType?: BlockType): FormGroup {
    const type = block?.type ?? defaultType ?? 'WOD_METCON';
    const textOnly = TEXT_ONLY_TYPES.includes(type);
    const group = this.fb.group({
      type: [type, Validators.required],
      title: [block?.title ?? ''],
      description: [block?.description ?? ''],
      format: [block?.format ?? (textOnly ? 'FREE' : 'FOR_TIME'), Validators.required],
      intervalSeconds: [block?.intervalSeconds ?? null],
      rounds: [block?.rounds ?? null],
      workSeconds: [block?.workSeconds ?? null],
      restSeconds: [block?.restSeconds ?? null],
      scoreType: [block?.scoreType ?? (textOnly ? 'NONE' : 'FOR_TIME'), Validators.required],
      timeCapSeconds: [block?.timeCapSeconds ?? null],
      benchmarkId: [block?.benchmarkId ?? null],
      items: this.fb.array((block?.items ?? []).map((item) => this.buildItemGroup(item))),
    });
    return group;
  }

  private buildItemGroup(item?: ProgramDay['blocks'][number]['items'][number]): FormGroup {
    return this.fb.group({
      targetType: [item?.complexId ? 'complex' : 'movement'],
      movementId: [item?.movementId ?? null],
      complexId: [item?.complexId ?? null],
      reps: [item?.reps ?? null],
      note: [item?.note ?? ''],
      rxLoadA: [item?.rxLoadA ?? null],
      rxLoadB: [item?.rxLoadB ?? null],
      prescribedSets: this.fb.array(
        (item?.prescribedSets ?? []).map((set) => this.buildSetGroup(set.setNumber, set.reps, set.percent1rm)),
      ),
    });
  }

  private buildSetGroup(setNumber: number, reps: number | null = null, percent1rm: number | null = null): FormGroup {
    return this.fb.group({
      setNumber: [setNumber, Validators.required],
      reps: [reps, Validators.required],
      percent1rm: [percent1rm],
    });
  }

  private buildPayload() {
    const raw = this.form.getRawValue();
    const orderedBlocks = [...raw.blocks].sort(
      (a: Record<string, unknown>, b: Record<string, unknown>) =>
        BLOCK_TYPE_ORDER.indexOf(a['type'] as BlockType) - BLOCK_TYPE_ORDER.indexOf(b['type'] as BlockType),
    );
    return {
      coachNote: raw.coachNote || null,
      blocks: (orderedBlocks as any).map((block: Record<string, unknown>) => ({
        type: block['type'] as BlockType,
        title: block['title'],
        description: block['description'] || null,
        format: TEXT_ONLY_TYPES.includes(block['type'] as BlockType) ? 'FREE' : block['format'],
        intervalSeconds: block['intervalSeconds'] || null,
        rounds: block['rounds'] || null,
        workSeconds: block['workSeconds'] || null,
        restSeconds: block['restSeconds'] || null,
        scoreType: TEXT_ONLY_TYPES.includes(block['type'] as BlockType) ? 'NONE' : block['scoreType'],
        timeCapSeconds: block['timeCapSeconds'] || null,
        benchmarkId: block['benchmarkId'] || null,
        items: (block['items'] as Record<string, unknown>[]).map((item) => ({
          movementId: item['targetType'] === 'movement' ? item['movementId'] || null : null,
          complexId: item['targetType'] === 'complex' ? item['complexId'] || null : null,
          reps: item['reps'] || null,
          note: item['note'] || null,
          rxLoadA: item['rxLoadA'] || null,
          rxLoadB: item['rxLoadB'] || null,
          prescribedSets: item['prescribedSets'],
        })),
      })),
    };
  }
}
