import { describe, expect, it } from 'vitest';
import { isOverdue, localToday, visibleTasks, type Task } from './board';
const tasks: Task[] = [
  { id: 1, title: 'Write PRD', assignee: 'Lan', status: 'todo', dueDate: '2026-12-01', createdAt: '2026-12-01T00:00:00Z' },
  { id: 2, title: 'Test API', assignee: 'Minh', status: 'doing', dueDate: null, createdAt: '2026-12-01T00:00:00Z' },
  { id: 3, title: 'Review PRD', assignee: 'Lan', status: 'done', dueDate: '2026-12-01', createdAt: '2026-12-01T00:00:00Z' },
  { id: 4, title: 'Ship', assignee: '', status: 'todo', dueDate: '2026-12-05', createdAt: '2026-12-01T00:00:00Z' },
];
describe('US-03/04 filter and search', () => {
  it('filters assignee exactly', () => expect(visibleTasks(tasks, 'Lan', '', 'newest').map(t => t.id)).toEqual([3, 1]));
  it('trims search and ignores letter case', () => expect(visibleTasks(tasks, null, '  PrD ', 'newest').map(t => t.id)).toEqual([3, 1]));
  it('combines both conditions', () => expect(visibleTasks(tasks, 'Minh', 'prd', 'newest')).toEqual([]));
  it('clears query while preserving owner', () => expect(visibleTasks(tasks, 'Minh', '', 'newest').map(t => t.id)).toEqual([2]));
  it('supports unassigned tasks', () => expect(visibleTasks(tasks, '', '', 'newest').map(t => t.id)).toEqual([4]));
  it('reset shows all without mutating the original array', () => { expect(visibleTasks(tasks, null, '', 'newest')).toHaveLength(4); expect(tasks.map(t => t.id)).toEqual([1, 2, 3, 4]); });
});
it('does not confuse a literal star assignee with the all-owners filter', () => {
  const star = { ...tasks[0], id: 5, assignee: '*' };
  expect(visibleTasks([...tasks, star], '*', '', 'newest').map(t => t.id)).toEqual([5]);
});
describe('US-05 and Feature 4 date semantics', () => {
  it('marks unfinished older tasks overdue using an explicit clock', () => expect(isOverdue(tasks[0], '2026-12-02')).toBe(true));
  it('does not mark today overdue', () => expect(isOverdue(tasks[0], '2026-12-01')).toBe(false));
  it('does not mark completed tasks overdue', () => expect(isOverdue(tasks[2], '2026-12-02')).toBe(false));
  it('does not mark undated tasks overdue', () => expect(isOverdue(tasks[1], '2026-12-02')).toBe(false));
  it('sorts date ascending, ties by newest id, undated last', () => expect(visibleTasks(tasks, null, '', 'due').map(t => t.id)).toEqual([3, 1, 4, 2]));
  it('formats local calendar fields rather than shifting UTC dates', () => expect(localToday(new Date(2026, 0, 2, 0, 1))).toBe('2026-01-02'));
});
