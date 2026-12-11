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
  { travelCode: 'DEMO-BUS-017', name: 'Demo Royal Rajasthan', category: 'Bus', origin: 'Delhi', destination: 'Jaipur', daysFromNow: 2, durationHours: 6, pricePaise: 68000, totalSeats: 40, availableSeats: 25 },
  { travelCode: 'DEMO-TRN-018', name: 'Demo Golden Temple Mail', category: 'Train', origin: 'Mumbai', destination: 'Delhi', daysFromNow: 4, durationHours: 16, pricePaise: 145000, totalSeats: 160, availableSeats: 90 },
  { travelCode: 'DEMO-FLT-019', name: 'Demo Pink City Jet', category: 'Flight', origin: 'Mumbai', destination: 'Jaipur', daysFromNow: 3, durationHours: 2, pricePaise: 390000, totalSeats: 160, availableSeats: 44 },
  { travelCode: 'DEMO-BUS-020', name: 'Demo Lake City Express', category: 'Bus', origin: 'Ahmedabad', destination: 'Udaipur', daysFromNow: 2, durationHours: 5, pricePaise: 52000, totalSeats: 36, availableSeats: 18 },
  { travelCode: 'DEMO-TRN-021', name: 'Demo Konkan Kanya', category: 'Train', origin: 'Mumbai', destination: 'Goa', daysFromNow: 5, durationHours: 11, pricePaise: 92000, totalSeats: 140, availableSeats: 76 },
  { travelCode: 'DEMO-FLT-022', name: 'Demo Sunbird Air', category: 'Flight', origin: 'Delhi', destination: 'Goa', daysFromNow: 6, durationHours: 3, pricePaise: 510000, totalSeats: 180, availableSeats: 52 },
  { travelCode: 'DEMO-BUS-023', name: 'Demo Deccan Volvo', category: 'Bus', origin: 'Bengaluru', destination: 'Goa', daysFromNow: 3, durationHours: 11, pricePaise: 125000, totalSeats: 40, availableSeats: 15 },
  { travelCode: 'DEMO-TRN-024', name: 'Demo Shatabdi Link', category: 'Train', origin: 'Ahmedabad', destination: 'Mumbai', daysFromNow: 4, durationHours: 7, pricePaise: 89000, totalSeats: 130, availableSeats: 68 },
  { travelCode: 'DEMO-FLT-025', name: 'Demo Western Wings', category: 'Flight', origin: 'Ahmedabad', destination: 'Goa', daysFromNow: 7, durationHours: 2, pricePaise: 430000, totalSeats: 150, availableSeats: 31 },
  { travelCode: 'DEMO-BUS-026', name: 'Demo Surat Intercity', category: 'Bus', origin: 'Surat', destination: 'Mumbai', daysFromNow: 2, durationHours: 5, pricePaise: 48000, totalSeats: 44, availableSeats: 29 },
  { travelCode: 'DEMO-TRN-027', name: 'Demo Udaipur City Express', category: 'Train', origin: 'Jaipur', destination: 'Udaipur', daysFromNow: 5, durationHours: 7, pricePaise: 64000, totalSeats: 110, availableSeats: 58 },
  { travelCode: 'DEMO-FLT-028', name: 'Demo Metro Shuttle', category: 'Flight', origin: 'Delhi', destination: 'Mumbai', daysFromNow: 3, durationHours: 2, pricePaise: 470000, totalSeats: 180, availableSeats: 64 },
  { travelCode: 'DEMO-BUS-029', name: 'Demo Pune Express Coach', category: 'Bus', origin: 'Pune', destination: 'Ahmedabad', daysFromNow: 6, durationHours: 12, pricePaise: 115000, totalSeats: 38, availableSeats: 20 },
  { travelCode: 'DEMO-TRN-030', name: 'Demo Karnataka Mail', category: 'Train', origin: 'Pune', destination: 'Bengaluru', daysFromNow: 8, durationHours: 15, pricePaise: 112000, totalSeats: 150, availableSeats: 82 },
  { travelCode: 'DEMO-FLT-031', name: 'Demo Marwar Air', category: 'Flight', origin: 'Delhi', destination: 'Udaipur', daysFromNow: 4, durationHours: 1, pricePaise: 380000, totalSeats: 140, availableSeats: 27 },
  { travelCode: 'DEMO-BUS-032', name: 'Demo Goa Beach Liner', category: 'Bus', origin: 'Mumbai', destination: 'Goa', daysFromNow: 5, durationHours: 12, pricePaise: 130000, totalSeats: 40, availableSeats: 0 },
  { travelCode: 'DEMO-TRN-033', name: 'Demo Rajdhani Demo', category: 'Train', origin: 'Delhi', destination: 'Ahmedabad', daysFromNow: 6, durationHours: 12, pricePaise: 138000, totalSeats: 160, availableSeats: 74 },
  { travelCode: 'DEMO-FLT-034', name: 'Demo IT Hub Express', category: 'Flight', origin: 'Pune', destination: 'Bengaluru', daysFromNow: 4, durationHours: 2, pricePaise: 350000, totalSeats: 160, availableSeats: 49 },
  { travelCode: 'DEMO-BUS-035', name: 'Demo Heritage Sleeper', category: 'Bus', origin: 'Udaipur', destination: 'Jaipur', daysFromNow: 7, durationHours: 7, pricePaise: 76000, totalSeats: 36, availableSeats: 16 },
  { travelCode: 'DEMO-TRN-036', name: 'Demo Coastal Rail', category: 'Train', origin: 'Surat', destination: 'Goa', daysFromNow: 9, durationHours: 14, pricePaise: 105000, totalSeats: 120, availableSeats: 63 },
  { travelCode: 'DEMO-FLT-037', name: 'Demo Royal Air', category: 'Flight', origin: 'Jaipur', destination: 'Bengaluru', daysFromNow: 8, durationHours: 3, pricePaise: 490000, totalSeats: 170, availableSeats: 35 },
  { travelCode: 'DEMO-BUS-038', name: 'Demo Capital Sleeper', category: 'Bus', origin: 'Ahmedabad', destination: 'Delhi', daysFromNow: 5, durationHours: 15, pricePaise: 142000, totalSeats: 40, availableSeats: 12 },
  { travelCode: 'DEMO-TRN-039', name: 'Demo Deccan Odyssey Demo', category: 'Train', origin: 'Mumbai', destination: 'Bengaluru', daysFromNow: 10, durationHours: 18, pricePaise: 155000, totalSeats: 140, availableSeats: 51 },
  { travelCode: 'DEMO-FLT-040', name: 'Demo Diamond Air', category: 'Flight', origin: 'Surat', destination: 'Delhi', daysFromNow: 6, durationHours: 2, pricePaise: 405000, totalSeats: 150, availableSeats: 42 },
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
