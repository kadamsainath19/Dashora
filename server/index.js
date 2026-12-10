import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createApp } from './app.js';
import { createDatabase } from './database.js';

const databasePath = process.env.DATABASE_PATH || 'data/dashora.sqlite';
mkdirSync(dirname(databasePath), { recursive: true });
const db = createDatabase(databasePath);
const server = createApp(db).listen(process.env.PORT || 3001, () => {
  console.log(`Dashora API listening on http://localhost:${process.env.PORT || 3001}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
