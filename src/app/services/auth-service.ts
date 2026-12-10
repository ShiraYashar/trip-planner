import { Injectable, computed, signal } from '@angular/core';
import { User } from '../models/user';

// שירות המשתמשים - שומר מי המשתמש המחובר כרגע
@Injectable({ providedIn: 'root' })
export class AuthService {
  // המשתמש המחובר (null = אורח, אף אחד לא מחובר)
  currentUser = signal<User | null>(null);

  // האם המשתמש המחובר הוא Admin - מחושב אוטומטית מ-currentUser
  isAdmin = computed(() => this.currentUser()?.role === 'Admin');
}
