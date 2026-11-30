import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PDFDocument, PDFName } from 'pdf-lib';
import { destinationPageNumbers } from '../toc.mjs';

test('replay navigation and timing survive final PDF pagination', async t => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'student-md-replay-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  await fs.writeFile(path.join(directory, 'steps.svg'), `<svg xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 80 40" data-pdf-seconds="2.6"><title>Two steps</title>
    <g data-pdf-frame="Left"><circle cx="20" cy="20" r="10"/></g>
    <g data-pdf-frame="Right"><circle cx="60" cy="20" r="10"/></g></svg>`);
  await fs.writeFile(path.join(directory, 'chapter.md'),
    '# Example\n\n[![Steps](steps.svg)](https://example.org)\n\n```mermaid\nflowchart LR\nA --> B\n```\n');
  const cli = fileURLToPath(new URL('../export.mjs', import.meta.url));
  const args = [cli, 'chapter.md', '--no-appendix', '--toc', '--lang', 'he', '--inline-diagrams', '1', '-o', 'book.pdf'];
  if (process.env.BROWSER_EXECUTABLE) args.push('--browser-executable', process.env.BROWSER_EXECUTABLE);
  execFileSync(process.execPath, args, { cwd: directory });

  const pdf = await PDFDocument.load(await fs.readFile(path.join(directory, 'book.pdf')));
  assert.equal(pdf.getPageCount(), 4);
  assert.deepEqual(destinationPageNumbers(pdf, ['svg-replay-1-poster', 'svg-replay-1-1', 'svg-replay-1-2']), [2, 3, 4]);
  assert.deepEqual(pdf.getPages().map(page => page.getWidth() > page.getHeight()), [false, false, true, true]);
  const duration = PDFName.of('Dur');
  assert.deepEqual(pdf.getPages().map(page => page.node.get(duration)?.asNumber()), [undefined, undefined, 2.6, undefined]);
});
