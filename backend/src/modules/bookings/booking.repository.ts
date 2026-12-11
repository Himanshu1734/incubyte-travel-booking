import type { DatabaseSync } from 'node:sqlite';
import type { BookingRecord, BookingStatus, BookingWithTravel } from './booking.types.js';

interface BookingJoinRow {
  id: string;
  booking_reference: string;
  user_id: string;
  travel_id: string;
  seats: number;
  unit_price_paise: number;
  total_price_paise: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
  travel_code: string;
  travel_name: string;
  travel_category: string;
  travel_origin: string;
  travel_destination: string;
  travel_departure_time: string;
  travel_arrival_time: string;
}

function mapJoinRow(row: BookingJoinRow): BookingWithTravel {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    userId: row.user_id,
    travelId: row.travel_id,
    seats: row.seats,
    unitPricePaise: row.unit_price_paise,
    totalPricePaise: row.total_price_paise,
    status: row.status,
    bookedAt: row.booked_at,
    cancelledAt: row.cancelled_at,
    travel: {
      id: row.travel_id,
      travelCode: row.travel_code,
      name: row.travel_name,
      category: row.travel_category,
      origin: row.travel_origin,
      destination: row.travel_destination,
      departureTime: row.travel_departure_time,
      arrivalTime: row.travel_arrival_time,
    },
  };
}

export class BookingRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  public runInTransaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE;');
    try {
      const result = fn();
      this.db.exec('COMMIT;');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK;');
      throw error;
    }
  }

  public decrementSeatsIfAvailable(travelId: string, seats: number, updatedAt: string): boolean {
    const result = this.db
      .prepare(
        'UPDATE travels SET available_seats = available_seats - ?, updated_at = ? WHERE id = ? AND available_seats >= ?',
      )
      .run(seats, updatedAt, travelId, seats);
    return result.changes === 1;
  }

  public restoreSeats(travelId: string, seats: number, updatedAt: string): boolean {
    const result = this.db
      .prepare(
        'UPDATE travels SET available_seats = available_seats + ?, updated_at = ? WHERE id = ? AND available_seats + ? <= total_seats',
      )
      .run(seats, updatedAt, travelId, seats);
    return result.changes === 1;
  }

  public create(booking: BookingRecord): BookingRecord {
    this.db
      .prepare(
        `INSERT INTO bookings (
          id, booking_reference, user_id, travel_id, seats,
          unit_price_paise, total_price_paise, status, booked_at, cancelled_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        booking.id,
        booking.bookingReference,
        booking.userId,
        booking.travelId,
        booking.seats,
        booking.unitPricePaise,
        booking.totalPricePaise,
        booking.status,
        booking.bookedAt,
        booking.cancelledAt,
      );
    return booking;
  }

  public findByUserId(userId: string): BookingWithTravel[] {
    const rows = this.db
      .prepare(
        `SELECT
          b.id, b.booking_reference, b.user_id, b.travel_id, b.seats,
          b.unit_price_paise, b.total_price_paise, b.status, b.booked_at, b.cancelled_at,
          t.travel_code, t.name AS travel_name, t.category AS travel_category,
          t.origin AS travel_origin, t.destination AS travel_destination,
          t.departure_time AS travel_departure_time, t.arrival_time AS travel_arrival_time
        FROM bookings b
        INNER JOIN travels t ON t.id = b.travel_id
        WHERE b.user_id = ?
        ORDER BY b.booked_at DESC, b.id DESC`,
      )
      .all(userId) as unknown as BookingJoinRow[];

    return rows.map(mapJoinRow);
  }

  public findById(id: string): BookingWithTravel | undefined {
    const row = this.db
      .prepare(
        `SELECT
          b.id, b.booking_reference, b.user_id, b.travel_id, b.seats,
          b.unit_price_paise, b.total_price_paise, b.status, b.booked_at, b.cancelled_at,
          t.travel_code, t.name AS travel_name, t.category AS travel_category,
          t.origin AS travel_origin, t.destination AS travel_destination,
          t.departure_time AS travel_departure_time, t.arrival_time AS travel_arrival_time
        FROM bookings b
        INNER JOIN travels t ON t.id = b.travel_id
        WHERE b.id = ?`,
      )
      .get(id) as BookingJoinRow | undefined;

    return row ? mapJoinRow(row) : undefined;
  }

  public markCancelledIfConfirmed(id: string, cancelledAt: string): boolean {
    const result = this.db
      .prepare(
        "UPDATE bookings SET status = 'CANCELLED', cancelled_at = ? WHERE id = ? AND status = 'CONFIRMED'",
      )
      .run(cancelledAt, id);
    return result.changes === 1;
  }

  public countConfirmedSeatsForTravel(travelId: string): number {
    const row = this.db
      .prepare(
        "SELECT COALESCE(SUM(seats), 0) AS total FROM bookings WHERE travel_id = ? AND status = 'CONFIRMED'",
      )
      .get(travelId) as { total: number };
    return row.total;
  }

  public countAllForTravel(travelId: string): number {
    const row = this.db
      .prepare('SELECT COUNT(*) AS total FROM bookings WHERE travel_id = ?')
      .get(travelId) as { total: number };
    return row.total;
  }
}
