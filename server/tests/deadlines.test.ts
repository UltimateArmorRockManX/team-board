import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { app } from '../src/app.js';

const db = new PrismaClient();
beforeEach(async () => { await db.task.deleteMany(); });
afterAll(async () => { await db.$disconnect(); });

describe('US-05 deadline acceptance criteria (written before implementation)', () => {
  it('creates and reads a date-only deadline without timezone conversion', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Deadline', dueDate: '2026-12-15' });
    expect(created.status).toBe(201);
    const read = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(read.body.dueDate).toBe('2026-12-15');
  });
  it('defaults an omitted deadline to null', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'No deadline' });
    expect(res.status).toBe(201);
    expect(res.body.dueDate).toBeNull();
  });
  it.each(['2026-02-30', '2025-02-29', '2026-13-01', '2026-00-10', '2026-12-00', '2026-1-01', 'tomorrow', '0000-01-01'])('rejects invalid calendar date %s without writing', async dueDate => {
    const res = await request(app).post('/api/tasks').send({ title: 'Invalid', dueDate });
    expect(res.status).toBe(400);
    expect(await db.task.count()).toBe(0);
  });
  it('accepts leap day and clears a saved deadline explicitly', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Leap day', dueDate: '2028-02-29' });
    expect(created.status).toBe(201);
    const updated = await request(app).put(`/api/tasks/${created.body.id}`).send({ title: 'Cleared', dueDate: null });
    expect(updated.status).toBe(200);
    expect(updated.body.dueDate).toBeNull();
  });
  it('preserves a task when an invalid deadline is submitted on update', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Keep', dueDate: '2026-12-15' });
    expect(created.status).toBe(201);
    const updated = await request(app).put(`/api/tasks/${created.body.id}`).send({ title: 'Changed', dueDate: '2026-02-30' });
    expect(updated.status).toBe(400);
    const read = await request(app).get(`/api/tasks/${created.body.id}`);
    expect(read.body).toMatchObject({ title: 'Keep', dueDate: '2026-12-15' });
  });
});
