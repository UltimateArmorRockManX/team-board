import { fileURLToPath } from 'node:url';
// Portable project-scoped browser path, never a global Chrome installation.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= fileURLToPath(new URL('../.cache/ms-playwright', import.meta.url));
const { chromium } = await import('@playwright/test');
const cli = new URL('../node_modules/@playwright/mcp/cli.js', import.meta.url);
process.argv = [process.execPath, fileURLToPath(cli), '--headless', '--isolated', '--executable-path', chromium.executablePath(), ...process.argv.slice(2)];
await import(cli.href);
