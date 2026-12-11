import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isOverdue, localToday, visibleTasks, type Sort, type Status, type Task } from './board';
const columns: { id: Status; label: string; caption: string }[] = [
  { id: 'todo', label: 'To do', caption: 'Sẵn sàng bắt đầu' },
  { id: 'doing', label: 'Doing', caption: 'Đang tập trung' },
  { id: 'done', label: 'Done', caption: 'Đã hoàn thành' },
];
const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
async function api<T>(token: string, path = '', options?: RequestInit): Promise<T> {
  const res = await fetch(`${base}/api/tasks${path}`, {
    ...options, headers: { ...(options?.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data.error || 'Không kết nối được API') + (data.requestId ? ` · Mã yêu cầu: ${data.requestId}` : ''));
  }
  return res.status === 204 ? undefined as T : res.json();
}
export function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState(''); const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState(''); const [token, setToken] = useState('');
  const [editing, setEditing] = useState<number | null>(null);
  const [ownerFilter, setOwnerFilter] = useState<string | null>(null); const [query, setQuery] = useState(''); const [sort, setSort] = useState<Sort>('newest');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [today, setToday] = useState(localToday);
  const titleInput = useRef<HTMLInputElement>(null);
  const refocusAfterWrite = useRef(false);
  useEffect(() => { if (!busy && refocusAfterWrite.current) { titleInput.current?.focus(); refocusAfterWrite.current = false; } }, [busy]);
  async function load() { setTasks(await api<Task[]>(token)); }
  useEffect(() => {
    let active = true;
    api<Task[]>('').then(data => { if (active) setTasks(data); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    const timer = window.setInterval(() => setToday(localToday()), 60_000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  function reset() { setEditing(null); setTitle(''); setAssignee(''); setDueDate(''); }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) { setError('Title is required'); titleInput.current?.focus(); return; }
    if (title.trim().length > 80) { setError('Title must be at most 80 characters'); titleInput.current?.focus(); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      await api(token, editing === null ? '' : `/${editing}`, { method: editing === null ? 'POST' : 'PUT', body: JSON.stringify({ title: title.trim(), assignee: assignee.trim(), status: tasks.find(t => t.id === editing)?.status ?? 'todo', dueDate: dueDate || null }) });
      reset(); await load(); setNotice('Đã lưu công việc.'); refocusAfterWrite.current = true;
    } catch (e) { setError(e instanceof Error ? e.message : 'Cannot save'); } finally { setBusy(false); }
  }
  async function change(task: Task, status?: Status) {
    if (!status && !confirm(`Xóa công việc "${task.title}"?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await api(token, `/${task.id}`, status ? { method: 'PUT', body: JSON.stringify({ title: task.title, assignee: task.assignee, dueDate: task.dueDate, status }) } : { method: 'DELETE' });
      if (editing === task.id) reset(); await load(); setNotice(status ? 'Đã chuyển trạng thái.' : 'Đã xóa công việc.');
      if (!status) refocusAfterWrite.current = true;
    } catch (e) { setError(e instanceof Error ? e.message : 'Cannot update'); } finally { setBusy(false); }
  }
  const visible = visibleTasks(tasks, ownerFilter, query, sort);
  const owners = [...new Set([...tasks.map(t => t.assignee), ...(ownerFilter !== null ? [ownerFilter] : [])])].sort();
  return <>
    <a className="skip" href="#task-form">Đến form công việc</a>
    <main>
      <header><div><p className="eyebrow">KHÔNG GIAN LÀM VIỆC NHÓM</p><h1>Team Board<span className="brand-dot">.</span></h1><p className="intro">Việc rõ ràng. Cùng tiến lên.</p></div><div className="summary" aria-label="Tổng quan"><strong>{tasks.filter(t => t.status === 'done').length}/{tasks.length}</strong><span>công việc hoàn thành</span></div></header>
      <div className="status-area" aria-live="polite"><span>{busy ? 'Đang lưu…' : notice}</span></div>
      {error && <p role="alert" id="form-error">{error} <button type="button" onClick={() => { setError(''); load().catch(e => setError(e.message)); }}>Tải lại</button></p>}
      <form id="task-form" onSubmit={save} aria-label="Task form" aria-busy={busy}>
        <div className="form-heading"><h2>{editing === null ? 'Thêm công việc' : 'Sửa công việc'}</h2><span>Chia nhỏ mục tiêu, bắt đầu từng việc.</span></div>
        <label className="title-field">Tiêu đề<input ref={titleInput} value={title} onChange={e => setTitle(e.target.value)} aria-required="true" aria-describedby={error ? 'form-error' : undefined} disabled={busy} placeholder="Ví dụ: Hoàn thiện bản demo" /></label>
        <label>Người phụ trách<input value={assignee} maxLength={60} onChange={e => setAssignee(e.target.value)} disabled={busy} placeholder="Tên thành viên" /></label>
        <label>Hạn hoàn thành<input type="date" min="0001-01-01" max="9999-12-31" value={dueDate} onChange={e => setDueDate(e.target.value)} disabled={busy} /></label>
        <button disabled={busy || loading}>{editing === null ? 'Thêm' : 'Lưu'}</button>
        {editing !== null && <button className="secondary" type="button" disabled={busy} onClick={() => { reset(); titleInput.current?.focus(); }}>Hủy</button>}
      </form>
      <section className="toolbar" aria-label="Bộ lọc công việc">
        <label>Tìm tiêu đề<input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Tìm công việc…" /></label>
        <label>Lọc người phụ trách<select aria-label="Lọc người phụ trách" value={JSON.stringify(ownerFilter)} onChange={e => setOwnerFilter(JSON.parse(e.target.value) as string | null)}><option value="null">Tất cả</option>{owners.map(owner => <option value={JSON.stringify(owner)} key={owner}>{owner || 'Chưa phân công'}</option>)}</select></label>
        <label>Sắp xếp<select aria-label="Sắp xếp" value={sort} onChange={e => setSort(e.target.value as Sort)}><option value="newest">Mới nhất</option><option value="due">Hạn gần nhất</option></select></label>
        <button type="button" className="secondary" onClick={() => { setOwnerFilter(null); setQuery(''); setSort('newest'); }}>Đặt lại</button>
      </section>
      {loading ? <p role="status">Đang tải…</p> : <>
        <p className="result-count" role="status">Hiển thị {visible.length} / {tasks.length} công việc</p>
        {!visible.length && <p className="empty-result">{tasks.length ? 'Không có kết quả phù hợp. Thử đổi bộ lọc hoặc từ khóa.' : 'Bảng đang trống. Thêm công việc đầu tiên của nhóm.'}</p>}
        <section className="board" aria-label="Task board">{columns.map(column => {
          const items = visible.filter(t => t.status === column.id);
          return <section key={column.id} className={`column ${column.id}`} aria-label={column.label}>
            <div className="column-heading"><h2>{column.label} <span className="count">{items.length}</span></h2><p>{column.caption}</p></div>
            {items.map(task => <article key={task.id} aria-label={task.title}>
              <div className="card-meta"><span>#{String(task.id).padStart(3, '0')}</span>{isOverdue(task, today) && <span className="overdue">Quá hạn</span>}</div>
              <h3>{task.title}</h3><p className="assignee">{task.assignee || 'Chưa phân công'}</p>
              <p className="deadline">{task.dueDate ? <>Hạn: <time dateTime={task.dueDate}>{task.dueDate.split('-').reverse().join('/')}</time></> : 'Chưa có hạn'}</p>
              <label>Trạng thái<select aria-label={`Trạng thái ${task.title}`} disabled={busy} value={task.status} onChange={e => change(task, e.target.value as Status)}>{columns.map(s => <option value={s.id} key={s.id}>{s.label}</option>)}</select></label>
              <div className="actions"><button className="secondary" disabled={busy} onClick={() => { setEditing(task.id); setTitle(task.title); setAssignee(task.assignee); setDueDate(task.dueDate ?? ''); setError(''); titleInput.current?.focus(); }}>Sửa</button><button className="danger" disabled={busy} onClick={() => change(task)}>Xóa</button></div>
            </article>)}
            {!items.length && <p className="empty">Chưa có công việc.</p>}
          </section>;
        })}</section>
      </>}
      <details className="access"><summary>Quyền chỉnh sửa bảng</summary><p>Bảng public chỉ cho xem. Nhập mã do quản trị viên cấp để thêm, sửa hoặc xóa. Mã chỉ giữ trong bộ nhớ của tab này. Bản local mặc định không cần mã.</p><label>Mã chỉnh sửa<input type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)} /></label><button className="secondary" type="button" onClick={() => setToken('')}>Khóa chỉnh sửa</button></details>
      <footer>Team Board · Từng việc nhỏ, một mục tiêu chung.</footer>
    </main>
  </>;
}
