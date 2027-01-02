import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { addDays, formatDisplayDate, mondayOf, toIsoDate } from '../../../core/common/date-format.util';
import { CLASS_TYPE_LABELS, CLASS_TYPE_OPTIONS } from '../../../core/planning/class-type.util';
import { ClassType } from '../../../core/planning/planning.model';
import { ClassReport, WeeklyReport } from '../../../core/reports/report.model';
import { ReportService } from '../../../core/reports/report.service';
import { AutocompleteComponent } from '../../../core/ui/autocomplete/autocomplete.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe, AutocompleteComponent],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  private readonly reportService = inject(ReportService);

  protected readonly classTypeLabels = CLASS_TYPE_LABELS;
  protected readonly classTypeOptions = CLASS_TYPE_OPTIONS;
  protected readonly formatDisplayDate = formatDisplayDate;

  protected readonly weekStart = signal(mondayOf(toIsoDate(new Date())));
  protected readonly typeFilter = signal<ClassType | null>(null);
  protected readonly report = signal<WeeklyReport | null>(null);

  protected readonly weekEnd = computed(() => addDays(this.weekStart(), 6));

  protected readonly classesByDate = computed(() => {
    const report = this.report();
    if (!report) {
      return [];
    }
    const groups = new Map<string, ClassReport[]>();
    for (const classReport of report.classes) {
      const list = groups.get(classReport.date) ?? [];
      list.push(classReport);
      groups.set(classReport.date, list);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  });

  constructor() {
    this.load();
  }

  protected load(): void {
    this.reportService.weekly(this.weekStart(), this.weekEnd(), this.typeFilter()).subscribe((report) => this.report.set(report));
  }

  protected thisWeek(): void {
    this.weekStart.set(mondayOf(toIsoDate(new Date())));
    this.load();
  }

  protected previousWeek(): void {
    this.weekStart.set(addDays(this.weekStart(), -7));
    this.load();
  }

  protected nextWeek(): void {
    this.weekStart.set(addDays(this.weekStart(), 7));
    this.load();
  }

  protected onTypeChange(value: ClassType | null): void {
    this.typeFilter.set(value);
    this.load();
  }
}
