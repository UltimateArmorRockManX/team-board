import { afterEach, afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { config, readConfig } from '../src/config.js';
import { db } from '../src/db.js';
const original = { ...config };
beforeEach(async () => { await db.task.deleteMany(); });
afterEach(() => { Object.assign(config, original); vi.restoreAllMocks(); });
afterAll(async () => { await db.$disconnect(); });
describe('server-enforced write permissions and browser origins', () => {
  it('keeps public read available but rejects unauthorized writes without DB mutation', async () => {
    config.writeToken = 'test-only-board-token-with-32-chars';
    expect((await request(app).get('/api/tasks')).status).toBe(200);
    for (const token of ['', 'Bearer wrong']) {
      const result = await request(app).post('/api/tasks').set('Authorization', token).send({ title: 'Blocked' });
      expect(result.status).toBe(401); expect(result.body.requestId).toMatch(/^[0-9a-f-]{36}$/);
    }
    expect(await db.task.count()).toBe(0);
  });
  it('allows token holder to create, edit and delete; protects edit and delete from others', async () => {
    config.writeToken = 'test-only-board-token-with-32-chars';
    const auth = 'Bearer ' + config.writeToken;
    const created = await request(app).post('/api/tasks').set('Authorization', auth).send({ title: 'Allowed' });
    expect(created.status).toBe(201);
    expect((await request(app).put('/api/tasks/' + created.body.id).send({ title: 'Denied' })).status).toBe(401);
    expect((await request(app).delete('/api/tasks/' + created.body.id)).status).toBe(401);
    expect((await request(app).put('/api/tasks/' + created.body.id).set('Authorization', auth).send({ title: 'Edited' })).status).toBe(200);
    expect((await request(app).delete('/api/tasks/' + created.body.id).set('Authorization', auth)).status).toBe(204);
  });
  it('rejects a foreign browser origin before it can mutate the DB', async () => {
    const res = await request(app).post('/api/tasks').set('Origin', 'https://untrusted.example').send({ title: 'Foreign' });
    expect(res.status).toBe(403); expect(await db.task.count()).toBe(0);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
  it('answers preflight only for the exact allowlisted origin', async () => {
    config.allowedOrigins = ['https://board.example'];
    const res = await request(app).options('/api/tasks').set('Origin', 'https://board.example');
    expect(res.status).toBe(204); expect(res.headers['access-control-allow-origin']).toBe('https://board.example');
    expect((await request(app).options('/api/tasks').set('Origin', 'https://board.example.evil.test')).status).toBe(403);
  });
  it('rejects oversized bodies with 413 and sets defensive headers', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'x'.repeat(17_000) });
    expect(res.status).toBe(413); expect(await db.task.count()).toBe(0);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
  it('returns 503 on database outage without exposing internal details', async () => {
    vi.spyOn(db, '$queryRaw').mockRejectedValueOnce(new Error('postgresql://private:secret@db'));
    const res = await request(app).get('/health');
    expect(res.status).toBe(503); expect(res.body.error).toBe('Database unavailable');
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });
  it('returns a correlatable generic 500 without logging the sensitive error message', async () => {
    vi.spyOn(db.task, 'findMany').mockRejectedValueOnce(new Error('private-secret-123'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(500); expect(res.body.error).toBe('Internal error');
    expect(res.body.requestId).toBe(res.headers['x-request-id']);
    expect(JSON.stringify(log.mock.calls)).not.toContain('private-secret-123');
  });
});
describe('production configuration fails closed', () => {
  const safe = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://sample:sample@localhost/board', ALLOWED_ORIGINS: 'https://board.example', WRITE_TOKEN: 'a'.repeat(32) };
  it('binds all interfaces for hosting', () => expect(readConfig(safe).host).toBe('0.0.0.0'));
  it.each(['DATABASE_URL', 'ALLOWED_ORIGINS', 'WRITE_TOKEN'])('rejects missing %s', key => expect(() => readConfig({ ...safe, [key]: '' })).toThrow());
  it('rejects a SQLite production URL', () => expect(() => readConfig({ ...safe, DATABASE_URL: 'file:./dev.db' })).toThrow());
  it('rejects insecure or wildcard origins', () => {
    for (const origin of ['*', 'http://board.example', 'https://board.example/path']) expect(() => readConfig({ ...safe, ALLOWED_ORIGINS: origin })).toThrow();
  });
  it('rejects invalid port', () => expect(() => readConfig({ PORT: 'NaN' })).toThrow('Invalid PORT'));
});
