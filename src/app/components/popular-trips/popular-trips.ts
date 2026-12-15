import { Component, inject, OnInit, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of, switchMap } from 'rxjs';
import { StatsService } from '../../services/stats-service';
import { TripService } from '../../services/trip-service';
import { DestinationStat } from '../../models/stats';
import { Trip } from '../../models/trip';
import { TripImage } from '../trip-image/trip-image';

// הטיולים הפופולריים והיעדים המבוקשים - לפי הדוחות מהשרת
@Component({
  imports: [RouterLink, TripImage],
  selector: 'app-popular-trips',
  styleUrl: './popular-trips.css',
  templateUrl: './popular-trips.html',
})
export class PopularTrips implements OnInit {
  private statsService = inject(StatsService);
  private tripService = inject(TripService);

  destinationSelected = output<string>();   // מודיע לדף שלחצו על יעד

  topTrips = signal<Trip[]>([]);
  destinations = signal<DestinationStat[]>([]);

  ngOnInit(): void {
    // אלה תוספות לדף: אם דוח לא נטען, פשוט לא מציגים אותו
    this.statsService.getTopTrips(5).pipe(
      switchMap((stats) => {
        // השרת מחזיר גם טיולים בלי נרשמים - אותם לא מציגים כפופולריים
        const popular = stats.filter((stat) => stat.registeredCount > 0);
        // הדוח מגיע בלי תמונות, לכן מביאים את הטיולים עצמם
        return popular.length > 0
          ? forkJoin(popular.map((stat) => this.tripService.getTripById(stat.tripId)))
          : of([]);
      })
    ).subscribe({
      next: (trips) => this.topTrips.set(trips),
      error: () => this.topTrips.set([]),
    });

    this.statsService.getDestinations().subscribe({
      next: (destinations) => this.destinations.set(destinations.slice(0, 5)),
      error: () => this.destinations.set([]),
    });
  }
}
