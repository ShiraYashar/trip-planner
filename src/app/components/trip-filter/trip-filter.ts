import { Component, output } from '@angular/core';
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
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-trip-filter',
  styleUrl: './trip-filter.css',
  templateUrl: './trip-filter.html',
})
export class TripFilter {
  filterChanged = output<TripQuery>();//מודיע לדף מה המשתמש בחר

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

  // לחיצה על "סנן"
  onSubmit(): void {
    if (this.filterForm.invalid) return;
    this.filterChanged.emit(this.filterForm.getRawValue());
  }

  // סינון לפי יעד שנבחר מחוץ לטופס (לחיצה על יעד מבוקש)
  selectDestination(destination: string): void {
    this.filterForm.reset({ destination });
    this.onSubmit();
  }

  // לחיצה על "נקה" - מחזירה את הטופס להתחלה ומודיעה לדף
  clear(): void {
    this.filterForm.reset();
    this.filterChanged.emit(this.filterForm.getRawValue());
  }
}
