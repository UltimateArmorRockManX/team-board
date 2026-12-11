// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { tasks, reset, createTask } from '../src/store.js';
beforeEach(() => reset());
describe('Five supplied bug reports reproduced before fixes', () => {
  it('page one contains the first three tasks; page two does not overlap', async () => {
    const first = await request(app).get('/api/tasks?page=1&limit=3');
    const second = await request(app).get('/api/tasks?page=2&limit=3');
    expect(first.status).toBe(200);
    expect(first.body.items.map(t => t.id)).toEqual([1, 2, 3]);
    expect(second.body.items.map(t => t.id)).toEqual([4, 5, 6]);
  });
  it('finds both mixed-case write titles', async () => {
    const res = await request(app).get('/api/tasks?q=write&page=1&limit=20');
    expect(res.body.total).toBe(2);
    expect(res.body.items.map(t => t.title)).toEqual(['Write PRD draft', 'write test plan']);
  });
  it('parses false as false and preserves true filtering', async () => {
    tasks[0].done = true;
    const unfinished = await request(app).get('/api/tasks?done=false&limit=20');
    const finished = await request(app).get('/api/tasks?done=true&limit=20');
    expect(unfinished.body.total).toBe(6);
    expect(unfinished.body.items.every(t => t.done === false)).toBe(true);
    expect(finished.body.items.map(t => t.id)).toEqual([1]);
  });
  it('forbids another user from deleting but allows the owner', async () => {
    expect((await request(app).delete('/api/tasks/1').set('X-User-Id', '2')).status).toBe(403);
    expect(tasks.some(t => t.id === 1)).toBe(true);
    expect((await request(app).delete('/api/tasks/1').set('X-User-Id', '1')).status).toBe(204);
  });
  it('creates independent tag arrays and does not mutate caller-owned tags', () => {
    const tags = ['urgent'];
    const first = createTask({ title: 'One', ownerId: 1, tags });
    const second = createTask({ title: 'Two', ownerId: 2 });
    expect(second.tags).toEqual([]);
    first.tags.push('review');
    expect(tags).toEqual(['urgent']);
    expect(second.tags).toEqual([]);
    expect(first).not.toBe(second);
  });
});
