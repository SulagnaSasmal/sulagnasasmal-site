// Reads a source's public pages and splits them into passages, one or more for each heading.
import { readFile } from 'node:fs/promises';

const MAX_PAGES = 40;
const MAX_WORDS = 130;
const MIN_WORDS = 12;
const SKIP = new Set(['script', 'style', 'noscript', 'svg', 'nav', 'footer', 'aside', 'form', 'button', 'select', 'template', 'iframe', 'audio', 'head']);
const BLOCK = new Set(['p', 'li', 'div', 'section', 'article', 'tr', 'td', 'th', 'dt', 'dd', 'pre', 'blockquote', 'figcaption', 'br', 'ul', 'ol', 'table']);
const BOILERPLATE = /^(Listen to this article|Narrated by an AI voice|Your browser does not support)/;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', rarr: '→', larr: '←', middot: '·', times: '×', check: '✓', bull: '•' };

const JOIN = '\u0001'; // marks where an inline tag ended, so <code>failed</code>Verification isn't read as one word

const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (all, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITIES[e] ?? all);

// One pass over the tags: collect text under the nearest heading, and remember the anchor that links to it.
export function sections(html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '');
  const found = [];
  let current = { heading: '', id: '', text: '' };
  let heading = null, skip = null, depth = 0, lastId = '', main = /<main[\s>]/i.test(body), inMain = !main;
  const tags = /<(\/?)([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+|<)/gi;
  for (const [, close, name, attrs, text] of body.matchAll(tags)) {
    const tag = name?.toLowerCase();
    if (skip) {
      if (tag === skip) depth += close ? -1 : 1;
      if (!depth) skip = null;
      continue;
    }
    if (tag === 'main') { inMain = !close; continue; }
    if (!inMain) continue;
    if (tag && !close && (SKIP.has(tag) || /\b(hidden|aria-hidden="?true)/.test(attrs))) {
      if (!/\/$/.test(attrs) && !['input', 'img', 'br', 'hr'].includes(tag)) { skip = tag; depth = 1; }
      continue;
    }
    if (tag) {
      const id = !close && attrs.match(/\bid=["']?([^"'\s>]+)/)?.[1];
      if (/^h[1-4]$/.test(tag)) {
        if (!close) {
          found.push(current);
          heading = '';
          current = { heading: '', id: id || lastId, text: '' };
        } else {
          current.heading = decode(heading ?? '').replace(/\s+/g, ' ').replace(/\s*[#¶]\s*$/, '').trim();
          heading = null;
          lastId = '';
        }
      } else {
        if (id) lastId = id;
        if (BLOCK.has(tag) && heading === null) current.text += '\n';
        else if (close && heading === null) current.text += JOIN;
      }
      continue;
    }
    if (heading !== null) heading += text; else current.text += text;
  }
  found.push(current);
  return found.map(s => ({ ...s, text: decode(s.text).replace(/(\w)\u0001+(?=\w)/g, '$1 ').replaceAll(JOIN, '').split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l && !BOILERPLATE.test(l)).join('\n') }));
}

const words = s => s.split(/\s+/).filter(Boolean).length;

// Long sections are cut between lines, or between sentences when one line is too long.
export function split(text) {
  const lines = text.split('\n').flatMap(l => words(l) > MAX_WORDS ? l.match(/[^.!?]+(?:[.!?]+\s*|$)/g) : [l]);
  const out = [''];
  for (const line of lines) {
    const last = out.length - 1;
    if (out[last] && words(out[last]) + words(line) > MAX_WORDS) out.push(line.trim());
    else out[last] += (out[last] && '\n') + line.trim();
  }
  return out;
}

async function crawl({ url, only }) {
  const found = new Map(), queue = [url];
  while (queue.length && found.size < MAX_PAGES) {
    const page = queue.shift();
    if (found.has(page)) continue;
    const res = await fetch(page);
    if (!res.ok || !/html/.test(res.headers.get('content-type') || '')) { found.set(page, null); continue; }
    const html = await res.text();
    found.set(page, html);
    for (const [, href] of html.matchAll(/<a\b[^>]*?\bhref=["']?([^"'\s>]+)/gi)) {
      let link;
      try { link = new URL(decode(href), res.url); } catch { continue; }
      link = (link.origin + link.pathname).replace(/\/index\.html$/, '/');
      if (link.startsWith(url) && /(\/|\.html|\/[^./]+)$/.test(link) && !found.has(link) && !queue.includes(link) && (!only || only.test(link))) queue.push(link);
    }
  }
  return [...found].filter(([page, html]) => html && (!only || only.test(page)));
}

export async function readSource(source) {
  const pages = source.file ? [[source.url, await readFile(source.file, 'utf8')]] : await crawl(source);
  const passages = [], seen = new Set();
  for (const [page, html] of pages) {
    const title = decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] || '').replace(/\s+[|–—·]\s.*$/, '').trim();
    for (const s of sections(html)) {
      for (const text of split(s.text)) {
        if (words(text) < MIN_WORDS || seen.has(text)) continue;
        seen.add(text);
        passages.push({ source: source.name, title, heading: s.heading, url: page + (s.id ? '#' + s.id : ''), text });
      }
    }
  }
  return { pages: pages.length, passages };
}
