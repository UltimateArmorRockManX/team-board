import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { closeSync, openSync } from 'node:fs';
closeSync(openSync(new URL('../prisma/test.db', import.meta.url), 'a'));
const env = {...process.env, DATABASE_URL:'file:./test.db', NODE_ENV:'test', WRITE_TOKEN:'', ALLOWED_ORIGINS:'', PRISMA_HIDE_UPDATE_MESSAGE:'1'};
for (const [cli,args] of [['prisma/build/index.js',['migrate','deploy']],['vitest/vitest.mjs',['run','--no-file-parallelism']]]) {
  const result = spawnSync(process.execPath,[fileURLToPath(new URL(`../../node_modules/${cli}`,import.meta.url)),...args],{stdio:'inherit',env});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
