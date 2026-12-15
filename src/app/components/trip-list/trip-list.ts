import { Component, input, output } from '@angular/core';
import { Trip } from '../../models/trip';
import { TripCard } from '../trip-card/trip-card';

// רשימת טיולים - רשת של כרטיסים (משמשת גם ב-All Trips וגם ב-My Trips)

@Component({
  imports: [TripCard],
  selector: 'app-trip-list',
  styleUrl: './trip-list.css',
  templateUrl: './trip-list.html',
})
export class TripList {
  trips = input.required<Trip[]>();
  showAdminActions = input(false);   // האם להציג כפתורי Admin בכרטיסים
  deleteClicked = output<Trip>();    // מעביר לדף את הטיול שביקשו למחוק
}
