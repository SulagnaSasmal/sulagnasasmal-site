// Turns text into a vector, so passages and questions can be compared by meaning.
// The model is potion-base-8M by MinishLab (MIT licence). Each word piece has a ready-made vector and a
// text is the average of its pieces, so this needs no AI service, no package and under a millisecond.
// Regenerate the two model files with scripts/fetch-model.mjs.
const fs = require('fs');
const path = require('path');

const VOCAB = new Map(fs.readFileSync(path.join(__dirname, 'vocab.txt'), 'utf8').split(/\r?\n/).map((word, id) => [word, id]));
const WEIGHTS = new Int8Array(fs.readFileSync(path.join(__dirname, 'embeddings.bin')));
const DIMS = WEIGHTS.length / VOCAB.size;

function wordPieces(text) {
  const words = text.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) || [];
  const ids = [];
  for (const word of words) {
    const pieces = [];
    for (let start = 0; start < word.length;) {
      let end = word.length, id;
      for (; end > start; end--) {
        id = VOCAB.get((start ? '##' : '') + word.slice(start, end));
        if (id !== undefined) break;
      }
      if (id === undefined) { pieces.length = 0; break; }
      pieces.push(id);
      start = end;
    }
    ids.push(...pieces);
  }
  return ids;
}

function embed(text) {
  const vector = new Float32Array(DIMS);
  for (const id of wordPieces(text)) {
    for (let d = 0; d < DIMS; d++) vector[d] += WEIGHTS[id * DIMS + d];
  }
  const length = Math.hypot(...vector) || 1;
  return vector.map(v => v / length);
}

module.exports = { embed, DIMS };
