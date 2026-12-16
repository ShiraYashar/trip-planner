import { Component, inject, OnInit, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { TripService } from '../../services/trip-service';
import { Trip } from '../../models/trip';
import { TripQuery } from '../../models/trip-query';
import { TripList } from '../../components/trip-list/trip-list';
import { TripFilter } from '../../components/trip-filter/trip-filter';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';
import { TripsHero } from '../../components/trips-hero/trips-hero';
import { PopularTrips } from '../../components/popular-trips/popular-trips';
import { TripSkeleton } from '../../components/trip-skeleton/trip-skeleton';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [
    RouterLink, TripList, TripFilter, ConfirmDialog, TripsHero, PopularTrips, TripSkeleton,
  ],
  selector: 'app-all-trips',
  styleUrl: './all-trips.css',
  templateUrl: './all-trips.html',
})
export class AllTrips implements OnInit {
  private tripService = inject(TripService);
  isAdmin = inject(AuthService).isAdmin;   // האם להציג פעולות של Admin

  trips = signal<Trip[]>([]);       // רשימת הטיולים שמוצגים
  loading = signal(true);           // האם עדיין טוענים מהשרת
  errorMessage = signal('');        // הודעת שגיאה (ריק = אין שגיאה)
  hasMore = signal(false);          // האם יש בשרת עוד טיולים להציג
  totalCount = signal(0);           // כמה טיולים יש בשרת לפי הסינון

  tripToDelete = signal<Trip | null>(null);   // הטיול שמחכה לאישור מחיקה (null = החלון סגור)

  private readonly pageSize = 6;    // כמה טיולים מביאים בכל פעם
  private currentPage = 1;          // העמוד האחרון שנטען
  private query?: TripQuery;        // הסינון הנוכחי (ריק = בלי סינון)
  private request?: Subscription;   // הבקשה האחרונה לשרת

  // רץ פעם אחת כשהדף נפתח
  ngOnInit(): void {
    this.loadPage(1);
  }

  // הסינון השתנה - שומרים אותו ומביאים טיולים מחדש
  onFilterChanged(query: TripQuery): void {
    this.query = query;
    this.reload();
  }

  // אישרו את המחיקה בחלון
  deleteTrip(): void {
    const trip = this.tripToDelete();
    if (!trip) return;
    this.tripToDelete.set(null);    // סוגרים את החלון

    this.tripService.deleteTrip(trip.id).subscribe({
      next: () => this.reload(),
      error: (err: HttpErrorResponse) => {
        // השרת מחזיר הודעה בעברית - מציגים אותה אם יש
        this.errorMessage.set(
          typeof err.error === 'string' ? err.error : 'המחיקה נכשלה. נסו שוב מאוחר יותר.'
        );
      },
    });
  }

  // מנקה את הרשימה ומתחילה מעמוד 1
  private reload(): void {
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

    this.request = this.tripService.getTrips(page, this.pageSize, this.query).subscribe({
      next: (result) => {
        this.trips.update((trips) => [...trips, ...result.items]);
        this.currentPage = page;
        this.hasMore.set(page < result.totalPages);
        this.totalCount.set(result.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הטיולים. נסו שוב מאוחר יותר.');
        this.loading.set(false);
      },
    });
  }
}