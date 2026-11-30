const reference = /\[\^([\w-]+)\]/;
const definition = /^ {0,3}\[\^([\w-]+)\]:[ \t]*([^\n]*)(?:\n|$)((?:(?:\n(?=[ \t])|(?: {4}|\t)[^\n]*(?:\n|$)))*)/;

// Keep definitions at their source position until the browser removes internal
// blocks. Collecting them during parsing could move private text outside its block.
export const footnotes = {
  extensions: [
    {
      name: 'pdfFootnoteDefinition',
      level: 'block',
      start(source) { return source.search(/^ {0,3}\[\^[\w-]+\]:/m); },
      tokenizer(source) {
        const match = definition.exec(source);
        if (!match) return;
        const [, label, firstLine, continuation] = match;
        const content = firstLine + '\n' + continuation.replace(/^(?: {4}|\t)/gm, '');
        return { type: 'pdfFootnoteDefinition', raw: match[0], label,
          tokens: this.lexer.blockTokens(content, [], true) };
      },
      renderer({ label, tokens }) {
        return `<div data-pdf-footnote-definition="${label}">${this.parser.parse(tokens)}</div>\n`;
      }
    },
    {
      name: 'pdfFootnoteReference',
      level: 'inline',
      start(source) { return source.search(reference); },
      tokenizer(source) {
        const match = reference.exec(source);
        if (match?.index !== 0 || this.lexer.state.inLink) return;
        return { type: 'pdfFootnoteReference', raw: match[0], label: match[1] };
      },
      renderer({ label }) {
        return `<sup data-pdf-footnote-reference="${label}"></sup>`;
      }
    }
  ]
};

// Runs in the print browser after internal material has been removed.
export function placeFootnotes({ id, headingText }) {
  const source = document.getElementById(id);
  const definitions = new Map();
  const references = [...source.querySelectorAll('[data-pdf-footnote-reference]')]
    .filter(element => !element.closest('[data-pdf-footnote-definition]'));
  for (const element of source.querySelectorAll('[data-pdf-footnote-definition]')) {
    const label = element.dataset.pdfFootnoteDefinition;
    if (definitions.has(label)) throw new Error(`Duplicate footnote definition [^${label}].`);
    definitions.set(label, element);
    element.remove();
  }
  if (!references.length) return;

  const section = document.createElement('section');
  section.className = 'footnotes';
  const heading = document.createElement('h2');
  heading.textContent = headingText;
  const list = document.createElement('ol');
  section.append(heading, list);
  const notes = new Map();
  const ids = new Set([...document.querySelectorAll('[id]')].map(element => element.id));
  const uniqueId = base => {
    while (ids.has(base)) base += '-';
    ids.add(base);
    return base;
  };

  for (const reference of references) {
    const label = reference.dataset.pdfFootnoteReference;
    if (!definitions.has(label)) throw new Error(`Missing visible footnote definition [^${label}].`);
    if (!notes.has(label)) {
      const definition = definitions.get(label);
      if (definition.querySelector('[data-pdf-footnote-reference], [data-pdf-footnote-definition]')) {
        throw new Error(`Nested footnotes are unsupported in [^${label}].`);
      }
      const item = document.createElement('li');
      const number = notes.size + 1;
      item.id = uniqueId(`${source.id}-footnote-${number}`);
      item.append(...definition.childNodes);
      list.append(item);
      notes.set(label, { item, number, count: 0 });
    }
    const note = notes.get(label);
    const link = document.createElement('a');
    const count = ++note.count;
    reference.id = uniqueId(`${source.id}-footnote-ref-${note.number}-${count}`);
    reference.removeAttribute('data-pdf-footnote-reference');
    link.href = `#${note.item.id}`;
    link.textContent = String(note.number);
    reference.append(link);

    const back = document.createElement('a');
    back.className = 'footnote-back';
    back.href = `#${reference.id}`;
    back.textContent = count === 1 ? '↩' : `↩${count}`;
    back.setAttribute('aria-label', `Back to reference ${count} for footnote ${note.number}`);
    (note.item.querySelector(':scope > p:last-of-type') || note.item).append(' ', back);
  }
  source.append(section);
}
