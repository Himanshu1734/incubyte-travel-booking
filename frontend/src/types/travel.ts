export type TravelCategory = 'Bus' | 'Train' | 'Flight';

export interface TravelServiceItem {
  id: string;
  travelCode: string;
  name: string;
  category: TravelCategory;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  pricePaise: number;
  totalSeats: number;
  availableSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface TravelSearchParams {
  name?: string;
  travelCode?: string;
  origin?: string;
  destination?: string;
  category?: TravelCategory;
  departureFrom?: string;
  departureTo?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  onlyAvailable?: boolean;
}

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

export interface BookingItem {
  id: string;
  bookingReference: string;
  userId: string;
  travelId: string;
  seats: number;
  seatNumbers?: string[];
  unitPricePaise: number;
  totalPricePaise: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  travel: BookingTravelSummary;
}

export interface TravelSeatAvailability {
  travelId: string;
  category: string;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: string[];
}
