import { app } from './app.js';
import { db } from './db.js';
const port=Number(process.env.PORT ?? 3001);
if(!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid PORT');
const server=app.listen(port,'127.0.0.1',()=>console.log(`Team Board API: http://127.0.0.1:${port}`));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(()=>{void db.$disconnect().then(()=>process.exit(0));}));
