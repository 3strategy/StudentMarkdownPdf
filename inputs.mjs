import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ignored = new Set(['node_modules', 'build', 'dist', 'out', 'target', 'bin', 'obj', 'coverage']);
const markdown = /\.(?:md|markdown)$/i;
const skipMarkdown = file => markdown.test(file) && /^skip-/i.test(path.basename(file));
const sorted = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const displayPath = (root, file) => path.relative(root, file).split(path.sep).join('/');

async function walk(root) {
  if (!(await fs.stat(root)).isDirectory()) throw new Error(`Expected a directory: ${root}`);
  const files = [];
  async function visit(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name.startsWith('tmp_')) continue;
      const item = path.join(directory, entry.name);
      if (entry.isFile()) files.push(item);
      if (entry.isDirectory() && !ignored.has(entry.name.toLowerCase())) await visit(item);
    }
  }
  await visit(root);
  return files.sort((a, b) => sorted(displayPath(root, a), displayPath(root, b)));
}

export async function collectInputs({ folder, list }, positionals) {
  if ([folder !== undefined, list !== undefined, positionals.length > 0].filter(Boolean).length !== 1) {
    throw new Error('Choose one input mode: --folder DIR, --list FILE, or explicit Markdown paths.');
  }
  let supplied = positionals;
  let title = 'Project documentation';
  if (folder !== undefined) {
    const root = path.resolve(folder);
    title = path.basename(root);
    supplied = (await walk(root)).filter(file => markdown.test(file) && path.basename(file).toLowerCase() !== 'agents.md');
    // Keep the numbered book together when a mixed docs tree also contains technical notes.
    const cover = supplied.find(file => path.basename(file).toLowerCase() === '00-cover.md');
    if (cover) {
      const bookDir = path.dirname(cover);
      const chapterOrder = file => file === cover ? 0 : path.dirname(file) === bookDir ? 1 : 2;
      supplied.sort((a, b) => chapterOrder(a) - chapterOrder(b));
    }
  }
  if (list !== undefined) {
    const listPath = path.resolve(list);
    const lines = (await fs.readFile(listPath, 'utf8')).replace(/^\uFEFF/, '').split(/\r?\n/);
    supplied = lines.map(line => line.trim()).filter(Boolean)
      .map(file => path.resolve(path.dirname(listPath), file));
    title = path.parse(listPath).name;
  }
  const files = [];
  const seen = new Set();
  for (const name of supplied) {
    if (skipMarkdown(name)) continue;
    const file = await fs.realpath(name);
    if (!markdown.test(file) || !(await fs.stat(file)).isFile()) throw new Error(`Expected a Markdown file: ${name}`);
    if (skipMarkdown(file)) continue;
    if (seen.has(file)) throw new Error(`Markdown file appears twice: ${name}`);
    seen.add(file);
    files.push(file);
  }
  if (!files.length) throw new Error('No Markdown inputs remain after excluding skip- files.');
  return { files, title };
}

function appendixLanguage(file) {
  if (/\.java$/i.test(file)) return 'java';
  if (/\.kts?$/i.test(file)) return 'kotlin';
  if (/\.gradle$/i.test(file)) return 'groovy';
  if (/\.toml$/i.test(file)) return 'toml';
  if (/\.xml$/i.test(file)) return 'xml';
  if (path.basename(file) === 'gradle.properties' || /^gradle\/(?:.*\/)?gradle-[^/]+\.properties$/.test(file)) return 'properties';
}

export async function appendixHtml(directory, escapeHtml, title) {
  const root = path.resolve(directory);
  const entries = [];
  for (const file of await walk(root)) {
    const name = displayPath(root, file);
    const language = appendixLanguage(name);
    if (!language) continue;
    const contents = (await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, '');
    entries.push(`<h2>${escapeHtml(name)}</h2><pre><code class="language-${language}">${escapeHtml(contents)}</code></pre>`);
  }
  if (!entries.length) throw new Error(`No project source files found in ${root}. Run from the Android project root, use --appendix DIR, or use --no-appendix for a chapters-only PDF.`);
  return `<section id="source-appendix" class="source-appendix"><h1>${escapeHtml(title)}</h1>${entries.join('\n')}</section>`;
}

export function isWithin(root, file) {
  const relative = path.relative(root, file);
  return !path.isAbsolute(relative) && relative.split(path.sep)[0] !== '..';
}

const imageTypes = new Map(Object.entries({
  '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.gif': 'gif',
  '.webp': 'webp', '.svg': 'svg+xml', '.avif': 'avif'
}));

export async function imageDataUrl(src, input, root) {
  if (!src || /^(?:[a-z][a-z0-9+.-]*:|[\\/])/i.test(src)) {
    throw new Error(`Use a project-relative image in ${input}: ${src}`);
  }
  const file = await fs.realpath(fileURLToPath(new URL(src, pathToFileURL(input))));
  const type = imageTypes.get(path.extname(file).toLowerCase());
  if (!type || !isWithin(root, file) || !(await fs.stat(file)).isFile()) {
    throw new Error(`Image must be a supported file inside ${root}: ${src}`);
  }
  return `data:image/${type};base64,${(await fs.readFile(file)).toString('base64')}`;
}
