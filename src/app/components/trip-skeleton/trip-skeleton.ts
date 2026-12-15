import { Component } from '@angular/core';

// כרטיסים ריקים שמוצגים בזמן שהטיולים נטענים
@Component({
  selector: 'app-trip-skeleton',
  styleUrl: './trip-skeleton.css',
  template: `
    <p role="status">טוען טיולים...</p>
    <div class="grid" aria-hidden="true">
      <div class="card"></div>
      <div class="card"></div>
      <div class="card"></div>
    </div>
  `,
})
export class TripSkeleton {}
