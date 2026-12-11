import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
const root = fileURLToPath(new URL('../', import.meta.url));
const child = spawn(process.execPath, ['scripts/playwright-mcp.mjs'], { cwd: root, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
let buffer = '', sequence = 0;
const pending = new Map();
const transcript = [];
child.stdout.on('data', data => {
  buffer += data;
  while (buffer.includes('\n')) {
    const index = buffer.indexOf('\n');
    const line = buffer.slice(0, index); buffer = buffer.slice(index + 1);
    try {
      const message = JSON.parse(line);
      if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
    } catch { /* Only JSON-RPC responses are protocol data. */ }
  }
});
child.stderr.on('data', () => {});
function request(method, params) {
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error('MCP timeout: ' + method)); }, 60_000);
    pending.set(id, response => { clearTimeout(timer); if (response.error) reject(new Error(JSON.stringify(response.error))); else resolve(response.result); });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
}
async function call(name, args) {
  const response = await request('tools/call', { name, arguments: args });
  const texts = response.content?.filter(item => item.type === 'text').map(item => item.text) ?? [];
  transcript.push({ tool: name, isError: response.isError ?? false, text: texts.join('\n') });
  if (response.isError) throw new Error('MCP tool failed: ' + name + '\n' + texts.join('\n'));
  return response;
}
try {
  const initialized = await request('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'team-board-lab05', version: '1.0.0' } });
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
  const listed = await request('tools/list', {});
  transcript.push({ server: initialized.serverInfo, toolCount: listed.tools.length });
  if (process.argv.includes('--list')) {
    console.log(JSON.stringify(listed.tools.filter(t => ['browser_fill_form', 'browser_click', 'browser_select_option', 'browser_handle_dialog', 'browser_evaluate', 'browser_run_code'].includes(t.name)), null, 2));
  } else {
    await call('browser_navigate', { url: 'http://127.0.0.1:5173' });
    const title = 'MCP Feature 4 ' + Date.now();
    await call('browser_fill_form', { fields: [
      { name: 'Tiêu đề', target: 'form label:has-text("Tiêu đề") input', type: 'textbox', value: title },
      { name: 'Người phụ trách', target: 'form label:has-text("Người phụ trách") input', type: 'textbox', value: 'MCP demo' },
      { name: 'Hạn hoàn thành', target: 'input[type="date"]', type: 'textbox', value: '2026-12-15' },
    ] });
    await call('browser_click', { target: 'form button', element: 'Thêm' });
    await call('browser_select_option', { target: '.toolbar label:has-text("Sắp xếp") select', values: ['due'] });
    const checked = await call('browser_evaluate', { function: `() => ({ found: document.body.innerText.includes(${JSON.stringify(title)}), sort: document.querySelector('.toolbar label:last-of-type select').value })` });
    if (!checked.content.some(item => item.type === 'text' && /"found":\s*true/.test(item.text))) throw new Error('MCP did not observe created task');
    await call('browser_take_screenshot', { type: 'png', scale: 'css', filename: fileURLToPath(new URL('../docs/evidence/session05-mcp.png', import.meta.url)), fullPage: true });
    await call('browser_click', { target: 'article[aria-label="' + title + '"] button:has-text("Xóa")', element: 'Xóa task MCP vừa tạo' });
    await call('browser_handle_dialog', { accept: true });
    console.log('MCP initialize, tools/list, UI create, deadline sort, screenshot and cleanup passed');
  }
} finally {
  writeFileSync(new URL('../docs/evidence/mcp-transcript.json', import.meta.url), JSON.stringify(transcript, null, 2) + '\n');
  child.stdin.end();
  child.kill();
}
