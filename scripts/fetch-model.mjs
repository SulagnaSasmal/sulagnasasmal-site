// Downloads the search model once and shrinks it from 30 MB to 7.6 MB. Run: node scripts/fetch-model.mjs
import { writeFile } from 'node:fs/promises';

const MODEL = 'https://huggingface.co/minishlab/potion-base-8M/resolve/main/';
const get = async file => {
  const res = await fetch(MODEL + file);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return res;
};

const { vocab } = (await (await get('tokenizer.json')).json()).model;
const words = Object.entries(vocab).sort((a, b) => a[1] - b[1]).map(([word]) => word);
await writeFile('api/_rag/vocab.txt', words.join('\n'));

const file = await (await get('model.safetensors')).arrayBuffer();
const header = Number(new DataView(file).getBigUint64(0, true));
const weights = new Float32Array(file.slice(8 + header));
// One scale for the whole table keeps the model's own word weighting.
let max = 0;
for (const w of weights) max = Math.max(max, Math.abs(w));
await writeFile('api/_rag/embeddings.bin', Int8Array.from(weights, w => Math.round(w / max * 127)));
console.log(`${words.length} word pieces, ${weights.length / words.length} numbers each, largest weight ${max.toFixed(2)}`);
