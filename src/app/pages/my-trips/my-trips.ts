import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { TripService } from '../../services/trip-service';
import { Trip } from '../../models/trip';
import { TripList } from '../../components/trip-list/trip-list';
import { TripSkeleton } from '../../components/trip-skeleton/trip-skeleton';
import { BookingHistory } from '../../components/booking-history/booking-history';

@Component({
  imports: [TripList, TripSkeleton, BookingHistory],
  selector: 'app-my-trips',
  styleUrl: './my-trips.css',
  templateUrl: './my-trips.html',
})
export class MyTrips implements OnInit {
  private authService = inject(AuthService);
  private tripService = inject(TripService);
  private router = inject(Router);

  trips = signal<Trip[]>([]);       // הטיולים שהמשתמש רשום אליהם
  loading = signal(true);           // האם עדיין טוענים מהשרת
  errorMessage = signal('');        // הודעת שגיאה (ריק = אין שגיאה)

  ngOnInit(): void {
    // רק משתמש מחובר יכול לראות את הטיולים שלו - אחרת מעבר להתחברות, ואחריה חזרה לכאן
    if (!this.authService.currentUser()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/home/my-trips' } });
      return;
    }

    this.tripService.getMyTrips(1, 6).subscribe({
      next: (page) => {
        this.trips.set(page.items);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הטיולים שלך. נסו שוב מאוחר יותר.');
        this.loading.set(false);
      },
    });
  }
}