import { Component, inject, OnInit, signal } from '@angular/core';
import { TripService } from '../../services/trip-service';
import { Trip } from '../../models/trip';
import { TripList } from '../../components/trip-list/trip-list';

@Component({
  imports: [TripList],
  selector: 'app-all-trips',
  styleUrl: './all-trips.css',
  templateUrl: './all-trips.html',
})
export class AllTrips implements OnInit{
  private tripService = inject(TripService);

  trips = signal<Trip[]>([]);       // רשימת הטיולים שמוצגים
  loading = signal(true);           // האם עדיין טוענים מהשרת
  errorMessage = signal('');        // הודעת שגיאה (ריק = אין שגיאה)
 
   // רץ פעם אחת כשהדף נפתח
  ngOnInit(): void {
    this.tripService.getTrips(1, 6).subscribe({
      // הצלחה - השרת החזיר עמוד של טיולים
      next: (page) => {
        this.trips.set(page.items);
        this.loading.set(false);
      },
       // כישלון - השרת לא זמין או החזיר שגיאה
      error: () => {
        this.errorMessage.set('לא הצלחנו לטעון את הטיולים. נסו שוב מאוחר יותר.');
        this.loading.set(false);
      },
    });
  }
}

