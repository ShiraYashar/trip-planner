import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TripService } from '../../services/trip-service';
import { Trip } from '../../models/trip';
import { HttpErrorResponse } from '@angular/common/http';
import { TripImage } from '../../components/trip-image/trip-image';
import { TripBooking } from '../../components/trip-booking/trip-booking';

@Component({
  imports: [DatePipe, RouterLink, TripBooking, TripImage],
  selector: 'app-trip-details',
  styleUrl: './trip-details.css',
  templateUrl: './trip-details.html',
})
export class TripDetails implements OnInit{
  private tripService = inject(TripService);

  id = input.required<string>();          // ה-id מהכתובת (/home/trip-details/5 → "5")
  trip = signal<Trip | null>(null);       // הטיול (null = עוד לא נטען)
  loading = signal(true);                 // האם עדיין טוענים מהשרת
  errorMessage = signal('');              // הודעת שגיאה (ריק = אין שגיאה)

  // רץ פעם אחת כשהדף נפתח
  ngOnInit(): void {
    this.loadTrip();
  }

  // מביאה את הטיול מהשרת (נקראת גם אחרי הרשמה/ביטול - כדי לעדכן את מספר הנרשמים)
  loadTrip(): void {
    this.tripService.getTripById(Number(this.id())).subscribe({
      // הצלחה - השרת החזיר את הטיול
      next: (trip) => {
        this.trip.set(trip);
        this.loading.set(false);
      },
      // כישלון - הטיול לא קיים, או שהשרת לא זמין
      error: (err: HttpErrorResponse) => {
        // 404 = אין טיול עם ה-id הזה, 400 = ה-id בכתובת הוא לא מספר
        if (err.status === 404 || err.status === 400) {
          this.errorMessage.set('הטיול לא נמצא');
        } else {
          this.errorMessage.set('לא הצלחנו לטעון את הטיול. נסו שוב מאוחר יותר.');
        }
        this.loading.set(false);
      },
    });
  }
}
