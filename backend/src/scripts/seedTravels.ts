import crypto from 'node:crypto';
import { getConfig } from '../config/env.js';
import { createDatabaseConnection, initializeDatabase } from '../db/database.js';
import { TravelRepository } from '../modules/travels/travel.repository.js';
import type { TravelCategory } from '../modules/travels/travel.types.js';

interface DemoTravelSeed {
  travelCode: string;
  name: string;
  category: TravelCategory;
  origin: string;
  destination: string;
  daysFromNow: number;
  durationHours: number;
  pricePaise: number;
  totalSeats: number;
  availableSeats: number;
}

const DEMO_TRAVELS: readonly DemoTravelSeed[] = [
  { travelCode: 'DEMO-BUS-001', name: 'Demo Gujarat Sleeper', category: 'Bus', origin: 'Ahmedabad', destination: 'Mumbai', daysFromNow: 2, durationHours: 9, pricePaise: 95000, totalSeats: 40, availableSeats: 28 },
  { travelCode: 'DEMO-TRN-002', name: 'Demo Western Express', category: 'Train', origin: 'Ahmedabad', destination: 'Surat', daysFromNow: 3, durationHours: 4, pricePaise: 45000, totalSeats: 120, availableSeats: 84 },
  { travelCode: 'DEMO-FLT-003', name: 'Demo Skyline Air', category: 'Flight', origin: 'Ahmedabad', destination: 'Delhi', daysFromNow: 4, durationHours: 2, pricePaise: 420000, totalSeats: 180, availableSeats: 42 },
  { travelCode: 'DEMO-BUS-004', name: 'Demo Sahyadri Coach', category: 'Bus', origin: 'Mumbai', destination: 'Pune', daysFromNow: 2, durationHours: 4, pricePaise: 55000, totalSeats: 45, availableSeats: 19 },
  { travelCode: 'DEMO-FLT-005', name: 'Demo Konkan Jet', category: 'Flight', origin: 'Mumbai', destination: 'Goa', daysFromNow: 5, durationHours: 1, pricePaise: 360000, totalSeats: 150, availableSeats: 33 },
  { travelCode: 'DEMO-TRN-006', name: 'Demo Deccan Queen', category: 'Train', origin: 'Pune', destination: 'Mumbai', daysFromNow: 3, durationHours: 3, pricePaise: 38000, totalSeats: 140, availableSeats: 95 },
  { travelCode: 'DEMO-FLT-007', name: 'Demo Capital Shuttle', category: 'Flight', origin: 'Delhi', destination: 'Bengaluru', daysFromNow: 6, durationHours: 3, pricePaise: 540000, totalSeats: 180, availableSeats: 61 },
  { travelCode: 'DEMO-TRN-008', name: 'Demo Pink City Mail', category: 'Train', origin: 'Delhi', destination: 'Jaipur', daysFromNow: 4, durationHours: 5, pricePaise: 62000, totalSeats: 110, availableSeats: 50 },
  { travelCode: 'DEMO-BUS-009', name: 'Demo Aravalli Travels', category: 'Bus', origin: 'Jaipur', destination: 'Udaipur', daysFromNow: 5, durationHours: 7, pricePaise: 78000, totalSeats: 36, availableSeats: 14 },
  { travelCode: 'DEMO-TRN-010', name: 'Demo Mewar Express', category: 'Train', origin: 'Udaipur', destination: 'Ahmedabad', daysFromNow: 7, durationHours: 5, pricePaise: 59000, totalSeats: 100, availableSeats: 72 },
  { travelCode: 'DEMO-BUS-011', name: 'Demo Diamond City Bus', category: 'Bus', origin: 'Surat', destination: 'Pune', daysFromNow: 4, durationHours: 8, pricePaise: 88000, totalSeats: 40, availableSeats: 22 },
  { travelCode: 'DEMO-FLT-012', name: 'Demo Garden City Air', category: 'Flight', origin: 'Bengaluru', destination: 'Goa', daysFromNow: 8, durationHours: 1, pricePaise: 340000, totalSeats: 160, availableSeats: 48 },
  { travelCode: 'DEMO-BUS-013', name: 'Demo Coastal Cruiser', category: 'Bus', origin: 'Pune', destination: 'Goa', daysFromNow: 6, durationHours: 10, pricePaise: 110000, totalSeats: 36, availableSeats: 11 },
  { travelCode: 'DEMO-FLT-014', name: 'Demo Heritage Flyer', category: 'Flight', origin: 'Jaipur', destination: 'Mumbai', daysFromNow: 9, durationHours: 2, pricePaise: 460000, totalSeats: 170, availableSeats: 55 },
  { travelCode: 'DEMO-TRN-015', name: 'Demo Sabarmati Link', category: 'Train', origin: 'Ahmedabad', destination: 'Jaipur', daysFromNow: 10, durationHours: 9, pricePaise: 82000, totalSeats: 120, availableSeats: 64 },
  { travelCode: 'DEMO-FLT-016', name: 'Demo Tech Corridor Air', category: 'Flight', origin: 'Bengaluru', destination: 'Mumbai', daysFromNow: 7, durationHours: 2, pricePaise: 410000, totalSeats: 180, availableSeats: 39 },
];

function main(): void {
  const config = getConfig();
  if (config.nodeEnv === 'production') {
    console.error('Refusing to run development seed in production environment.');
    process.exit(1);
  }

  const db = createDatabaseConnection(config.databasePath);
  try {
    initializeDatabase(db);
    const repo = new TravelRepository(db);
    const baseTime = Date.now();
    let inserted = 0;

    for (const item of DEMO_TRAVELS) {
      if (repo.findByCode(item.travelCode)) {
        continue;
      }

      const departure = new Date(baseTime + item.daysFromNow * 24 * 60 * 60 * 1000);
      const arrival = new Date(departure.getTime() + item.durationHours * 60 * 60 * 1000);
      const nowIso = new Date().toISOString();

      repo.create({
        id: crypto.randomUUID(),
        travelCode: item.travelCode,
        name: item.name,
        category: item.category,
        origin: item.origin,
        destination: item.destination,
        departureTime: departure.toISOString(),
        arrivalTime: arrival.toISOString(),
        pricePaise: item.pricePaise,
        totalSeats: item.totalSeats,
        availableSeats: item.availableSeats,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      inserted += 1;
    }

    console.log(`Demo travel seed complete. Inserted ${inserted} new records (${DEMO_TRAVELS.length} total templates).`);
  } finally {
    db.close();
  }
}

main();
