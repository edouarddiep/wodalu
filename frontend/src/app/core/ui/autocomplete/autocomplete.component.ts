import { ChangeDetectionStrategy, Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface AutocompleteOption {
  id: number | string;
  label: string;
}

@Component({
  selector: 'app-autocomplete',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true,
    },
  ],
})
export class AutocompleteComponent implements ControlValueAccessor {
  readonly options = input<AutocompleteOption[]>([]);
  readonly placeholder = input('Rechercher…');

  protected readonly query = signal('');
  protected readonly open = signal(false);
  protected readonly selectedId = signal<number | string | null>(null);
  protected readonly disabled = signal(false);

  protected readonly filtered = computed(() => {
    const q = this.query().toLowerCase().trim();
    const opts = this.options();
    const matches = q ? opts.filter((o) => o.label.toLowerCase().includes(q)) : opts;
    return matches.slice(0, 50);
  });

  private onChange: (value: number | string | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: number | string | null): void {
    this.selectedId.set(value);
    this.query.set(this.labelFor(value));
  }

  registerOnChange(fn: (value: number | string | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.open.set(true);
    if (value.trim() === '' && this.selectedId() !== null) {
      this.selectedId.set(null);
      this.onChange(null);
    }
  }

  protected onFocus(): void {
    this.open.set(true);
  }

  protected onBlur(): void {
    this.onTouched();
    setTimeout(() => {
      this.open.set(false);
      this.query.set(this.labelFor(this.selectedId()));
    }, 150);
  }

  protected select(option: AutocompleteOption): void {
    this.selectedId.set(option.id);
    this.query.set(option.label);
    this.open.set(false);
    this.onChange(option.id);
    this.onTouched();
  }

  protected clear(): void {
    this.selectedId.set(null);
    this.query.set('');
    this.onChange(null);
    this.onTouched();
  }

  private labelFor(id: number | string | null): string {
    return this.options().find((o) => o.id === id)?.label ?? '';
  }
}
