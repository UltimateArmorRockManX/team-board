import { useState } from 'react';
type Task = {id:string;title:string;assignee:string;status:'todo'|'doing'|'done';createdAt:string};
const key='team-board-structured-v1';
function read(): Task[] {
 try {
  const parsed:unknown=JSON.parse(localStorage.getItem(key) ?? '[]');
  if(!Array.isArray(parsed)) return [];
  return parsed.filter((t):t is Task => !!t && typeof t==='object' && typeof t.id==='string' && typeof t.title==='string' && t.title.trim().length>0 && t.title.length<=80 && typeof t.assignee==='string' && ['todo','doing','done'].includes(t.status) && typeof t.createdAt==='string' && !Number.isNaN(Date.parse(t.createdAt)));
 } catch { return []; }
}
export default function App() {
 const [tasks,setTasks]=useState<Task[]>(read); const [title,setTitle]=useState(''); const [assignee,setAssignee]=useState(''); const [error,setError]=useState('');
 function save(next:Task[]) {try{localStorage.setItem(key,JSON.stringify(next));setTasks(next);setError('');return true;}catch{setError('Không thể lưu. Kiểm tra quyền hoặc dung lượng localStorage.');return false;}}
 return <main><h1>Team Board · structured</h1><p>React + TypeScript · localStorage · không cần backend</p>{error&&<p role="alert">{error}</p>}<form onSubmit={e=>{e.preventDefault();if(!title.trim()){setError('Title is required');return;}if(title.trim().length>80){setError('Title must be at most 80 characters');return;}if(save([...tasks,{id:crypto.randomUUID(),title:title.trim(),assignee:assignee.trim(),status:'todo',createdAt:new Date().toISOString()}])){setTitle('');setAssignee('');}}}><label>Tiêu đề<input value={title} onChange={e=>setTitle(e.target.value)} /></label><label>Người phụ trách<input value={assignee} onChange={e=>setAssignee(e.target.value)} /></label><button>Thêm</button></form><section className="board">{(['todo','doing','done'] as const).map((status,i)=><section key={status}><h2>{['To do','Doing','Done'][i]}</h2>{tasks.filter(t=>t.status===status).map(t=><article key={t.id} aria-label={t.title}><h3>{t.title}</h3><p>{t.assignee||'Chưa phân công'}</p><small>{new Date(t.createdAt).toLocaleDateString('vi-VN')}</small><select aria-label={`Trạng thái ${t.title}`} value={t.status} onChange={e=>save(tasks.map(x=>x.id===t.id?{...x,status:e.target.value as Task['status']}:x))}>{['todo','doing','done'].map(s=><option key={s}>{s}</option>)}</select></article>)}</section>)}</section></main>;
}
