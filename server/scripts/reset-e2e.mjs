import { PrismaClient } from '@prisma/client';
if (process.env.DATABASE_URL !== 'file:./e2e.db') throw new Error('Refuse to reset any database except isolated e2e.db');
const db = new PrismaClient();
try { await db.task.deleteMany(); } finally { await db.$disconnect(); }
