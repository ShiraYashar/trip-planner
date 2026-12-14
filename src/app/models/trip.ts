export interface Trip {
  id: number;
  name: string;
  destination: string;
  date: string;
  price: number;
  maxPeople: number;
  description: string;
  imageUrl: string;
  registeredCount: number;
  tags: string[];
}
