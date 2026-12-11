export type Status = 'todo' | 'doing' | 'done';
export type Task = { id: number; title: string; assignee: string; status: Status; createdAt: string; dueDate: string | null };
export type Sort = 'newest' | 'due';
export function localToday(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function isOverdue(task: Task, today = localToday()): boolean {
  return task.status !== 'done' && task.dueDate !== null && task.dueDate < today;
}
export function visibleTasks(tasks: Task[], assignee: string | null, query: string, sort: Sort): Task[] {
  const search = query.trim().toLocaleLowerCase('vi');
  return tasks.filter(task => (assignee === null || task.assignee === assignee) && task.title.toLocaleLowerCase('vi').includes(search))
    .sort((a, b) => sort === 'due' ? (a.dueDate ?? '9999-99-99').localeCompare(b.dueDate ?? '9999-99-99') || b.id - a.id : b.id - a.id);
}
