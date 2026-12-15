import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking-service';
import { Booking } from '../../models/booking';

// כל ההרשמות של המשתמש המחובר, כולל אלה שבוטלו
@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-booking-history',
  styleUrl: './booking-history.css',
  templateUrl: './booking-history.html',
})
export class BookingHistory implements OnInit {
  private bookingService = inject(BookingService);

  bookings = signal<Booking[]>([]);
  errorMessage = signal('');

  ngOnInit(): void {
    this.bookingService.getMyHistory().subscribe({
      next: (bookings) => this.bookings.set(bookings),
      error: () => this.errorMessage.set('לא הצלחנו לטעון את ההיסטוריה'),
    });
  }
}
