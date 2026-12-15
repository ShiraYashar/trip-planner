import { Component, computed, input } from '@angular/core';

export interface BarItem {
  label: string;
  value: number;
}

// גרף עמודות אופקי פשוט - מקבל רשימה של שם ומספר
@Component({
  selector: 'app-bar-chart',
  styleUrl: './bar-chart.css',
  templateUrl: './bar-chart.html',
})
export class BarChart {
  items = input.required<BarItem[]>();

  // העמודה הארוכה ביותר היא 100%, והשאר ביחס אליה
  private max = computed(() => Math.max(1, ...this.items().map((item) => item.value)));

  percent(value: number): number {
    return (value / this.max()) * 100;
  }
}
