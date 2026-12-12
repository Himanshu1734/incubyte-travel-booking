export type TransportCategory = 'Bus' | 'Train' | 'Flight';

const BUS_COLS = ['A', 'B', 'C', 'D'] as const;
const FLIGHT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const TRAIN_SEATS_PER_COACH = 24;

export function generateSeatNumbers(category: string, totalSeats: number): string[] {
  const seats: string[] = [];
  if (category === 'Bus') {
    for (let i = 0; i < totalSeats; i++) {
      const row = Math.floor(i / 4) + 1;
      const col = BUS_COLS[i % 4];
      seats.push(`${row}${col}`);
    }
    return seats;
  }

  if (category === 'Flight') {
    for (let i = 0; i < totalSeats; i++) {
      const row = Math.floor(i / 6) + 1;
      const col = FLIGHT_COLS[i % 6];
      seats.push(`${row}${col}`);
    }
    return seats;
  }

  // Train: Coach-wise seat & berth numbering (S1-1 .. S1-24, S2-1 ..)
  for (let i = 0; i < totalSeats; i++) {
    const coach = Math.floor(i / TRAIN_SEATS_PER_COACH) + 1;
    const seatInCoach = (i % TRAIN_SEATS_PER_COACH) + 1;
    seats.push(`S${coach}-${seatInCoach}`);
  }
  return seats;
}
