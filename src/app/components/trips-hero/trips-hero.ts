import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatsService } from '../../services/stats-service';
import { Trip } from '../../models/trip';
import { TripImage } from '../trip-image/trip-image';

const DAY = 1000 * 60 * 60 * 24;

// הבאנר בראש All Trips - הטיולים הקרובים שיש בהם מקום, וספירה לאחור לטיול שנבחר
@Component({
  imports: [DatePipe, RouterLink, TripImage],
  selector: 'app-trips-hero',
  styleUrl: './trips-hero.css',
  templateUrl: './trips-hero.html',
})
export class TripsHero implements OnInit {
  private statsService = inject(StatsService);

  private availableTrips = signal<Trip[]>([]);             // מהקרוב לרחוק
  availableCount = computed(() => this.availableTrips().length);
  upcoming = computed(() => this.availableTrips().slice(0, 4));   // אלה שמוצגים בבאנר

  selected = signal<Trip | null>(null);                    // הטיול שלחצו עליו (null = עוד לא לחצו)
  current = computed(() => this.selected() ?? this.upcoming()[0]);   // undefined = אין טיולים קרובים

  // כמה ימים נשארו עד הטיול שמוצג
  daysLeft = computed(() => {
    const trip = this.current();
    if (!trip) return 0;
    const today = new Date().setHours(0, 0, 0, 0);
    return Math.round((new Date(trip.date).getTime() - today) / DAY);
  });

  ngOnInit(): void {
    // אם הדוח לא נטען, הבאנר פשוט מוצג בלי טיולים
    this.statsService.getAvailableTrips().subscribe({
      next: (trips) => this.availableTrips.set(trips),
      error: () => this.availableTrips.set([]),
    });
  }
}
