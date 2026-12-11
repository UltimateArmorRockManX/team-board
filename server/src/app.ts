import express, { type ErrorRequestHandler } from 'express';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { db } from './db.js';
import { config } from './config.js';

export const app = express();
app.disable('x-powered-by');
if (config.production) app.set('trust proxy', 1);
app.use((req, res, next) => {
  const requestId = randomUUID();
  const start = performance.now();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  res.setHeader('Cache-Control', 'no-store');
  if (config.production) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.on('finish', () => {
    if (process.env.NODE_ENV !== 'test') console.log(JSON.stringify({
      level: res.statusCode >= 500 ? 50 : 30, event: 'request', requestId,
      method: req.method, path: req.path, status: res.statusCode,
      durationMs: Math.round((performance.now() - start) * 100) / 100,
    }));
  });
  const origin = req.get('origin');
  if (origin) {
    const allowed = config.allowedOrigins.length ? config.allowedOrigins : ['http://127.0.0.1:5173', 'http://localhost:5173'];
    res.vary('Origin');
    if (!allowed.includes(origin)) { res.status(403).json({ error: 'Origin not allowed', requestId }); return; }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'X-Request-Id');
  }
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  next();
});
// Public read, shared server-side token for writes. No token in browser storage.
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD'].includes(req.method)) { next(); return; }
  if (config.writeToken) {
    const supplied = Buffer.from(req.get('authorization')?.match(/^Bearer (.+)$/i)?.[1] ?? '');
    const expected = Buffer.from(config.writeToken);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      res.status(401).json({ error: 'Write access requires a valid board token', requestId: res.locals.requestId }); return;
    }
  }
  next();
});
app.use(express.json({ limit: '16kb' }));

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
const taskInput = z.object({
  title: z.string({ error: 'Title is required' }).trim().min(1, 'Title is required').max(80, 'Title must be at most 80 characters'),
  assignee: z.string().trim().max(60).default(''),
  status: z.enum(['todo', 'doing', 'done']).default('todo'),
  dueDate: z.string().refine(validDate, 'Deadline must be a valid YYYY-MM-DD date').nullable().default(null),
}).strict();
function idOf(raw: string) {
  return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) && Number(raw) > 0 && Number(raw) <= 2147483647 ? Number(raw) : null;
}
app.get('/health', async (_req, res) => {
  try { await db.$queryRaw`SELECT 1`; res.json({ status: 'ok', db: 'ok' }); }
  catch { res.status(503).json({ error: 'Database unavailable', requestId: res.locals.requestId }); }
});
app.get('/api/tasks', async (_req, res) => { res.json(await db.task.findMany({ orderBy: { id: 'desc' } })); });
app.get('/api/tasks/:id', async (req, res) => {
  const id = idOf(req.params.id);
  if (id === null) { res.status(400).json({ error: 'Invalid task id' }); return; }
  const task = await db.task.findUnique({ where: { id } });
  if (!task) { res.status(404).json({ error: 'Task not found' }); return; }
  res.json(task);
});
app.post('/api/tasks', async (req, res) => {
  const input = taskInput.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: input.error.issues[0].message }); return; }
  res.status(201).json(await db.task.create({ data: input.data }));
});
app.put('/api/tasks/:id', async (req, res) => {
  const id = idOf(req.params.id);
  if (id === null) { res.status(400).json({ error: 'Invalid task id' }); return; }
  const input = taskInput.safeParse(req.body);
  if (!input.success) { res.status(400).json({ error: input.error.issues[0].message }); return; }
  res.json(await db.task.update({ where: { id }, data: input.data }));
});
app.delete('/api/tasks/:id', async (req, res) => {
  const id = idOf(req.params.id);
  if (id === null) { res.status(400).json({ error: 'Invalid task id' }); return; }
  await db.task.delete({ where: { id } }); res.status(204).end();
});
app.use((_req, res) => { res.status(404).json({ error: 'Route not found' }); });
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') { res.status(404).json({ error: 'Task not found' }); return; }
  if (error instanceof SyntaxError && 'body' in error) { res.status(400).json({ error: 'Invalid JSON' }); return; }
  if (error?.type === 'entity.too.large') { res.status(413).json({ error: 'Request too large' }); return; }
  // Only stack frames: messages may contain DB URLs or submitted values.
  console.error(JSON.stringify({ level: 50, event: 'request_error', requestId: res.locals.requestId,
    stack: error instanceof Error ? error.stack?.split('\n').filter(line => /^\s+at /.test(line)).join('\n') : undefined }));
  res.status(500).json({ error: 'Internal error', requestId: res.locals.requestId });
};
app.use(errorHandler);
