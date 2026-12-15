import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip';
import { TripImage } from '../trip-image/trip-image';

@Component({
  imports: [DatePipe, RouterLink, TripImage],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  trip = input.required<Trip>();
  showAdminActions = input(false);   // האם להציג כפתורי Admin
  deleteClicked = output<Trip>();    // מודיע שלחצו "מחיקה" על הטיול

  isPast = computed(() => new Date(this.trip().date).getTime() < new Date().setHours(0, 0, 0, 0));
  seatsLeft = computed(() => this.trip().maxPeople - this.trip().registeredCount);

  // התווית שעל התמונה (ריק = בלי תווית)
  badge = computed(() => {
    if (this.isPast()) return 'הטיול כבר יצא';
    if (this.seatsLeft() <= 0) return 'אין מקום';
    if (this.seatsLeft() <= 5) return 'מקומות אחרונים';
    return '';
  });
}
