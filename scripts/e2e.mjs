import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const env={...process.env,DATABASE_URL:'file:./e2e.db',PLAYWRIGHT_BROWSERS_PATH:fileURLToPath(new URL('../.cache/ms-playwright',import.meta.url)),CHECKPOINT_DISABLE:'1'};
for (const [args,cwd] of [
 [['scripts/setup.mjs'],fileURLToPath(new URL('../server',import.meta.url))],
 [['server/scripts/reset-e2e.mjs'],root],
 [['node_modules/@playwright/test/cli.js','test','--reporter=line',...process.argv.slice(2)],root]
]) {
 const result=spawnSync(process.execPath,args,{cwd,env,stdio:'inherit'});
 if(result.status!==0) process.exit(result.status??1);
}
