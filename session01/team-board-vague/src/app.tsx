import { useState } from 'react';
type Task = {id: string; title: string; status: string};
export default function App() {
 const [tasks,setTasks]=useState<Task[]>([]); const [title,setTitle]=useState('');
 return <main><h1>Team Board · vague</h1><p>Bản cơ sở tái dựng để so sánh prompt. Dữ liệu chỉ ở bộ nhớ.</p><form onSubmit={e=>{e.preventDefault();setTasks([...tasks,{id:crypto.randomUUID(),title,status:'todo'}]);setTitle('');}}><label>Tiêu đề<input value={title} onChange={e=>setTitle(e.target.value)}/></label><button>Thêm</button></form><section className="board">{['todo','doing','done'].map(status=><section key={status}><h2>{status}</h2>{tasks.filter(t=>t.status===status).map(t=><article key={t.id}><h3>{t.title || '(Trống)'}</h3><select aria-label={`Trạng thái ${t.title}`} value={t.status} onChange={e=>setTasks(tasks.map(x=>x.id===t.id?{...x,status:e.target.value}:x))}>{['todo','doing','done'].map(s=><option key={s}>{s}</option>)}</select></article>)}</section>)}</section></main>;
}
