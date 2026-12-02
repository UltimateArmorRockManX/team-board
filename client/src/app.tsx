import { useEffect, useState, type FormEvent } from 'react';
type Status = 'todo' | 'doing' | 'done';
type Task = { id: number; title: string; assignee: string; status: Status; createdAt: string };
const columns: { id: Status; label: string }[] = [{id:'todo',label:'To do'},{id:'doing',label:'Doing'},{id:'done',label:'Done'}];
async function api<T>(path = '', options?: RequestInit): Promise<T> {
  const res = await fetch(`/api/tasks${path}`, { ...options, headers: { 'Content-Type': 'application/json' } });
  if (!res.ok) { const data = await res.json(); throw new Error(data.error || 'Request failed'); }
  return res.status === 204 ? undefined as T : res.json();
}
export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState(''); const [assignee, setAssignee] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(true);
  async function load() { setTasks(await api<Task[]>()); }
  useEffect(() => { load().catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  function reset() { setEditing(null); setTitle(''); setAssignee(''); }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    if (title.trim().length > 80) { setError('Title must be at most 80 characters'); return; }
    setBusy(true); setError('');
    try {
      await api(editing === null ? '' : `/${editing}`, { method: editing === null ? 'POST' : 'PUT', body: JSON.stringify({title: title.trim(), assignee: assignee.trim(), status: tasks.find(t => t.id === editing)?.status ?? 'todo'}) });
      reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Cannot save'); } finally { setBusy(false); }
  }
  async function change(task: Task, status?: Status) {
    if (!status && !confirm(`Xóa công việc "${task.title}"?`)) return;
    setBusy(true); setError('');
    try {
      await api(`/${task.id}`, status ? {method:'PUT',body:JSON.stringify({title:task.title,assignee:task.assignee,status})} : {method:'DELETE'});
      if (editing === task.id) reset(); await load();
    } catch(e) { setError(e instanceof Error ? e.message : 'Cannot update'); } finally { setBusy(false); }
  }
  return <main>
    <header><p className="eyebrow">DỰ ÁN KHÓA HỌC · M1</p><h1>Team Board</h1><p>Cùng nhìn rõ việc cần làm, người phụ trách và tiến độ.</p></header>
    {error && <p role="alert">{error} <button onClick={() => { setError(''); load().catch(e => setError(e.message)); }}>Tải lại</button></p>}
    <form onSubmit={save} aria-label="Task form"><h2>{editing === null ? 'Thêm công việc' : 'Sửa công việc'}</h2>
      <label>Tiêu đề<input value={title} onChange={e=>setTitle(e.target.value)} aria-required="true" /></label>
      <label>Người phụ trách<input value={assignee} maxLength={60} onChange={e=>setAssignee(e.target.value)} /></label>
      <button disabled={busy}>{editing === null ? 'Thêm' : 'Lưu'}</button>{editing !== null && <button type="button" onClick={reset}>Hủy</button>}
    </form>
    {loading ? <p role="status">Đang tải…</p> : <><p>{tasks.length} công việc</p><section className="board" aria-label="Task board">{columns.map(c=><section key={c.id}><h2>{c.label} <span>{tasks.filter(t=>t.status===c.id).length}</span></h2>{tasks.filter(t=>t.status===c.id).map(t=><article key={t.id} aria-label={t.title}><h3>{t.title}</h3><p>{t.assignee || 'Chưa phân công'}</p><small>{new Date(t.createdAt).toLocaleDateString('vi-VN')}</small><label>Trạng thái<select aria-label={`Trạng thái ${t.title}`} disabled={busy} value={t.status} onChange={e=>change(t,e.target.value as Status)}>{columns.map(s=><option value={s.id} key={s.id}>{s.label}</option>)}</select></label><div className="actions"><button disabled={busy} onClick={()=>{setEditing(t.id);setTitle(t.title);setAssignee(t.assignee);}}>Sửa</button><button className="danger" disabled={busy} onClick={()=>change(t)}>Xóa</button></div></article>)}{!tasks.some(t=>t.status===c.id)&&<p className="empty">Chưa có công việc.</p>}</section>)}</section></>}
  </main>;
}
