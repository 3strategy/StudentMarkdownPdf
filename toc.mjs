import { PDFArray, PDFDict, PDFName } from 'pdf-lib';

// Runs in the browser after hidden notes have been removed.
export function addContents({ title, coverFirst }) {
  const chapters = [...document.querySelectorAll('.markdown-source')];
  const firstChapter = chapters[coverFirst ? 1 : 0];
  const headings = chapters.slice(coverFirst ? 1 : 0).flatMap(chapter =>
    [...chapter.querySelectorAll('h1, h2, h3')].filter(heading => !heading.closest('.footnotes'))
  );
  const appendix = document.querySelector('#source-appendix > h1');
  if (appendix) headings.push(appendix);

  const contents = document.createElement('nav');
  contents.className = 'project-toc';
  const heading = document.createElement('h1');
  heading.id = 'project-toc-title';
  heading.textContent = title;
  contents.setAttribute('aria-labelledby', heading.id);
  const list = document.createElement('ul');
  contents.append(heading, list);

  const targets = [];
  for (const section of headings) {
    const text = section.textContent.trim();
    if (!text) continue;
    // ASCII destinations keep Chromium's PDF name encoding independent of the heading language.
    const anchor = document.createElement('span');
    anchor.id = `project-toc-target-${targets.length + 1}`;
    anchor.append(...section.childNodes);
    section.append(anchor);
    targets.push(anchor.id);

    const item = document.createElement('li');
    item.className = `project-toc-level-${section.tagName.slice(1)}`;
    const link = document.createElement('a');
    link.href = `#${anchor.id}`;
    const label = document.createElement('span');
    label.textContent = text;
    const number = document.createElement('span');
    number.className = 'project-toc-page';
    number.textContent = '00000';
    link.append(label, number);
    item.append(link);
    list.append(item);
  }

  if (!targets.length) throw new Error('The table of contents needs at least one heading at level 1, 2, or 3.');
  firstChapter.before(contents);
  return targets;
}

export function contentsPageNumbers(pdf, targets) {
  const pages = new Map(pdf.getPages().map(({ ref }, index) => [ref, index + 1]));
  const destinations = pdf.catalog.lookupMaybe(PDFName.of('Dests'), PDFDict);
  return targets.map(id => {
    const destination = destinations?.lookupMaybe(PDFName.of(id), PDFArray);
    const page = pages.get(destination?.get(0));
    if (!page) throw new Error(`Could not resolve PDF page for contents entry ${id}.`);
    return page;
  });
}
