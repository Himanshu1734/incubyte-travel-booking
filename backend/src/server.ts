import { createApp } from './app.js';
import { getConfig } from './config/env.js';
import { createDatabaseConnection, initializeDatabase } from './db/database.js';

const config = getConfig();
const db = createDatabaseConnection(config.databasePath);
initializeDatabase(db);

const app = createApp({ corsOrigin: config.corsOrigin });

const server = app.listen(config.port, () => {
  console.log(`Travel Booking backend listening on http://localhost:${config.port}`);
});

function shutdown(): void {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
