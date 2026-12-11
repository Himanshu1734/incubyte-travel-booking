import type { BookingItem } from '../types/travel.ts';
import { requestJson } from './http.ts';

export async function bookTravel(
  token: string,
  travelId: string,
  seats: number,
): Promise<BookingItem> {
  const data = await requestJson<{ booking: BookingItem }>(`/travels/${travelId}/book`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ seats }),
  });
  return data.booking;
}

export async function getMyBookings(token: string): Promise<BookingItem[]> {
  const data = await requestJson<{ bookings: BookingItem[] }>('/bookings/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.bookings;
}

export async function cancelBooking(token: string, bookingId: string): Promise<BookingItem> {
  const data = await requestJson<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.booking;
}
