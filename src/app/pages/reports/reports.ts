import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../services/auth-service';
import { StatsService } from '../../services/stats-service';
import { User } from '../../models/user';
import { BarChart, BarItem } from '../../components/bar-chart/bar-chart';

// דף הדוחות - סיכומים מהשרת, ל-Admin בלבד
@Component({
  imports: [BarChart],
  selector: 'app-reports',
  styleUrl: './reports.css',
  templateUrl: './reports.html',
})
export class Reports implements OnInit {
  private statsService = inject(StatsService);

  isAdmin = inject(AuthService).isAdmin;
  loading = signal(true);
  errorMessage = signal('');

  destinations = signal<BarItem[]>([]);
  topTrips = signal<BarItem[]>([]);
  inactiveUsers = signal<User[]>([]);
  availableCount = signal(0);

  // סך כל האנשים שרשומים לטיולים
  totalPeople = computed(() => this.destinations().reduce((sum, item) => sum + item.value, 0));

  ngOnInit(): void {
    if (!this.isAdmin()) return;

    // forkJoin - שולח את כל הבקשות יחד ומחכה שכולן יסתיימו
    forkJoin({
      destinations: this.statsService.getDestinations(),
      topTrips: this.statsService.getTopTrips(5),
      inactiveUsers: this.statsService.getInactiveUsers(),
      availableTrips: this.statsService.getAvailableTrips(),
    }).subscribe({
      next: (reports) => {
        this.destinations.set(
          reports.destinations.map((item) => ({ label: item.destination, value: item.totalPeople }))
        );
        this.topTrips.set(
          reports.topTrips.map((trip) => ({
            label: `${trip.name}, ${trip.destination}`,
            value: trip.registeredCount,
          }))
        );
        this.inactiveUsers.set(reports.inactiveUsers);
        this.availableCount.set(reports.availableTrips.length);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הדוחות. נסו שוב מאוחר יותר.');
        this.loading.set(false);
      },
    });
  }
}
