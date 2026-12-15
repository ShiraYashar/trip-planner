import { formatDate } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, Observable } from 'rxjs';
import {
  AbstractControl, FormControl, FormGroup, ReactiveFormsModule,
  ValidationErrors, ValidatorFn, Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Trip } from '../../models/trip';
import { TripInput } from '../../models/trip-input';
import { TripCard } from '../../components/trip-card/trip-card';
import { AuthService } from '../../services/auth-service';
import { TripService } from '../../services/trip-service';

// בדיקה לשדה התאריך: לא תאריך שכבר עבר (כמו בשרת)
const notPastDate: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const today = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  return control.value && control.value < today ? { pastDate: true } : null;
};

@Component({
  imports: [ReactiveFormsModule, RouterLink, TripCard],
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

  // תצוגה מקדימה - כרטיס שמתעדכן תוך כדי הקלדה
  preview = toSignal(this.tripForm.valueChanges.pipe(map(() => this.buildPreview())), {
    initialValue: this.buildPreview(),
  });

  // בעריכה - מביאים את הטיול כדי למלא את הטופס
  ngOnInit(): void {
    if (this.id() && this.isAdmin()) {
      this.loadTrip();
    }
  }

  // הופכת את מה שמולא בטופס לטיול שאפשר להציג בכרטיס
  private buildPreview(): Trip {
    const form = this.tripForm.getRawValue();
    return {
      ...form,
      id: 0,
      name: form.name || 'שם הטיול',
      destination: form.destination || 'יעד',
      date: form.date || formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
      price: form.price ?? 0,
      maxPeople: form.maxPeople ?? 100,
      registeredCount: 0,
      tags: [],
    };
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