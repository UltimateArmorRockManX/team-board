import { readdir, readFile, writeFile } from 'node:fs/promises';
const findings = [];
async function scan(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = dir + '/' + item.name;
    if (item.isDirectory()) await scan(path);
    else if (/\.(ts|tsx)$/.test(path) && !/\.test\./.test(path)) {
      const lines = (await readFile(path, 'utf8')).split('\n');
      for (let index = 0; index < lines.length; index++) {
        for (const [rule, pattern] of [
          ['dynamic-code', /\beval\s*\(|new\s+Function\s*\(/],
          ['unsafe-sql', /\$(queryRawUnsafe|executeRawUnsafe)\b/],
          ['html-injection', /dangerouslySetInnerHTML\s*=/],
        ]) if (pattern.test(lines[index])) findings.push({ file: path, line: index + 1, rule });
      }
    }
  }
}
await scan('server/src'); await scan('client/src');
const result = { tool: 'Team Board source policy scan', scope: ['server/src', 'client/src'], findings, limitation: 'Three prohibited patterns only; not a general vulnerability scanner or Semgrep replacement.' };
await writeFile('docs/evidence/source-policy-scan.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
process.exitCode = findings.length ? 1 : 0;
