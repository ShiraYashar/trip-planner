import { Component, computed, input, signal } from '@angular/core';

// ערכות צבעים לאיור: שמיים למעלה, שמיים למטה, שמש, רקע רחוק, אמצע, קדמה
const PALETTES = [
  ['#ffd9a0', '#ff9e80', '#fff3c4', '#d9658b', '#8c3f78', '#43265c'],
  ['#8fd8ee', '#e4f7f2', '#ffd34d', '#7fbfb0', '#2f8f83', '#0f5257'],
  ['#ff8a5c', '#ffd27a', '#fff0b8', '#e0563f', '#9c2f47', '#4a1c3a'],
  ['#16325c', '#4a6fa5', '#f7ebc3', '#2b4a7c', '#1b3259', '#0e1d38'],
  ['#bfe6ff', '#fdeed6', '#ff8f6b', '#a5c979', '#5c9a55', '#2a5c43'],
];
const SCENES = ['city', 'mountains', 'sea', 'balloon'];

// תמונת טיול. אם אין תמונה או שהיא לא נטענה - מציגה איור, קבוע לכל יעד
@Component({
  selector: 'app-trip-image',
  styleUrl: './trip-image.css',
  templateUrl: './trip-image.html',
})
export class TripImage {
  src = input('');
  destination = input.required<string>();

  private failedSrc = signal('');   // תמונה שהטעינה שלה נכשלה
  showPhoto = computed(() => this.src() !== '' && this.src() !== this.failedSrc());

  // מספר קבוע לפי שם היעד - כך אותו יעד מקבל תמיד את אותו איור
  private seed = computed(() =>
    [...this.destination()].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) % 9973
  );
  scene = computed(() => SCENES[this.seed() % SCENES.length]);
  colors = computed(() => PALETTES[this.seed() % PALETTES.length]);
  sky = computed(() => `linear-gradient(${this.colors()[0]}, ${this.colors()[1]})`);

  onError(): void {
    this.failedSrc.set(this.src());
  }
}
