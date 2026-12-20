// Finds the passages that best match a question. It runs two searches and merges the rankings:
// - by meaning: the angle between the question's vector and each passage's vector
// - by words: BM25, which is better at exact names such as "HMAC" or "pacs.008"
const fs = require('fs');
const path = require('path');
const { embed, DIMS } = require('./embed');

const { sources, passages } = JSON.parse(fs.readFileSync(path.join(__dirname, 'passages.json'), 'utf8'));
const VECTORS = new Int8Array(fs.readFileSync(path.join(__dirname, 'passages.bin')));

const STOP = new Set('a about an and any are as at be been by can could did do does for from had has have her hers how i in is it its me my of on or she should sulagna tell that the their them there these they this those to was were what when where which who why will with would you your'.split(' '));
const terms = text => (text.toLowerCase().match(/[\p{L}\p{N}]+(?:[._-][\p{L}\p{N}]+)*/gu) || [])
  .flatMap(word => /[._-]/.test(word) ? [word, ...word.split(/[._-]/)] : [word])
  .filter(word => !STOP.has(word))
  .map(word => word.length > 3 ? word.replace(/(ies|es|s|ing|ed)$/, '') : word);

// Word index, built once when the function starts
const K1 = 1.2, B = 0.75;
const index = new Map();
const lengths = passages.map((p, i) => {
  const list = terms(`${sources[p.s].name} ${p.title} ${p.heading} ${p.heading} ${p.text}`);
  for (const term of list) {
    if (!index.has(term)) index.set(term, new Map());
    index.get(term).set(i, (index.get(term).get(i) || 0) + 1);
  }
  return list.length;
});
const average = lengths.reduce((a, b) => a + b, 0) / lengths.length;

function byWords(question) {
  const scores = new Map();
  for (const term of new Set(terms(question))) {
    const found = index.get(term);
    if (!found) continue;
    const rarity = Math.log(1 + (passages.length - found.size + 0.5) / (found.size + 0.5));
    for (const [i, count] of found) {
      const score = rarity * count * (K1 + 1) / (count + K1 * (1 - B + B * lengths[i] / average));
      scores.set(i, (scores.get(i) || 0) + score);
    }
  }
  return scores;
}

function byMeaning(question) {
  const vector = embed(question);
  return new Map(passages.map((_, i) => {
    let dot = 0;
    for (let d = 0; d < DIMS; d++) dot += vector[d] * VECTORS[i * DIMS + d];
    return [i, dot / 127];
  }));
}

const top = (scores, n = 40) => [...scores].sort((a, b) => b[1] - a[1]).slice(0, n);

// Reciprocal rank fusion: a passage scores well if either search ranks it highly, best if both do.
function search(question, { limit = 5, perPage = 2, mode = 'both' } = {}) {
  const fused = new Map();
  const add = list => list.forEach(([i], rank) => fused.set(i, (fused.get(i) || 0) + 1 / (20 + rank)));
  if (mode !== 'words') add(top(byMeaning(question)));
  if (mode !== 'meaning') add(top(byWords(question)));
  // "What does she think about..." asks for Sulagna's own words, so put those ahead of sample docs.
  if (/\b(she|her|sulagna)\b/i.test(question)) {
    for (const [i, score] of fused) if (/Sulagna/.test(sources[passages[i].s].kind)) fused.set(i, score * 1.3);
  }
  const results = [], pages = {};
  for (const [i, score] of top(fused, 80)) {
    const p = passages[i], page = p.url.split('#')[0];
    if ((pages[page] = (pages[page] || 0) + 1) > perPage) continue;
    results.push({ ...p, score, source: sources[p.s].name, kind: sources[p.s].kind });
    if (results.length === limit) break;
  }
  return results;
}

// How much of a statement's wording also appears in a text, from 0 to 1.
function coverage(statement, text) {
  const own = new Set(terms(statement)), other = new Set(terms(text));
  return own.size ? [...own].filter(term => other.has(term)).length / own.size : 0;
}

module.exports = { search, coverage, count: passages.length };
