import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TripImage } from '../../components/trip-image/trip-image';

@Component({
  imports: [RouterLink, TripImage],
  selector: 'app-not-found',
  styleUrl: './not-found.css',
  templateUrl: './not-found.html',
})
export class NotFound {}
