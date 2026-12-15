import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking } from '../models/booking';
import { AuthService } from './auth-service';

// שירות ההרשמות - כל הפניות לשרת שקשורות להרשמה לטיולים
@Injectable({ providedIn: 'root' })
export class BookingService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = `${environment.apiUrl}/bookings`;

  // GET /bookings?userId=5 - ההרשמות של המשתמש המחובר
  getMyBookings(): Observable<Booking[]> {
    const params = new HttpParams().set('userId', this.userId());
    return this.http.get<Booking[]>(this.baseUrl, { params });
  }

  // GET /users/5/history - כל ההרשמות של המשתמש המחובר, כולל מבוטלות
  getMyHistory(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${environment.apiUrl}/users/${this.userId()}/history`);
  }

  // POST /bookings - הרשמה של המשתמש המחובר לטיול
  bookTrip(tripId: number, people: number): Observable<Booking> {
    return this.http.post<Booking>(this.baseUrl, { userId: this.userId(), tripId, people });
  }

  // DELETE /bookings/12 - ביטול הרשמה לפי מזהה ההרשמה
  cancelBooking(bookingId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${bookingId}`);
  }

  // מזהה המשתמש המחובר (אם אין מחובר - 0)
  private userId(): number {
    return this.authService.currentUser()?.id ?? 0;
  }
}