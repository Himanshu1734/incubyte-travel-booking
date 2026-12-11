import type { TravelSearchParams, TravelServiceItem } from '../types/travel.ts';
import { requestJson } from './http.ts';

export async function listTravels(token: string): Promise<TravelServiceItem[]> {
  const data = await requestJson<{ travels: TravelServiceItem[] }>('/travels', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.travels;
}

export async function searchTravels(
  token: string,
  params: TravelSearchParams,
): Promise<TravelServiceItem[]> {
  const query = new URLSearchParams();
  if (params.name) query.set('name', params.name);
  if (params.travelCode) query.set('travelCode', params.travelCode);
  if (params.origin) query.set('origin', params.origin);
  if (params.destination) query.set('destination', params.destination);
  if (params.category) query.set('category', params.category);
  if (params.departureFrom) query.set('departureFrom', params.departureFrom);
  if (params.departureTo) query.set('departureTo', params.departureTo);
  if (params.minPricePaise !== undefined) query.set('minPricePaise', String(params.minPricePaise));
  if (params.maxPricePaise !== undefined) query.set('maxPricePaise', String(params.maxPricePaise));
  if (params.onlyAvailable) query.set('onlyAvailable', 'true');

  const qs = query.toString();
  const data = await requestJson<{ travels: TravelServiceItem[] }>(
    `/travels/search${qs ? `?${qs}` : ''}`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return data.travels;
}

export async function getTravelById(token: string, id: string): Promise<TravelServiceItem> {
  const data = await requestJson<{ travel: TravelServiceItem }>(`/travels/${id}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.travel;
}
