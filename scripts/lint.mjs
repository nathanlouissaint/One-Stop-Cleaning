import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const files = ['src/main.js', 'src/data.js', 'src/analytics.js', 'src/scheduling.js', 'src/config.js', 'server.mjs', 'lib/quote.mjs', 'lib/pages.mjs', 'lib/config.mjs', 'scripts/build.mjs', 'scripts/lint.mjs', 'test/quote.test.mjs', 'test/infrastructure.test.mjs', 'test/site.test.mjs'];
for (const file of files) {
  execFileSync(process.execPath, ['--check', file]);
  const source = await readFile(file, 'utf8');
  for (const [pattern, message] of [[/\beval\s*\(/, 'eval'], [/\bvar\s+/, 'legacy declaration'], [/console\.log\([^)]*(?:API_KEY|SECRET)/i, 'possible secret logging']]) if (pattern.test(source)) throw new Error(`${file}: forbidden ${message}`);
}
console.log(`Syntax and safety checks passed for ${files.length} JavaScript files.`);
