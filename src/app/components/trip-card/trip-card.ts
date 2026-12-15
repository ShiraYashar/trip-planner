import { Component, input, output } from '@angular/core';import { RouterLink } from '@angular/router';
import { Trip } from '../../models/trip';

@Component({
  imports: [RouterLink],
  selector: 'app-trip-card',
  styleUrl: './trip-card.css',
  templateUrl: './trip-card.html',
})
export class TripCard {
  trip = input.required<Trip>();
  showAdminActions = input(false);   // האם להציג כפתורי Admin
  deleteClicked = output<Trip>();    // מודיע שלחצו "מחיקה" על הטיול
}
