import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Injectable, computed, signal, inject } from '@angular/core';
import { User } from '../models/user';

// שירות המשתמשים - שומר מי המשתמש המחובר כרגע
@Injectable({ providedIn: 'root' })
export class AuthService {
  // המשתמש המחובר (null = אורח, אף אחד לא מחובר)
  currentUser = signal<User | null>(null);

  // האם המשתמש המחובר הוא Admin - מחושב אוטומטית מ-currentUser
  isAdmin = computed(() => this.currentUser()?.role === 'Admin');
  private http = inject(HttpClient);


  // POST /login - שולחת שם וסיסמה לשרת, ואם הצליח שומרת את המשתמש המחובר
  login(name: string, password: string): Observable<User> {
    return this.http
      .post<User>(`${environment.apiUrl}/login`, { name, password })
      .pipe(tap(user => this.currentUser.set(user)));
  }

  // POST /users - יוצרת משתמש חדש, ואם הצליח המשתמש נחשב מחובר
  register(name: string, fullName: string, password: string): Observable<User> {
    return this.http
      .post<User>(`${environment.apiUrl}/users`, { name, fullName, password })
      .pipe(tap(user => this.currentUser.set(user)));
    }
    // התנתקות - פשוט "שוכחים" מי מחובר
    logout(): void {
      this.currentUser.set(null);
    }
  
}
