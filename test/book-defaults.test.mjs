import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import { destinationPageNumbers } from '../toc.mjs';

test('project book defaults and independent opt-outs', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'student-md-book-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const book = path.join(root, 'docs', 'book');
  await fs.mkdir(book, { recursive: true });
  await fs.writeFile(path.join(book, '00-cover.md'), '# ספר לדוגמה\n');
  await fs.writeFile(path.join(root, 'docs', 'Architecture.md'), '# Chapter\n');
  await fs.writeFile(path.join(root, 'docs', 'AGENTS.md'), '# Editor instructions\n');
  await fs.writeFile(path.join(root, 'Example.java'), 'class Example {}\n');
  const cli = fileURLToPath(new URL('../export.mjs', import.meta.url));
  async function exportBook(...args) {
    if (process.env.BROWSER_EXECUTABLE) args.push('--browser-executable', process.env.BROWSER_EXECUTABLE);
    execFileSync(process.execPath, [cli, ...args], { cwd: root });
    return PDFDocument.load(await fs.readFile(path.join(root, 'project-book.pdf')));
  }

  const full = await exportBook();
  assert.equal(full.getTitle(), 'ספר לדוגמה');
  assert.equal(full.getPageCount(), 4);
  assert.deepEqual(destinationPageNumbers(full, ['project-toc-target-1', 'project-toc-target-2']), [3, 4]);

  const chapters = await exportBook('--no-appendix', '--no-cover-first');
  assert.equal(chapters.getPageCount(), 3);
  assert.deepEqual(destinationPageNumbers(chapters, ['project-toc-target-1', 'project-toc-target-2']), [2, 3]);

  const unindexed = await exportBook('--no-index');
  assert.equal(unindexed.getPageCount(), 3);
  assert.throws(() => destinationPageNumbers(unindexed, ['project-toc-target-1']));
});
