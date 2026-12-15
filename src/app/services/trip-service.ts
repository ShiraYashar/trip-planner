import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Trip } from '../models/trip';
import { TripPage } from '../models/trip-page';
import { TripInput } from '../models/trip-input';
import { AuthService } from './auth-service';

// שירות הטיולים - כל הפניות לשרת שקשורות לטיולים
@Injectable({ providedIn: 'root' })
export class TripService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = `${environment.apiUrl}/trips`;

  // GET /trips?page=1&pageSize=6 - קבלת עמוד אחד מרשימת הטיולים
  getTrips(page: number, pageSize: number): Observable<TripPage> {
    const params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<TripPage>(this.baseUrl, { params });
  }

  // GET /trips/5 - קבלת פרטי טיול לפי מזהה
  getTripById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.baseUrl}/${id}`);
  }
    // GET /trips?bookedByUserId=3&page=1&pageSize=6 - הטיולים שהמשתמש המחובר רשום אליהם
  getMyTrips(page: number, pageSize: number): Observable<TripPage> {
    const userId = this.authService.currentUser()?.id ?? 0;
    const params = new HttpParams()
      .set('bookedByUserId', userId)
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<TripPage>(this.baseUrl, { params });
  }

  // POST /trips?userId=1 - הוספת טיול חדש (Admin בלבד)
  addTrip(trip: TripInput): Observable<Trip> {
    return this.http.post<Trip>(this.baseUrl, trip, { params: this.userParams() });
  }

  // PUT /trips/5?userId=1 - עדכון טיול קיים (Admin בלבד, רק אם אין נרשמים)
  updateTrip(id: number, trip: TripInput): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, trip, { params: this.userParams() });
  }

  // DELETE /trips/5?userId=1 - מחיקת טיול (Admin בלבד, רק אם אין נרשמים)
  deleteTrip(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { params: this.userParams() });
  }

  // בונה את ?userId= מהמשתמש המחובר (אורח = 0, והשרת יחזיר 403)
  private userParams(): HttpParams {
    const userId = this.authService.currentUser()?.id ?? 0;
    return new HttpParams().set('userId', userId);
  }
}
