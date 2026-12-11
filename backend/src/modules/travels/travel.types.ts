export const TRAVEL_CATEGORIES = ['Bus', 'Train', 'Flight'] as const;

export type TravelCategory = (typeof TRAVEL_CATEGORIES)[number];

export interface TravelRecord {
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

export interface CreateTravelInput {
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
}

export type UpdateTravelInput = CreateTravelInput;

export interface TravelSearchFilters {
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
