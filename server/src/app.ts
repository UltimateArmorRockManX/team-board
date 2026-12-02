import express, { type ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { db } from './db.js';
export const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'16kb'}));
const taskInput = z.object({
  title:z.string({required_error:'Title is required'}).trim().min(1,'Title is required').max(80,'Title must be at most 80 characters'),
  assignee:z.string().trim().max(60).default(''),
  status:z.enum(['todo','doing','done']).default('todo')
}).strict();
function idOf(raw: string) { return /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw)) && Number(raw)>0 && Number(raw)<=2147483647 ? Number(raw) : null; }
app.get('/health',async (_req,res)=>{try{await db.$queryRaw`SELECT 1`;res.json({status:'ok',db:'ok'});}catch{res.status(503).json({error:'Database unavailable'});}});
app.get('/api/tasks',async (_req,res)=>{res.json(await db.task.findMany({orderBy:{id:'desc'}}));});
app.get('/api/tasks/:id',async (req,res)=>{
  const id=idOf(req.params.id); if(id===null){res.status(400).json({error:'Invalid task id'});return;}
  const task=await db.task.findUnique({where:{id}}); if(!task){res.status(404).json({error:'Task not found'});return;}res.json(task);
});
app.post('/api/tasks',async (req,res)=>{const input=taskInput.safeParse(req.body);if(!input.success){res.status(400).json({error:input.error.issues[0].message});return;}res.status(201).json(await db.task.create({data:input.data}));});
app.put('/api/tasks/:id',async (req,res)=>{
  const id=idOf(req.params.id); if(id===null){res.status(400).json({error:'Invalid task id'});return;}
  const input=taskInput.safeParse(req.body);if(!input.success){res.status(400).json({error:input.error.issues[0].message});return;}
  res.json(await db.task.update({where:{id},data:input.data}));
});
app.delete('/api/tasks/:id',async (req,res)=>{const id=idOf(req.params.id);if(id===null){res.status(400).json({error:'Invalid task id'});return;}await db.task.delete({where:{id}});res.status(204).end();});
app.use((_req,res)=>{res.status(404).json({error:'Route not found'});});
const errorHandler: ErrorRequestHandler = (error,_req,res,_next)=>{
  if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==='P2025'){res.status(404).json({error:'Task not found'});return;}
  if(error instanceof SyntaxError && 'body' in error){res.status(400).json({error:'Invalid JSON'});return;}
  if(error?.type==='entity.too.large'){res.status(413).json({error:'Request too large'});return;}
  console.error('Request failed',error instanceof Error ? error.message : 'Unknown error');res.status(500).json({error:'Internal error'});
};
app.use(errorHandler);
