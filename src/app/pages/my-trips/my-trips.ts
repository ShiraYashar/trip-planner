import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { TripService } from '../../services/trip-service';
import { Trip } from '../../models/trip';
import { TripQuery } from '../../models/trip-query';
import { TripList } from '../../components/trip-list/trip-list';
import { TripFilter } from '../../components/trip-filter/trip-filter';
import { TripSkeleton } from '../../components/trip-skeleton/trip-skeleton';
import { BookingHistory } from '../../components/booking-history/booking-history';

@Component({
  imports: [TripList, TripFilter, TripSkeleton, BookingHistory],
  selector: 'app-my-trips',
  styleUrl: './my-trips.css',
  templateUrl: './my-trips.html',
})
export class MyTrips implements OnInit {
  private authService = inject(AuthService);
  private tripService = inject(TripService);
  private router = inject(Router);

  currentUser = this.authService.currentUser;   // המשתמש המחובר (null = אורח)

  trips = signal<Trip[]>([]);       // הטיולים שהמשתמש רשום אליהם
  loading = signal(true);           // האם עדיין טוענים מהשרת
  errorMessage = signal('');        // הודעת שגיאה (ריק = אין שגיאה)
  hasMore = signal(false);          // האם יש בשרת עוד טיולים להציג

  private readonly pageSize = 5;    // כמה טיולים מביאים בכל פעם (כמו ב-All Trips)
  private currentPage = 1;          // העמוד האחרון שנטען
  private query?: TripQuery;        // הסינון הנוכחי (ריק = בלי סינון)
  private request?: Subscription;   // הבקשה האחרונה לשרת

  ngOnInit(): void {
    // רק משתמש מחובר יכול לראות את הטיולים שלו - אחרת מעבר להתחברות, ואחריה חזרה לכאן
    if (!this.authService.currentUser()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/home/my-trips' } });
      return;
    }
    this.loadPage(1);
  }

  // הסינון השתנה - מנקים את הרשימה ומתחילים מעמוד 1
  onFilterChanged(query: TripQuery): void {
    this.query = query;
    this.trips.set([]);
    this.hasMore.set(false);
    this.loadPage(1);
  }

  // לחיצה על "טען עוד" - מביאים את העמוד הבא
  loadMore(): void {
    this.loadPage(this.currentPage + 1);
  }

  // מביאה עמוד אחד מהשרת ומוסיפה אותו לסוף הרשימה
  private loadPage(page: number): void {
    this.request?.unsubscribe();    // מבטלים בקשה קודמת שעוד לא הסתיימה
    this.loading.set(true);
    this.errorMessage.set('');

    this.request = this.tripService.getMyTrips(page, this.pageSize, this.query).subscribe({
      next: (result) => {
        this.trips.update((trips) => [...trips, ...result.items]);
        this.currentPage = page;
        this.hasMore.set(page < result.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הטיולים שלך. נסו שוב מאוחר יותר.');
        this.loading.set(false);
      },
    });
  }
}
