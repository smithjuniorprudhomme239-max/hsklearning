import fs from 'fs';

// Helper to build a frame array from [zh, py, en] triples with {w},{p},{m} placeholders.
function frames(list) {
  return list
    .map(([zh, py, en]) => {
      return '  { zh: (w) => `' + zh.replace(/`/g, '\\`').replace(/\{w\}/g, '${w}')
        + '`, py: (p) => `' + py.replace(/`/g, '\\`').replace(/\{p\}/g, '${p}')
        + '`, en: (m) => `' + en.replace(/`/g, '\\`').replace(/\{m\}/g, '${m}') + '` },';
    })
    .join('\n');
}

const data = {};
for (const f of ['_frames_all.json', '_frames_verb_adj.json', '_frames_adv_conj.json', '_frames_special.json']) {
  Object.assign(data, JSON.parse(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8')));
}

let src = '';
src += `import { HskVocabWord } from '../types/hsk';\n`;
src += `import { HSK4_SENTENCES } from './hsk4Sentences';\n\n`;
src += `export interface OfflineWordSentence {\n  zh: string;\n  pinyin: string;\n  en: string;\n  curated?: boolean;\n}\n\n`;
src += `interface SentenceFrame {\n  zh: (w: string) => string;\n  py: (p: string) => string;\n  en: (m: string) => string;\n}\n\n`;

for (const [name, list] of Object.entries(data)) {
  src += `const ${name}: SentenceFrame[] = [\n${frames(list)}\n];\n\n`;
}

// Curated function-word sentences: inline the JSON as a typed literal.
const curatedObj = JSON.parse(fs.readFileSync(new URL('./_curated_function_words.json', import.meta.url), 'utf8'));
const curatedLiteral = '{\n' + Object.entries(curatedObj).map(([k, v]) => {
  return '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v);
}).join(',\n') + '\n}';

const loader = fs.readFileSync(new URL('./_curated_loader.ts', import.meta.url), 'utf8')
  .replace('__CURATED_FUNCTION_WORDS__', curatedLiteral);

src += loader + '\n\n';
src += fs.readFileSync(new URL('./_logic.ts', import.meta.url), 'utf8');
fs.writeFileSync(new URL('./src/data/wordSentenceBank.ts', import.meta.url), src);
console.log('written', src.length, 'curated words', Object.keys(curatedObj).length);
