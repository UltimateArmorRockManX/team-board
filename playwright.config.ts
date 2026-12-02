import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',fullyParallel:false,workers:1,
 use:{headless:true,viewport:{width:1280,height:800},screenshot:'only-on-failure'},
 webServer:[
  {command:'npm run dev',url:'http://127.0.0.1:5173',reuseExistingServer:false,env:{DATABASE_URL:'file:./e2e.db'}},
  {command:'npm run dev:vague',url:'http://127.0.0.1:5174',reuseExistingServer:false},
  {command:'npm run dev:structured',url:'http://127.0.0.1:5175',reuseExistingServer:false}
 ]
});
