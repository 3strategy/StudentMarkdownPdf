// Runs in Chromium. Keep author artwork inside image documents, including the stills.
export async function addSvgReplays(lang) {
  const labels = lang === 'he'
    ? { replay: 'הצגת רצף האיורים', back: 'חזרה לטקסט', previous: 'הקודם', next: 'הבא', again: 'מההתחלה' }
    : { replay: 'Play the illustrated sequence', back: 'Back to reading', previous: 'Previous', next: 'Next', again: 'Replay' };
  const link = (text, id) => {
    const anchor = document.createElement('a');
    anchor.textContent = text;
    anchor.href = '#' + id;
    return anchor;
  };
  const replays = [];
  const prefix = 'data:image/svg+xml;base64,';
  for (const image of document.querySelectorAll('.markdown-source img')) {
    if (!image.src.startsWith(prefix)) continue;
    const bytes = Uint8Array.from(atob(image.src.slice(prefix.length)), c => c.charCodeAt(0));
    const xml = new DOMParser().parseFromString(new TextDecoder().decode(bytes), 'image/svg+xml');
    const art = xml.documentElement;
    if (!art.hasAttribute('data-pdf-seconds')) continue;
    const seconds = Number(art.getAttribute('data-pdf-seconds'));
    const frames = [...art.querySelectorAll(':scope > g[data-pdf-frame]')];
    if (!Number.isFinite(seconds) || seconds <= 0 || frames.length < 2 ||
        frames.some(frame => !frame.getAttribute('data-pdf-frame').trim())) {
      throw new Error('An SVG replay needs a positive data-pdf-seconds and at least two labelled frame groups.');
    }
    const id = 'svg-replay-' + (replays.length + 1);
    const poster = document.createElement('span');
    poster.id = id + '-poster';
    poster.className = 'replay-poster';
    const illustration = image.closest('a') || image;
    illustration.replaceWith(poster);
    poster.append(illustration, link(labels.replay, id + '-1'));
    const title = art.querySelector(':scope > title')?.textContent || image.alt;
    // The author supplies discrete poses. Shared geometry remains vector artwork.
    const style = xml.createElementNS(art.namespaceURI, 'style');
    style.textContent = '* { animation: none !important; transition: none !important; }';
    art.append(style);
    art.querySelectorAll('animate, animateTransform, animateMotion, set').forEach(node => node.remove());
    const targets = [];
    for (const [index, frame] of frames.entries()) {
      for (const other of frames) other.style.setProperty('display', other === frame ? 'inline' : 'none', 'important');
      frame.style.setProperty('opacity', '1', 'important');
      frame.style.setProperty('visibility', 'visible', 'important');
      const still = document.createElement('img');
      still.alt = frame.getAttribute('data-pdf-frame');
      still.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(xml));
      const page = document.createElement('section');
      page.id = id + '-' + (index + 1);
      page.className = 'replay-page';
      const heading = document.createElement('header');
      heading.textContent = title;
      const caption = document.createElement('strong');
      caption.textContent = (index + 1) + ' / ' + frames.length + '   ·   ' + still.alt;
      const nav = document.createElement('nav');
      if (index > 0) nav.append(link(labels.previous, targets[index - 1]));
      nav.append(index + 1 < frames.length ? link(labels.next, id + '-' + (index + 2)) : link(labels.again, targets[0]));
      nav.append(link(labels.back, poster.id));
      page.append(heading, still, caption, nav);
      document.body.append(page);
      targets.push(page.id);
      if (index + 1 === frames.length) image.src = still.src;
    }
    replays.push({ targets, seconds });
  }
  return replays;
}
