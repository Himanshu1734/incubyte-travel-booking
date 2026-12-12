export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingTravelSummary {
  id: string;
  travelCode: string;
  name: string;
  category: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
}

export interface BookingRecord {
  id: string;
  bookingReference: string;
  userId: string;
  travelId: string;
  seats: number;
  unitPricePaise: number;
  totalPricePaise: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}

export interface BookingWithTravel extends BookingRecord {
  seatNumbers: string[];
  travel: BookingTravelSummary;
}

export interface TravelSeatAvailability {
  travelId: string;
  category: string;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: string[];
}
