import { Component, computed, ElementRef, inject, output, signal } from '@angular/core';
import {
  AbstractControl, FormControl, FormGroup, ReactiveFormsModule,
  ValidationErrors, ValidatorFn,
} from '@angular/forms';
import { TripQuery } from '../../models/trip-query';

// בודק שהמחיר המקסימלי לא קטן מהמחיר המינימלי
const priceRange: ValidatorFn = (form: AbstractControl): ValidationErrors | null => {
  const min = form.get('minPrice')?.value;
  const max = form.get('maxPrice')?.value;
  return min !== null && max !== null && min > max ? { priceRange: true } : null;
};

type Menu = 'dates' | 'price' | 'sort';

// אפשרויות המיון שבתפריט
const SORT_OPTIONS = [
  { sortBy: 'date', sortDir: 'asc', label: 'הקרובים ביותר' },
  { sortBy: 'date', sortDir: 'desc', label: 'הרחוקים ביותר' },
  { sortBy: 'price', sortDir: 'asc', label: 'מחיר: מהזול ליקר' },
  { sortBy: 'price', sortDir: 'desc', label: 'מחיר: מהיקר לזול' },
] as const;

// '2026-12-24' -> '24.12'
function shortDate(value: string): string {
  const [, month, day] = value.split('-');
  return `${+day}.${+month}`;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-filter',
  styleUrl: './trip-filter.css',
  templateUrl: './trip-filter.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class TripFilter {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  filterChanged = output<TripQuery>();   // מודיע לדף מה המשתמש בחר

  readonly sortOptions = SORT_OPTIONS;

  filterForm = new FormGroup(
    {
      destination: new FormControl('', { nonNullable: true }),
      fromDate: new FormControl('', { nonNullable: true }),
      toDate: new FormControl('', { nonNullable: true }),
      minPrice: new FormControl<number | null>(null),
      maxPrice: new FormControl<number | null>(null),
      sortBy: new FormControl<'date' | 'price'>('date', { nonNullable: true }),
      sortDir: new FormControl<'asc' | 'desc'>('asc', { nonNullable: true }),
    },
    { validators: priceRange }
  );

  openMenu = signal<Menu | null>(null);                    // התפריט הפתוח (null = הכל סגור)
  applied = signal<TripQuery>(this.filterForm.getRawValue());   // הסינון שכבר נשלח לדף

  // הטקסט על הכפתורים (ריק = לא נבחר כלום)
  datesLabel = computed(() => {
    const { fromDate, toDate } = this.applied();
    if (fromDate && toDate) return `${shortDate(fromDate)} – ${shortDate(toDate)}`;
    if (fromDate) return `מ-${shortDate(fromDate)}`;
    if (toDate) return `עד ${shortDate(toDate)}`;
    return '';
  });

  priceLabel = computed(() => {
    const { minPrice, maxPrice } = this.applied();
    if (minPrice !== null && maxPrice !== null) return `${minPrice} – ${maxPrice} ₪`;
    if (minPrice !== null) return `מעל ${minPrice} ₪`;
    if (maxPrice !== null) return `עד ${maxPrice} ₪`;
    return '';
  });

  sortLabel = computed(() => {
    const { sortBy, sortDir } = this.applied();
    return SORT_OPTIONS.find((o) => o.sortBy === sortBy && o.sortDir === sortDir)?.label ?? '';
  });

  // שולח את הסינון לדף וסוגר את התפריט
  apply(): void {
    if (this.filterForm.invalid) return;
    const query = this.filterForm.getRawValue();
    this.applied.set(query);
    this.openMenu.set(null);
    this.filterChanged.emit(query);
  }

  // פתיחה/סגירה של תפריט (פותחים אחד - השני נסגר)
  toggleMenu(menu: Menu): void {
    const next = this.openMenu() === menu ? null : menu;
    this.closeMenu();
    this.openMenu.set(next);
  }

  // סגירה בלי לשמור - מחזירים לשדות את מה שכבר נשלח
  closeMenu(): void {
    if (!this.openMenu()) return;
    const { fromDate, toDate, minPrice, maxPrice } = this.applied();
    this.filterForm.patchValue({ fromDate, toDate, minPrice, maxPrice }, { emitEvent: false });
    this.openMenu.set(null);
  }

  // לחיצה מחוץ לסינון סוגרת את התפריט
  onDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) this.closeMenu();
  }

  setSort(sortBy: 'date' | 'price', sortDir: 'asc' | 'desc'): void {
    this.filterForm.patchValue({ sortBy, sortDir });
    this.apply();
  }

  // סינון לפי יעד שנבחר מחוץ לטופס (לחיצה על יעד מבוקש)
  selectDestination(destination: string): void {
    this.filterForm.reset({ destination }, { emitEvent: false });
    this.apply();
  }

  // לחיצה על "נקה" - מחזירה את הטופס להתחלה ומודיעה לדף
  clear(): void {
    this.filterForm.reset(undefined, { emitEvent: false });
    this.apply();
  }
}
