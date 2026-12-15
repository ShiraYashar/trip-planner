// הסינון והמיון שהמשתמש בחר (ריק או null = בלי סינון)
export interface TripQuery {
  destination: string;
  fromDate: string;
  toDate: string;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'date' | 'price';
  sortDir: 'asc' | 'desc';
}