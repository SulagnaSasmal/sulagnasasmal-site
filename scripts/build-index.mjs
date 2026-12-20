// Rebuilds the search index from the public pages. Run it after publishing a post or changing a project:
//   node scripts/build-index.mjs
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { SOURCES } from './sources.mjs';
import { readSource } from './read-pages.mjs';

const { embed } = createRequire(import.meta.url)('../api/_rag/embed.js');
const passages = [], vectors = [];

for (const [s, source] of SOURCES.entries()) {
  const { pages, passages: found } = await readSource(source);
  if (!found.length) throw new Error(`No text found for ${source.name}. The old index is unchanged.`);
  for (const { title, heading, url, text } of found) {
    passages.push({ s, title, heading, url, text });
    vectors.push(...embed(`${source.name}. ${title}. ${heading}. ${text}`).map(v => Math.round(v * 127)));
  }
  console.log(`${source.name}: ${pages} pages, ${found.length} passages`);
}

const data = { built: new Date().toISOString().slice(0, 10), sources: SOURCES.map(({ name, kind }) => ({ name, kind })), passages };
await writeFile('api/_rag/passages.json', JSON.stringify(data).replaceAll('{"s":', '\n{"s":'));
await writeFile('api/_rag/passages.bin', Int8Array.from(vectors));
console.log(`Total: ${passages.length} passages`);
