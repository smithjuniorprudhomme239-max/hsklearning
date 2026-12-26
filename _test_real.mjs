import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';

const entry = `
import { getSentencesForWord } from './src/data/wordSentenceBank';
import vocab from './src/data/hsk4Vocab.json';
export { getSentencesForWord, vocab };
`;

fs.writeFileSync('_entry_check.ts', entry);

await esbuild.build({
  entryPoints: ['_entry_check.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: '_bundle_check.mjs',
  loader: { '.json': 'json' },
});

const mod = await import('file://' + path.resolve('_bundle_check.mjs').replace(/\\/g, '/'));
const { getSentencesForWord, vocab } = mod;

const words = process.argv.slice(2);
for (const zh of words) {
  const w = vocab.find((x) => x.simplified === zh);
  if (!w) { console.log('NOT FOUND', zh); continue; }
  const sents = getSentencesForWord(w);
  console.log('\n=== ' + zh + ' (' + sents.length + ') ' + (w.meanings[0] || ''));
  for (const s of sents.slice(0, 6)) {
    console.log('   ' + s.zh + (s.curated ? '  [curated]' : ''));
  }
}
