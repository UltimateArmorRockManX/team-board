import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
describe('real component UI behaviour', () => {
  it('retains input and announces a failed write instead of fabricating success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: true, json: async () => [] }).mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Write denied' }) }));
    render(<App />);
    await waitFor(() => expect(screen.queryByText('Đang tải…')).toBeNull());
    fireEvent.change(screen.getByLabelText('Tiêu đề'), { target: { value: 'Keep this draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'Thêm' }));
    await screen.findByRole('alert');
    expect(screen.getByRole('alert').textContent).toContain('Write denied');
    expect((screen.getByLabelText('Tiêu đề') as HTMLInputElement).value).toBe('Keep this draft');
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
  it('does not send invalid title and places focus on the field', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);
    await waitFor(() => expect(screen.queryByText('Đang tải…')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Thêm' }));
    expect(screen.getByRole('alert').textContent).toContain('Title is required');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(screen.getByLabelText('Tiêu đề'));
  });
});
