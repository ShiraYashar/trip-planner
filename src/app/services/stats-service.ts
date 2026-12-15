import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DestinationStat, TopTrip } from '../models/stats';
import { Trip } from '../models/trip';
import { User } from '../models/user';

// שירות הדוחות - כל הפניות לשרת שמחזירות סיכומים
@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);

  // GET /stats/top-trips?n=5 - הטיולים עם הכי הרבה נרשמים
  getTopTrips(n: number): Observable<TopTrip[]> {
    const params = new HttpParams().set('n', n);
    return this.http.get<TopTrip[]>(`${environment.apiUrl}/stats/top-trips`, { params });
  }

  // GET /stats/destinations - כמה אנשים נרשמו לכל יעד
  getDestinations(): Observable<DestinationStat[]> {
    return this.http.get<DestinationStat[]>(`${environment.apiUrl}/stats/destinations`);
  }

  // GET /trips/available - טיולים עתידיים שיש בהם מקום, מהקרוב לרחוק
  getAvailableTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${environment.apiUrl}/trips/available`);
  }

  // GET /users/inactive - משתמשים שאין להם אף הרשמה פעילה
  getInactiveUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${environment.apiUrl}/users/inactive`);
  }
}
