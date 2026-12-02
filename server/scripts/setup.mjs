import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { closeSync, openSync } from 'node:fs';
// SQLite schema engine on this Windows host needs the database file to exist.
for (const name of ['dev.db', 'e2e.db']) closeSync(openSync(new URL(`../prisma/${name}`, import.meta.url), 'a'));
const cli = fileURLToPath(new URL('../../node_modules/prisma/build/index.js', import.meta.url));
for (const args of [['generate'], ['migrate', 'deploy']]) {
  const result = spawnSync(process.execPath, [cli, ...args], {stdio:'inherit',env:{...process.env,DATABASE_URL:process.env.DATABASE_URL ?? 'file:./dev.db',PRISMA_HIDE_UPDATE_MESSAGE:'1'}});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
