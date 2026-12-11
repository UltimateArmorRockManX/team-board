import { app } from './app.js';
import { db } from './db.js';
import { config } from './config.js';
const server = app.listen(config.port, config.host, () => console.log(JSON.stringify({ level: 30, event: 'listening', port: config.port })));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { void db.$disconnect().then(() => process.exit(0)); }));
