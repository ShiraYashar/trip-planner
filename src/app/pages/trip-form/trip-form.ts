import { formatDate } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AbstractControl, FormControl, FormGroup, ReactiveFormsModule,
  ValidationErrors, ValidatorFn, Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TripInput } from '../../models/trip-input';
import { AuthService } from '../../services/auth-service';
import { TripService } from '../../services/trip-service';

// בדיקה לשדה התאריך: לא תאריך שכבר עבר (כמו בשרת)
const notPastDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  return control.value && control.value < today ? { pastDate: true } : null;
};

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-trip-form',
  styleUrl: './trip-form.css',
  templateUrl: './trip-form.html',
})
export class TripForm implements OnInit{
  private tripService = inject(TripService);
  private router = inject(Router);

  id = input<string>();                    // ה-id מהכתובת בעריכה (אין id = הוספה)
  loading = signal(false);                 // האם טוענים את הטיול לעריכה
  loadError = signal('');                  // הטיול לא נטען, או שאסור לערוך אותו
  isAdmin = inject(AuthService).isAdmin;   // רק Admin רואה את הטופס
  saving = signal(false);                  // האם מחכים לתשובה מהשרת
  errorMessage = signal('');               // הודעת שגיאה (ריק = אין שגיאה)

  // הגבולות זהים לבדיקות שבשרת
  tripForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    destination: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
    date: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notPastDate],
    }),
    price: new FormControl<number | null>(null, [
      Validators.required, Validators.min(0.01), Validators.max(100000),
    ]),
    maxPeople: new FormControl<number | null>(null, [
      Validators.required, Validators.min(1), Validators.max(1000), Validators.pattern(/^\d+$/),
    ]),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
    imageUrl: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(300)],
    }),
  });

    // בעריכה - מביאים את הטיול כדי למלא את הטופס
  ngOnInit(): void {
    if (this.id() && this.isAdmin()) {
      this.loadTrip();
    }
  }

  private loadTrip(): void {
    this.loading.set(true);

    this.tripService.getTripById(Number(this.id())).subscribe({
      next: (trip) => {
        if (trip.registeredCount > 0) {
          this.loadError.set('אי אפשר לערוך טיול שיש לו נרשמים');
        } else {
          // השרת מחזיר תאריך עם שעה, ושדה התאריך צריך רק yyyy-MM-dd
          this.tripForm.patchValue({ ...trip, date: trip.date.slice(0, 10) });
        }
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('לא הצלחנו לטעון את הטיול');
        this.loading.set(false);
      },
    });
  }
  // לחיצה על "שמור"
  onSubmit(): void {
    if (this.tripForm.invalid) {
      this.tripForm.markAllAsTouched();
      return;
    }

    // הטופס תקין, ולכן המחיר ומספר המקומות בטוח מלאים
    const trip = this.tripForm.getRawValue() as TripInput;
    this.saving.set(true);
    this.errorMessage.set('');

        // יש id - מעדכנים טיול קיים, אין - מוסיפים חדש
    const id = this.id();
    const request: Observable<unknown> = id
      ? this.tripService.updateTrip(Number(id), trip)
      : this.tripService.addTrip(trip);

    request.subscribe({
      next: () => this.router.navigateByUrl('/home/all-trips'),
      error: (err: HttpErrorResponse) => {
        // השרת מחזיר הודעה בעברית - מציגים אותה אם יש
        this.errorMessage.set(
          typeof err.error === 'string' ? err.error : 'השמירה נכשלה. נסו שוב מאוחר יותר.'
        );
        this.saving.set(false);
      },
    });
  }
}