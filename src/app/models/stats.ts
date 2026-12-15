// מבנה הדוחות שהשרת מחזיר

// GET /stats/top-trips
export interface TopTrip {
  tripId: number;
  name: string;
  destination: string;
  registeredCount: number;
}

// GET /stats/destinations
export interface DestinationStat {
  destination: string;
  totalPeople: number;
}
