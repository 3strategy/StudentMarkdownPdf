#!/usr/bin/env node
// Assemble project Markdown into a mixed-orientation PDF. See README.md.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { Marked } from 'marked';
import { chromium } from 'playwright';
import { PDFDocument, PDFName, PDFNumber } from 'pdf-lib';
import { footnotes, placeFootnotes } from './footnotes.mjs';
import { collectInputs, appendixHtml, imageDataUrl, isWithin } from './inputs.mjs';
import { addContents, destinationPageNumbers } from './toc.mjs';
import { addSvgReplays } from './replays.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    folder: { type: 'string' }, list: { type: 'string' }, appendix: { type: 'string' },
    output: { type: 'string', short: 'o', default: 'project-book.pdf' },
    lang: { type: 'string' },
    'no-index': { type: 'boolean' }, 'no-cover-first': { type: 'boolean' }, 'no-appendix': { type: 'boolean' },
    toc: { type: 'boolean' }, 'cover-first': { type: 'boolean' },
    title: { type: 'string' }, 'margin-mm': { type: 'string', default: '18' },
    'portrait-diagrams': { type: 'string', default: '' }, 'landscape-diagrams': { type: 'string', default: '' },
    'inline-diagrams': { type: 'string', default: '' },
    'keep-work': { type: 'boolean', default: false },
    'browser-executable': { type: 'string' }, help: { type: 'boolean', short: 'h' }
  } });
  if (values.help) {
    console.log(`Usage: md2pdf [--folder DIR | --list FILE | FILE.md ...] [-o FILE.pdf]
From the Android project root, run with no options to export ./docs recursively to project-book.pdf.
The first chapter is the cover, followed by a linked index and the other chapters.
The source appendix includes Java, Kotlin, XML, Gradle scripts, Gradle properties and TOML.
Options:
  --no-index        Omit the clickable table of contents
  --no-cover-first  Put the index before the first chapter and include its headings
  --no-appendix     Omit project source listings
  --appendix DIR    Read source listings from DIR (default: current directory)
  --lang en|he      Set language and direction (default: Hebrew if the first title contains Hebrew, otherwise English)
  --toc, --cover-first   Positive forms retained for existing commands
  --title TEXT      Set the title in the running header and PDF metadata
  --margin-mm MM    Set left and right margins (default 18)
  --portrait-diagrams N,N   Force selected diagrams to portrait
  --landscape-diagrams N,N  Force selected diagrams to landscape
  --inline-diagrams N,N     Fit selected diagrams into the chapter text
  --browser-executable FILE  Use an existing Chromium-compatible browser
  --keep-work       Keep rendered HTML, Chromium PDF and layout manifest`);
    return;
  }
  if (values.appendix !== undefined && values['no-appendix']) throw new Error('Choose either --appendix DIR or --no-appendix.');
  if (values.toc && values['no-index']) throw new Error('Choose either --toc or --no-index.');
  if (values['cover-first'] && values['no-cover-first']) throw new Error('Choose either --cover-first or --no-cover-first.');
  if (values.folder === undefined && values.list === undefined && !positionals.length) values.folder = 'docs';
  const { files, title } = await collectInputs(values, positionals);
  const coverFirst = files.length > 1 && !values['no-cover-first'];
  if (values.lang !== undefined && !['en', 'he'].includes(values.lang)) throw new Error('--lang must be en or he.');
  const output = path.resolve(values.output);
  if (path.extname(output).toLowerCase() !== '.pdf') throw new Error('Output must end in .pdf.');
  const projectRoot = await fs.realpath(process.cwd());
  const margin = Number(values['margin-mm']);
  if (!Number.isFinite(margin) || margin < 10 || margin > 30) throw new Error('--margin-mm must be between 10 and 30.');
  const numbers = value => {
    if (!value) return [];
    if (!/^\d+(,\d+)*$/.test(value) || value.split(',').some(n => Number(n) < 1)) throw new Error('Diagram overrides must be comma-separated positive indices.');
    return value.split(',').map(Number);
  };
  const portrait = numbers(values['portrait-diagrams']);
  const landscape = numbers(values['landscape-diagrams']);
  const inline = numbers(values['inline-diagrams']);
  if (portrait.some(n => landscape.includes(n)) || inline.some(n => portrait.includes(n) || landscape.includes(n))) throw new Error('Choose a single layout for each diagram.');
  const parser = new Marked({ gfm: true }, footnotes);
  const sources = await Promise.all(files.map(async (file, index) => {
    const bytes = await fs.readFile(file);
    return {
      id: `document-${index + 1}`,
      file,
      url: pathToFileURL(file).href,
      imageRoot: isWithin(projectRoot, file) ? projectRoot : path.dirname(file),
      sha256: hash(bytes),
      html: parser.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''))
    };
  }));
  const mermaidFile = fileURLToPath(import.meta.resolve('mermaid/dist/mermaid.min.js'));
  const css = await fs.readFile(path.join(scriptDir, 'print.css'), 'utf8');
  await fs.mkdir(path.dirname(output), { recursive: true });
  const workRoot = await fs.realpath(path.dirname(output));
  const work = await fs.mkdtemp(path.join(workRoot, 'tmp_pdf_export_'));
  let browser;
  let completed = false;
  try {
    browser = await chromium.launch({ headless: true, ...(values['browser-executable'] ? { executablePath: path.resolve(values['browser-executable']) } : {}) });
    const page = await browser.newPage({ viewport: { width: 1400, height: 1100 }, deviceScaleFactor: 1 });
    const lang = values.lang ?? await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      doc.querySelectorAll('.internal-only').forEach(element => element.remove());
      return /\p{Script=Hebrew}/u.test(doc.querySelector('h1')?.textContent || '') ? 'he' : 'en';
    }, sources[0].html);
    const hebrew = lang === 'he';
    const labels = hebrew
      ? { appendix: 'נספח: קוד הפרויקט', footnotes: 'הערות שוליים', toc: 'תוכן עניינים' }
      : { appendix: 'Appendix: Project source', footnotes: 'Footnotes', toc: 'Table of contents' };
    const appendix = values['no-appendix'] ? '' : await appendixHtml(values.appendix ?? projectRoot, escapeHtml, labels.appendix);
    const networkRequests = [];
    await page.route(/^https?:/, route => { networkRequests.push(route.request().url()); return route.abort(); });
    await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>');
    // Only the known local renderer executes; Markdown is parsed into an inert DOM below.
    await page.addScriptTag({ path: mermaidFile });
    await page.addStyleTag({ content: css });
    await page.addStyleTag({ content: `@page { size: A4 portrait; margin: ${margin + 4}mm ${margin}mm ${margin + 2}mm; } @page wide { size: A4 landscape; } @page tall { size: A4 portrait; } :root { --replay-art-height: ${210 - 2 * margin - 48}mm; }` });
    const sourcePaths = new Map(sources.map(({ id, file, imageRoot }) => [id, { file, imageRoot }]));
    await page.exposeFunction('loadLocalImage', (id, src) => {
      const { file, imageRoot } = sourcePaths.get(id);
      return imageDataUrl(src, file, imageRoot);
    });
    const excludedInternalBlocks = await page.evaluate(async ({ sources, appendix, title, fallbackTitle, lang }) => {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
      const documentIds = new Map(sources.map(({ id, url }) => [url, id]));
      let excluded = 0;
      for (const { id, url, html } of sources) {
        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const internal = parsed.querySelectorAll('.internal-only');
        excluded += internal.length;
        internal.forEach(element => element.remove());
        parsed.querySelectorAll('script,style,iframe,object,embed,link,meta,base,form,svg,template').forEach(element => element.remove());
        for (const element of parsed.body.querySelectorAll('*')) {
          for (const attr of [...element.attributes]) {
            if (/^on/i.test(attr.name) || ['style', 'srcdoc', 'srcset', 'ping'].includes(attr.name)) element.removeAttribute(attr.name);
          }
        }

        const section = document.createElement('section');
        section.className = 'markdown-source';
        section.id = id;
        for (const comment of commentsIn(parsed.body)) comment.remove();
        const anchors = new Map();
        for (const element of parsed.body.querySelectorAll('[id],h1,h2,h3,h4,h5,h6')) {
          const original = element.id || element.textContent.toLowerCase()
            .replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-');
          let slug = original || 'section';
          let duplicate = 1;
          while (anchors.has(slug)) slug = `${original || 'section'}-${duplicate++}`;
          anchors.set(slug, true);
          element.id = `${id}-${slug}`;
        }
        for (const link of parsed.body.querySelectorAll('a[href]')) {
          const href = link.getAttribute('href');
          if (!href) continue;
          if (href.startsWith('#')) {
            link.setAttribute('href', href.length > 1 ? `#${id}-${href.slice(1)}` : `#${id}`);
            continue;
          }
          const resolved = new URL(href, url);
          const target = documentIds.get(resolved.href.split(/[?#]/, 1)[0]);
          if (target) {
            link.setAttribute('href', resolved.hash ? `#${target}-${resolved.hash.slice(1)}` : `#${target}`);
          } else if (['https:', 'http:', 'mailto:'].includes(resolved.protocol)) link.href = resolved.href;
          else link.removeAttribute('href');
        }
        for (const image of parsed.body.querySelectorAll('img')) {
          const src = image.getAttribute('src') || '';
          image.removeAttribute('loading');
          if (!src.startsWith('data:image/')) image.src = await window.loadLocalImage(id, src);
        }
        section.append(...parsed.body.childNodes);
        document.body.append(section);
      }
      if (appendix) document.body.insertAdjacentHTML('beforeend', appendix);
      document.title = title || document.querySelector('.markdown-source h1')?.textContent || fallbackTitle;
      return excluded;

      function commentsIn(root) {
        const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
        const comments = [];
        while (walker.nextNode()) comments.push(walker.currentNode);
        return comments;
      }
    }, { sources: sources.map(({ id, url, html }) => ({ id, url, html })), appendix,
      title: values.title, fallbackTitle: title, lang });
    for (const { id } of sources) await page.evaluate(placeFootnotes, { id, headingText: labels.footnotes });
    const replays = await page.evaluate(addSvgReplays, lang);

    const report = await page.evaluate(async ({ portrait, landscape, inline, margin }) => {
      await Promise.all([...document.images].map(image => image.decode()));
      await document.fonts.ready;
      window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'base', deterministicIds: true,
        fontFamily: 'Arial, sans-serif', fontSize: 16,
        themeVariables: { primaryColor: '#eef3f9', primaryTextColor: '#162235', primaryBorderColor: '#20598a', lineColor: '#5f6b7a', secondaryColor: '#ffffff', tertiaryColor: '#f5f8fc', clusterBkg: '#f5f8fc', clusterBorder: '#d8dfe8', edgeLabelBackground: '#ffffff' },
        flowchart: { htmlLabels: false, useMaxWidth: false, wrappingWidth: 230, nodeSpacing: 26, rankSpacing: 28, padding: 10, subGraphTitleMargin: { top: 8, bottom: 12 } },
        sequence: { useMaxWidth: false, wrap: true, actorMargin: 42, width: 170, messageMargin: 32, mirrorActors: false }
      });
      const blocks = [...document.querySelectorAll('.markdown-source pre > code.language-mermaid')];
      if ([...portrait, ...landscape, ...inline].some(n => n > blocks.length)) throw new Error('Diagram override exceeds the Mermaid diagram count.');
      const diagrams = [];
      const mmPx = 96 / 25.4;
      for (let i = 0; i < blocks.length; i++) {
        const code = blocks[i];
        const source = code.textContent;
        let svg;
        try {
          ({ svg } = await window.mermaid.render(`export-diagram-${i + 1}`, source));
        } catch (error) {
          throw new Error(`Mermaid diagram ${i + 1} in ${code.closest('.markdown-source').id}: ${error.message || error}`);
        }
        const figure = document.createElement('figure');
        figure.className = 'diagram-page';
        figure.dataset.diagram = String(i + 1);
        let sibling = code.parentElement.previousElementSibling;
        while (sibling && !/^H[12]$/.test(sibling.tagName)) sibling = sibling.previousElementSibling;
        const section = sibling?.textContent || code.closest('.markdown-source').querySelector('h1')?.textContent || document.title;
        const heading = document.createElement('div'); heading.className = 'diagram-context'; heading.textContent = section;
        const art = document.createElement('div'); art.className = 'diagram-art'; art.innerHTML = svg;
        figure.append(heading, art);
        const next = code.parentElement.nextElementSibling;
        if (next?.tagName === 'P' && /^Figure\s+\d+/i.test(next.textContent)) {
          const caption = document.createElement('figcaption'); caption.innerHTML = next.innerHTML;
          figure.append(caption); next.remove();
        }
        code.parentElement.replaceWith(figure);
        const image = art.querySelector('svg');
        const viewBox = image.viewBox.baseVal;
        const width = viewBox.width, height = viewBox.height;
        if (!(width > 0 && height > 0)) throw new Error(`Diagram ${i + 1} has no usable dimensions.`);
        const direction = source.match(/^\s*(?:flowchart|graph)\s+(LR|RL|TD|TB|BT)\b/m)?.[1];
        let orientation = ['LR', 'RL'].includes(direction) ? 'landscape' : direction ? 'portrait' : width / height > 1.2 ? 'landscape' : 'portrait';
        if (portrait.includes(i + 1)) orientation = 'portrait';
        if (landscape.includes(i + 1)) orientation = 'landscape';
        if (inline.includes(i + 1)) {
          orientation = 'inline';
          heading.remove();
          figure.className = 'inline-diagram';
        } else {
          figure.classList.add(orientation);
        }
        const pageWidth = orientation === 'landscape' ? 297 : 210;
        const pageHeight = orientation === 'landscape' ? 210 : 297;
        const availableWidth = (pageWidth - 2 * margin) * mmPx;
        // Reserve a small rounding buffer inside the @page printable height.
        const availableHeight = (pageHeight - 2 * margin - 6) * mmPx - 8;
        figure.style.width = `${availableWidth}px`;
        const captionHeight = figure.querySelector('figcaption')?.getBoundingClientRect().height || 0;
        const headingHeight = heading.getBoundingClientRect().height;
        const artHeight = availableHeight - captionHeight - headingHeight - 42;
        const scale = Math.min(availableWidth / width, artHeight / height, orientation === 'inline' ? 1 : 1.7);
        if (!(scale > 0)) throw new Error(`Diagram ${i + 1} has no room on its ${orientation} page.`);
        image.removeAttribute('style');
        image.setAttribute('width', String(width * scale)); image.setAttribute('height', String(height * scale));
        image.style.maxWidth = 'none';
        image.setAttribute('role', 'img'); image.setAttribute('aria-label', figure.querySelector('figcaption strong')?.textContent || section);
        art.style.height = `${height * scale}px`;
        if (figure.getBoundingClientRect().height > availableHeight + 1) throw new Error(`Diagram ${i + 1} does not fit its ${orientation} page.`);
        diagrams.push({ index: i + 1, section, orientation, sourceWidth: width, sourceHeight: height, scale, renderedWidth: width * scale, renderedHeight: height * scale });
      }
      return { title: document.title, diagrams,
        headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => ({ id: h.id, text: h.textContent })) };
    }, { portrait, landscape, inline, margin });
    const tocTargets = !values['no-index'] ? await page.evaluate(addContents, {
      title: labels.toc, coverFirst
    }) : [];
    if (networkRequests.length) throw new Error(`Document attempted ${networkRequests.length} network asset request(s); export is local-only.`);
    await page.emulateMedia({ media: 'print' });
    const chromePdf = path.join(work, 'chromium.pdf');
    const decoration = `width:100%;margin:0 ${margin}mm;font-family:Arial,sans-serif;font-size:10px;color:#5f6b7a;display:flex;align-items:center;`;
    const printOptions = { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true, tagged: true, outline: true,
      headerTemplate: `<div dir="${hebrew ? 'rtl' : 'ltr'}" style="${decoration}"><span>${escapeHtml(report.title)}</span></div>`,
      footerTemplate: `<div style="${decoration};justify-content:flex-end"><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`
    };
    let tocPages = [];
    if (tocTargets.length) {
      // Chromium has already paginated the contents, diagrams and chapters in this pass.
      // A fixed page-number column gives the real numbers the same room as the placeholders.
      const draft = await PDFDocument.load(await page.pdf(printOptions));
      tocPages = destinationPageNumbers(draft, tocTargets);
      await page.locator('.project-toc-page').evaluateAll((elements, numbers) => {
        elements.forEach((element, index) => { element.textContent = String(numbers[index]); });
      }, tocPages);
    }
    await fs.writeFile(path.join(work, 'rendered.html'), await page.content(), 'utf8');
    const pdf = await PDFDocument.load(await page.pdf({ ...printOptions, path: chromePdf }));
    if (tocTargets.length && destinationPageNumbers(pdf, tocTargets).some((number, index) => number !== tocPages[index])) {
      throw new Error('Table of contents page numbers changed during printing.');
    }
    pdf.setTitle(report.title);
    pdf.setCreator('Student Markdown PDF exporter');
    const pages = pdf.getPages().map((p, i) => ({ page: i + 1, width: p.getWidth(), height: p.getHeight(), orientation: p.getWidth() > p.getHeight() ? 'landscape' : 'portrait' }));
    for (const replay of replays) {
      replay.pages = destinationPageNumbers(pdf, replay.targets);
      for (const [index, number] of replay.pages.entries()) {
        if (pages[number - 1].orientation !== 'landscape' || (index && number !== replay.pages[index - 1] + 1)) {
          throw new Error('SVG replay frames must occupy consecutive landscape pages.');
        }
        if (index + 1 < replay.pages.length) pdf.getPage(number - 1).node.set(PDFName.of('Dur'), PDFNumber.of(replay.seconds));
      }
    }
    const widePages = report.diagrams.filter(d => d.orientation === 'landscape').length + replays.reduce((n, r) => n + r.pages.length, 0);
    if (pages.filter(p => p.orientation === 'landscape').length !== widePages) throw new Error('Unexpected landscape page count: artwork may have overflowed or a page-size switch failed.');
    // Detect concurrent source edits rather than silently attaching stale output to fresh Markdown.
    for (const { file, sha256 } of sources) {
      if (hash(await fs.readFile(file)) !== sha256) throw new Error(`Markdown changed during export: ${file}`);
    }
    await fs.writeFile(output, await pdf.save());
    const manifest = { output, title: report.title, inputs: sources.map(({ file, sha256 }) => ({ file, sha256 })),
      marginMm: margin, excludedInternalBlocks, diagrams: report.diagrams, replays, pages, headings: report.headings };
    await fs.writeFile(path.join(work, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    completed = true;
    console.log(JSON.stringify({ output, pageCount: pages.length, excludedInternalBlocks, landscapePages: pages.filter(p => p.orientation === 'landscape').map(p => p.page), diagrams: report.diagrams.map(d => ({ index: d.index, orientation: d.orientation })), ...(values['keep-work'] ? { work } : {}) }, null, 2));
  } catch (error) {
    console.error(`Diagnostic files retained in ${work}`);
    throw error;
  } finally {
    await browser?.close();
    if (completed && !values['keep-work']) {
      // Delete only the exact temporary directory created by this invocation.
      if (path.dirname(work) !== workRoot || !path.basename(work).startsWith('tmp_pdf_export_')) throw new Error('Unsafe temporary-directory cleanup target.');
      await fs.rm(work, { recursive: true });
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
}
