import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openSync, closeSync, writeFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
const serverDir = fileURLToPath(new URL('../server/', import.meta.url));
const timeline = [], logs = [];
const baseEnv = { ...process.env, NODE_ENV: 'development', PORT: '3031', DATABASE_URL: 'file:./drill.db', WRITE_TOKEN: '', ALLOWED_ORIGINS: '' };
const stamp = (event, evidence) => timeline.push({ time: new Date().toISOString(), event, evidence });
closeSync(openSync(new URL('../server/prisma/drill.db', import.meta.url), 'a'));
const migrated = spawnSync(process.execPath, [fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url)), 'migrate', 'deploy'], { cwd: serverDir, env: baseEnv, encoding: 'utf8' });
if (migrated.status !== 0) throw new Error('Drill DB migration failed');
let child;
function start(databaseUrl) {
  child = spawn(process.execPath, ['dist/index.js'], { cwd: serverDir, env: { ...baseEnv, DATABASE_URL: databaseUrl }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', data => logs.push(data.toString()));
}
async function stop() {
  if (!child || child.exitCode !== null) return;
  const ended = new Promise(resolve => child.once('exit', resolve));
  child.kill(); await ended;
}
async function health(expected) {
  for (let i = 0; i < 50; i++) {
    try { const response = await fetch('http://127.0.0.1:3031/health'); if (response.status === expected) return { status: response.status, body: await response.json() }; } catch { /* wait for startup */ }
    await delay(100);
  }
  throw new Error('Health did not reach ' + expected);
}
try {
  start(baseEnv.DATABASE_URL);
  stamp('Baseline healthy', await health(200));
  await stop();
  start('file:./intentionally-missing-directory/drill.db');
  stamp('Injected isolated configuration fault; detected DB outage', await health(503));
  await stop();
  start(baseEnv.DATABASE_URL);
  stamp('Restored previous configuration; health recovered', await health(200));
  const created = await fetch('http://127.0.0.1:3031/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Isolated recovery probe' }) });
  if (created.status !== 201) throw new Error('Recovery write failed');
  const task = await created.json();
  const deleted = await fetch('http://127.0.0.1:3031/api/tasks/' + task.id, { method: 'DELETE' });
  if (deleted.status !== 204) throw new Error('Recovery cleanup failed');
  stamp('Main flow confirmed', { create: 201, delete: 204 });
} finally {
  await stop();
  writeFileSync(new URL('../docs/evidence/incident-drill.json', import.meta.url), JSON.stringify({ environment: 'Isolated LOCAL drill.db, not production; agent-injected fault', timeline }, null, 2) + '\n');
  writeFileSync(new URL('../docs/evidence/incident-drill-logs.jsonl', import.meta.url), logs.join(''));
}
console.log(JSON.stringify(timeline, null, 2));
