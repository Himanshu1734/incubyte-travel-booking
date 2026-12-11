import { createApp } from './app.js';
import { getConfig } from './config/env.js';

const config = getConfig();
const app = createApp({ corsOrigin: config.corsOrigin });

app.listen(config.port, () => {
  console.log(`Travel Booking backend listening on http://localhost:${config.port}`);
});
