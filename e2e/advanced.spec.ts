import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { spawnSync } from 'node:child_process';
import { copyFile, writeFile } from 'node:fs/promises';

test('US-03/04/05 + F4: combine filters, sort, preserve deadline through status and edit', async ({ page, request }) => {
  const suffix = Date.now();
  const owner = 'Lan ' + suffix;
  const seeds = [
    { title: 'Write PRD ' + suffix, assignee: owner, dueDate: '2020-01-01' },
    { title: 'Review PRD ' + suffix, assignee: owner, dueDate: '2026-12-15' },
    { title: 'API ' + suffix, assignee: 'Minh ' + suffix, dueDate: null },
  ];
  const ids: number[] = [];
  try {
    for (const body of seeds) { const res = await request.post('http://127.0.0.1:3001/api/tasks', { data: body }); expect(res.status()).toBe(201); ids.push((await res.json()).id); }
    await page.goto('http://127.0.0.1:5173');
    await page.getByLabel('Lọc người phụ trách', { exact: true }).selectOption({ label: owner });
    await page.getByLabel('Tìm tiêu đề', { exact: true }).fill('  pRd  ');
    await expect(page.getByRole('article')).toHaveCount(2);
    await page.getByLabel('Sắp xếp', { exact: true }).selectOption('due');
    await expect(page.getByRole('article').first()).toHaveAccessibleName(seeds[0].title);
    const card = page.getByRole('article', { name: seeds[0].title, exact: true });
    await expect(card.getByText('Quá hạn', { exact: true })).toBeVisible();
    await card.getByRole('combobox').selectOption('done');
    await expect(card.getByText('Quá hạn', { exact: true })).toHaveCount(0);
    await card.getByRole('button', { name: 'Sửa', exact: true }).click();
    await expect(page.getByLabel('Hạn hoàn thành', { exact: true })).toHaveValue('2020-01-01');
    await page.getByLabel('Hạn hoàn thành', { exact: true }).fill('');
    await page.getByRole('button', { name: 'Lưu', exact: true }).click();
    await expect(card.getByText('Chưa có hạn', { exact: true })).toBeVisible();
    await page.getByLabel('Tìm tiêu đề', { exact: true }).fill('not-found-' + suffix);
    await expect(page.getByText(/Không có kết quả phù hợp/)).toBeVisible();
    await page.getByLabel('Tìm tiêu đề', { exact: true }).fill('');
    await expect(page.getByRole('article')).toHaveCount(2);
    await page.getByRole('button', { name: 'Đặt lại', exact: true }).click();
    await expect(page.getByRole('article', { name: seeds[2].title, exact: true })).toBeVisible();
    await page.reload();
    await expect(card.getByText('Chưa có hạn', { exact: true })).toBeVisible();
  } finally { for (const id of ids) await request.delete('http://127.0.0.1:3001/api/tasks/' + id).catch(() => {}); }
});

test('375px, keyboard focus, literal XSS text and automated WCAG checks', async ({ page, request }) => {
  const title = '<img src=x onerror=alert(1)>';
  const res = await request.post('http://127.0.0.1:3001/api/tasks', { data: { title, assignee: 'Accessibility demo', dueDate: '2026-12-15' } });
  const { id } = await res.json();
  try {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('http://127.0.0.1:5173');
    await expect(page.getByRole('article', { name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('article', { name: title, exact: true }).locator('img')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Đến form công việc' })).toBeFocused();
    const outline = await page.getByRole('link', { name: 'Đến form công việc' }).evaluate(el => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
    await page.getByRole('article', { name: title, exact: true }).getByRole('button', { name: 'Sửa', exact: true }).click();
    await expect(page.getByLabel('Tiêu đề', { exact: true })).toBeFocused();
    await page.getByRole('button', { name: 'Hủy', exact: true }).click();
    await page.screenshot({ path: 'docs/evidence/session06-mobile.png', fullPage: true });
    await page.setViewportSize({ width: 1280, height: 900 });
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    await writeFile('docs/evidence/accessibility.json', JSON.stringify({ tool: 'axe-core via Playwright', viewport: '1280x900', violations: result.violations, passes: result.passes.length, incomplete: result.incomplete.length }, null, 2));
    expect(result.violations).toEqual([]);
    await page.screenshot({ path: 'docs/evidence/session06-desktop.png', fullPage: true });
  } finally { await request.delete('http://127.0.0.1:3001/api/tasks/' + id).catch(() => {}); }
});

test('live Playwright MCP protocol uses browser tools against the real app', async () => {
  test.setTimeout(90_000);
  const result = spawnSync(process.execPath, ['scripts/mcp-smoke.mjs'], { encoding: 'utf8', env: process.env, timeout: 80_000, windowsHide: true });
  expect(result.stdout + result.stderr).toContain('cleanup passed');
  expect(result.status).toBe(0);
});

test('record a local backup demo of the main flow', async ({ browser, request }) => {
  const longDemo = process.env.LONG_DEMO === '1';
  test.setTimeout(longDemo ? 180_000 : 90_000);
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, recordVideo: { dir: 'test-results/demo-video', size: { width: 1280, height: 900 } } });
  const page = await context.newPage();
  const seedIds: number[] = [];
  for (const data of [
    { title: 'Viết PRD và tiêu chí nghiệm thu', assignee: 'Lan', status: 'done', dueDate: '2026-12-10' },
    { title: 'Kiểm thử luồng công việc', assignee: 'Minh', status: 'doing', dueDate: '2026-12-12' },
    { title: 'Rà soát bảo mật API', assignee: 'An', status: 'todo', dueDate: '2026-12-14' },
  ]) {
    const res = await request.post('http://127.0.0.1:3001/api/tasks', { data });
    expect(res.status()).toBe(201); seedIds.push((await res.json()).id);
  }
  const title = 'Chuẩn bị Demo Day';
  let started = 0;
  async function pause(caption: string, shortMs: number, last = false) {
    if (longDemo) await page.evaluate(text => {
      let overlay = document.getElementById('demo-caption');
      if (!overlay) { overlay = document.createElement('div'); overlay.id = 'demo-caption'; document.body.append(overlay); }
      overlay.style.cssText = 'position:fixed;bottom:18px;left:24px;right:24px;z-index:9999;background:#163e3af2;color:white;border:1px solid #bcf17b;border-radius:12px;padding:18px 24px;font:20px/1.5 system-ui;box-shadow:0 3px 16px #0003';
      overlay.textContent = text;
    }, caption);
    await page.waitForTimeout(longDemo ? (last ? Math.max(1000, 120_000 - (Date.now() - started)) : 17_000) : shortMs);
  }
  await page.goto('http://127.0.0.1:5173');
  started = Date.now();
  await pause('Team Board • bản ghi localhost, dữ liệu mẫu. Theo dõi ai làm gì, tiến độ và hạn hoàn thành.', 2500);
  await page.getByLabel('Tiêu đề', { exact: true }).fill(title);
  await page.getByLabel('Người phụ trách', { exact: true }).fill('Nhóm demo');
  await page.getByLabel('Hạn hoàn thành', { exact: true }).fill('2026-12-15');
  await pause('1 / Thêm công việc: tiêu đề, người phụ trách và ngày. Validation được kiểm tra cả ở form lẫn API.', 2000);
  await page.getByRole('button', { name: 'Thêm', exact: true }).click();
  const card = page.getByRole('article', { name: title, exact: true });
  await expect(card).toBeVisible();
  await pause('2 / Task mới đã lưu vào SQLite qua Express/Prisma. Bảng hiển thị dữ liệu thật từ API.', 2500);
  await page.getByLabel('Tìm tiêu đề', { exact: true }).fill('Demo Day');
  await page.getByLabel('Sắp xếp', { exact: true }).selectOption('due');
  await pause('3 / Tìm tiêu đề và sắp xếp theo hạn. Không thay đổi dữ liệu gốc; task chưa có hạn đứng cuối.', 2000);
  await card.getByRole('combobox').selectOption('doing');
  await pause('4 / Chuyển Doing: trạng thái được cập nhật qua API, deadline giữ nguyên. Các cột phản ánh tiến độ.', 2500);
  await page.reload();
  await expect(card.getByRole('combobox')).toHaveValue('doing');
  await pause('5 / Reload vẫn giữ task, status và ngày vì dữ liệu ở DB. Bộ lọc chỉ là trạng thái xem của tab.', 2000);
  await card.getByRole('combobox').selectOption('done');
  await pause('6 / Hoàn thành. 70 test và 8 E2E đã đạt; bản này vẫn là local. CI trên GitHub, public URL và review nhóm cần xác nhận riêng.', 2500, true);
  await page.evaluate(() => document.getElementById('demo-caption')?.remove());
  await page.screenshot({ path: 'docs/evidence/session10-main-flow.png', fullPage: true });
  page.once('dialog', d => d.accept());
  await card.getByRole('button', { name: 'Xóa', exact: true }).click();
  await expect(card).toHaveCount(0);
  const video = page.video();
  await context.close();
  if (!video) throw new Error('Video was not recorded');
  await copyFile(await video.path(), 'docs/demo-backup.webm');
  for (const id of seedIds) expect((await request.delete('http://127.0.0.1:3001/api/tasks/' + id)).status()).toBe(204);
});

test('measure a 50-task localhost page load on isolated E2E data', async ({ page, request }) => {
  const ids: number[] = [];
  try {
    for (let i = 0; i < 50; i++) {
      const res = await request.post('http://127.0.0.1:3001/api/tasks', { data: { title: 'Hiệu năng task ' + i, assignee: 'Perf fixture' } });
      expect(res.status()).toBe(201); ids.push((await res.json()).id);
    }
    const start = performance.now();
    await page.goto('http://127.0.0.1:5173');
    await expect(page.getByRole('article', { name: /^Hiệu năng task / })).toHaveCount(50);
    const durationMs = Math.round((performance.now() - start) * 100) / 100;
    await writeFile('docs/evidence/performance.json', JSON.stringify({ environment: 'localhost Vite development server, Chromium, Windows', tasks: 50, runs: 1, durationMs, targetMs: 1000, scope: 'navigation to rendered 50 cards; not production latency or a benchmark distribution' }, null, 2));
    expect(durationMs).toBeLessThan(1000);
  } finally { for (const id of ids) await request.delete('http://127.0.0.1:3001/api/tasks/' + id).catch(() => {}); }
});
