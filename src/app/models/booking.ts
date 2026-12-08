export interface Booking {
  id: number;
  userId: number;
  tripId: number;
  people: number;
  createdAt: string;
  status: string;
}
