import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import type { TravelCategory, TravelRecord, TravelSearchFilters } from './travel.types.js';

interface TravelRow {
  id: string;
  travel_code: string;
  name: string;
  category: TravelCategory;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  price_paise: number;
  total_seats: number;
  available_seats: number;
  created_at: string;
  updated_at: string;
}

function mapRow(row: TravelRow): TravelRecord {
  return {
    id: row.id,
    travelCode: row.travel_code,
    name: row.name,
    category: row.category,
    origin: row.origin,
    destination: row.destination,
    departureTime: row.departure_time,
    arrivalTime: row.arrival_time,
    pricePaise: row.price_paise,
    totalSeats: row.total_seats,
    availableSeats: row.available_seats,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class TravelRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  public findById(id: string): TravelRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM travels WHERE id = ?')
      .get(id) as TravelRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public findByCode(travelCode: string): TravelRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM travels WHERE LOWER(travel_code) = LOWER(?)')
      .get(travelCode) as TravelRow | undefined;
    return row ? mapRow(row) : undefined;
  }

  public listUpcoming(nowIso: string): TravelRecord[] {
    const rows = this.db
      .prepare(
        'SELECT * FROM travels WHERE departure_time > ? ORDER BY departure_time ASC, travel_code ASC',
      )
      .all(nowIso) as unknown as TravelRow[];
    return rows.map(mapRow);
  }

  public searchUpcoming(filters: TravelSearchFilters, nowIso: string): TravelRecord[] {
    const conditions: string[] = ['departure_time > ?'];
    const params: SQLInputValue[] = [nowIso];

    if (filters.name) {
      conditions.push('LOWER(name) LIKE ?');
      params.push(`%${filters.name.toLowerCase()}%`);
    }
    if (filters.travelCode) {
      conditions.push('LOWER(travel_code) LIKE ?');
      params.push(`%${filters.travelCode.toLowerCase()}%`);
    }
    if (filters.origin) {
      conditions.push('LOWER(origin) LIKE ?');
      params.push(`%${filters.origin.toLowerCase()}%`);
    }
    if (filters.destination) {
      conditions.push('LOWER(destination) LIKE ?');
      params.push(`%${filters.destination.toLowerCase()}%`);
    }
    if (filters.category) {
      conditions.push('category = ?');
      params.push(filters.category);
    }
    if (filters.departureFrom) {
      conditions.push('departure_time >= ?');
      params.push(filters.departureFrom);
    }
    if (filters.departureTo) {
      conditions.push('departure_time <= ?');
      params.push(filters.departureTo);
    }
    if (filters.minPricePaise !== undefined) {
      conditions.push('price_paise >= ?');
      params.push(filters.minPricePaise);
    }
    if (filters.maxPricePaise !== undefined) {
      conditions.push('price_paise <= ?');
      params.push(filters.maxPricePaise);
    }
    if (filters.onlyAvailable) {
      conditions.push('available_seats > 0');
    }

    const sql = `SELECT * FROM travels WHERE ${conditions.join(' AND ')} ORDER BY departure_time ASC, travel_code ASC`;
    const rows = this.db.prepare(sql).all(...params) as unknown as TravelRow[];
    return rows.map(mapRow);
  }

  public create(travel: TravelRecord): TravelRecord {
    this.db
      .prepare(
        `INSERT INTO travels (
          id, travel_code, name, category, origin, destination,
          departure_time, arrival_time, price_paise, total_seats, available_seats,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        travel.id,
        travel.travelCode,
        travel.name,
        travel.category,
        travel.origin,
        travel.destination,
        travel.departureTime,
        travel.arrivalTime,
        travel.pricePaise,
        travel.totalSeats,
        travel.availableSeats,
        travel.createdAt,
        travel.updatedAt,
      );

    return travel;
  }

  public update(travel: TravelRecord): TravelRecord {
    this.db
      .prepare(
        `UPDATE travels SET
          travel_code = ?, name = ?, category = ?, origin = ?, destination = ?,
          departure_time = ?, arrival_time = ?, price_paise = ?,
          total_seats = ?, available_seats = ?, updated_at = ?
        WHERE id = ?`,
      )
      .run(
        travel.travelCode,
        travel.name,
        travel.category,
        travel.origin,
        travel.destination,
        travel.departureTime,
        travel.arrivalTime,
        travel.pricePaise,
        travel.totalSeats,
        travel.availableSeats,
        travel.updatedAt,
        travel.id,
      );

    return travel;
  }

  public deleteById(id: string): boolean {
    const result = this.db.prepare('DELETE FROM travels WHERE id = ?').run(id);
    return result.changes > 0;
  }

  public addSeats(id: string, seats: number, updatedAt: string): TravelRecord | undefined {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = this.db
        .prepare(
          'UPDATE travels SET total_seats = total_seats + ?, available_seats = available_seats + ?, updated_at = ? WHERE id = ?',
        )
        .run(seats, seats, updatedAt, id);

      if (result.changes !== 1) {
        this.db.exec('ROLLBACK;');
        return undefined;
      }

      const updated = this.findById(id);
      this.db.exec('COMMIT;');
      return updated;
    } catch (error) {
      this.db.exec('ROLLBACK;');
      throw error;
    }
  }
}
