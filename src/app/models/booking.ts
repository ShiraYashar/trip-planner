export interface Booking {
  id: number;
  people: number;
  createdAt: string;
  status: string;

  // פרטי הטיול
  tripId: number;
  tripName: string;
  destination: string;
  tripDate: string;
  price: number;
  imageUrl: string;

  // שדות שהשרת מחשב
  totalPrice: number;   // מחיר כולל = מחיר × מספר אנשים
  canCancel: boolean;   // האם עוד אפשר לבטל (עד 3 ימים לפני הטיול)
}