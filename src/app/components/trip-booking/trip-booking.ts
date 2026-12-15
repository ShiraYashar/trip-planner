import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { BookingService } from '../../services/booking-service';
import { Booking } from '../../models/booking';

// אזור ההרשמה לטיול - יושב בתוך דף פרטי הטיול
@Component({
  imports: [DatePipe, ReactiveFormsModule],
  selector: 'app-trip-booking',
  styleUrl: './trip-booking.css',
  templateUrl: './trip-booking.html',
})
export class TripBooking implements OnInit {
  private authService = inject(AuthService);
  private bookingService = inject(BookingService);
  private router = inject(Router);

  tripId = input.required<number>();     // מזהה הטיול - מגיע מדף פרטי הטיול
  price = input.required<number>();      // מחיר לאדם - לחישוב הסכום הכולל
  bookingChanged = output<void>();       // מודיע לדף שההרשמה השתנתה (כדי לעדכן את מספר הנרשמים)

  currentUser = this.authService.currentUser;   // המשתמש המחובר (null = אורח)
  myBooking = signal<Booking | null>(null);     // ההרשמה של המשתמש לטיול הזה (null = לא רשום)
  saving = signal(false);                       // האם מחכים לתשובה מהשרת
  errorMessage = signal('');

  // מספר האנשים להרשמה - בין 1 ל-10 (כמו בשרת)
  people = new FormControl(1, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(1), Validators.max(10)],
  });

  ngOnInit(): void {
    // רק משתמש מחובר יכול להיות רשום - אורח לא צריך לפנות לשרת
    if (this.currentUser()) {
      this.loadMyBooking();
    }
  }

  // בודקת אם המשתמש כבר רשום לטיול הזה
  private loadMyBooking(): void {
    this.bookingService.getMyBookings().subscribe({
      next: (bookings) => {
        const booking = bookings.find((b) => b.tripId === this.tripId());
        this.myBooking.set(booking ?? null);
      },
      error: () => this.errorMessage.set('לא הצלחנו לבדוק את מצב ההרשמה'),
    });
  }

  // אורח - מעבר לדף ההתחברות, ואחריו חזרה לטיול הזה
  goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  // הרשמה לטיול
  book(): void {
    if (this.people.invalid) {
      this.people.markAsTouched();
      return;
    }
    this.saving.set(true);
    this.errorMessage.set('');

    this.bookingService.bookTrip(this.tripId(), this.people.value).subscribe({
      next: (booking) => {
        this.myBooking.set(booking);
        this.saving.set(false);
        this.bookingChanged.emit();
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'ההרשמה נכשלה. נסו שוב מאוחר יותר.'),
    });
  }

  // ביטול הרשמה
  cancel(): void {
    const booking = this.myBooking();
    if (!booking) return;

    this.saving.set(true);
    this.errorMessage.set('');

    this.bookingService.cancelBooking(booking.id).subscribe({
      next: () => {
        this.myBooking.set(null);
        this.saving.set(false);
        this.bookingChanged.emit();
      },
      error: (err: HttpErrorResponse) => this.showError(err, 'הביטול נכשל. נסו שוב מאוחר יותר.'),
    });
  }

  // השרת שלנו מחזיר הודעת שגיאה בעברית (למשל "אין מספיק מקומות") - מציגים אותה
  private showError(err: HttpErrorResponse, fallback: string): void {
    this.errorMessage.set(typeof err.error === 'string' ? err.error : fallback);
    this.saving.set(false);
  }
}