import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
const port = '3032';
const child = spawn(process.execPath, ['dist/index.js'], { cwd: fileURLToPath(new URL('../server/', import.meta.url)), env: { ...process.env, PORT: port }, windowsHide: true, stdio: 'ignore' });
const base = 'http://127.0.0.1:' + port;
let id;
try {
  let healthy = false;
  for (let i = 0; i < 100; i++) {
    try { healthy = (await fetch(base + '/health')).status === 200; } catch { /* wait for ready */ }
    if (healthy) break;
    await delay(100);
  }
  if (!healthy) throw new Error('Production server did not become healthy');
  const headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.WRITE_TOKEN };
  const denied = await fetch(base + '/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Denied' }) });
  if (denied.status !== 401) throw new Error('Unauthenticated write was not rejected');
  const created = await fetch(base + '/api/tasks', { method: 'POST', headers, body: JSON.stringify({ title: 'PG smoke', dueDate: '2028-02-29' }) });
  if (created.status !== 201) throw new Error('PostgreSQL create failed');
  const task = await created.json(); id = task.id;
  if (task.dueDate !== '2028-02-29') throw new Error('PostgreSQL date-only mismatch');
  const updated = await fetch(base + '/api/tasks/' + id, { method: 'PUT', headers, body: JSON.stringify({ title: 'PG edited', status: 'done', dueDate: null }) });
  if (updated.status !== 200 || (await updated.json()).dueDate !== null) throw new Error('PostgreSQL update failed');
  const deleted = await fetch(base + '/api/tasks/' + id, { method: 'DELETE', headers });
  if (deleted.status !== 204) throw new Error('PostgreSQL delete failed');
  id = undefined;
  console.log('PostgreSQL production smoke passed: health, deny anonymous write, create, date roundtrip, edit, delete.');
} finally {
  if (id !== undefined) await fetch(base + '/api/tasks/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + process.env.WRITE_TOKEN } }).catch(() => {});
  const ended = new Promise(resolve => child.once('exit', resolve));
  if (child.exitCode === null) { child.kill(); await ended; }
}
