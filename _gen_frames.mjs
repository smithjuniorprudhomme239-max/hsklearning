import fs from 'fs';

// Helper to build a frame array from [zh, py, en] triples with {w},{p},{m} placeholders.
function frames(list) {
  return list
    .map(([zh, py, en]) => {
      const zt = JSON.stringify(zh).replace(/\{w\}/g, '${w}');
      const pt = JSON.stringify(py).replace(/\{p\}/g, '${p}');
      const et = JSON.stringify(en).replace(/\{m\}/g, '${m}');
      return `  { zh: (w) => \`${zh.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\{w\}/g, '${w}')}\`, py: (p) => \`${py.replace(/`/g, '\\`').replace(/\{p\}/g, '${p}')}\`, en: (m) => \`${en.replace(/`/g, '\\`').replace(/\{m\}/g, '${m}')}\` },`;
    })
    .join('\n');
}

const data = JSON.parse(fs.readFileSync(new URL('./_frames_all.json', import.meta.url), 'utf8'));

let src = '';
src += `import { HskVocabWord } from '../types/hsk';\n`;
src += `import { HSK4_SENTENCES } from './hsk4Sentences';\n\n`;
src += `export interface OfflineWordSentence {\n  zh: string;\n  pinyin: string;\n  en: string;\n  curated?: boolean;\n}\n\n`;
src += `interface SentenceFrame {\n  zh: (w: string) => string;\n  py: (p: string) => string;\n  en: (m: string) => string;\n}\n\n`;

for (const [name, list] of Object.entries(data)) {
  src += `const ${name}: SentenceFrame[] = [\n${frames(list)}\n];\n\n`;
}

src += fs.readFileSync(new URL('./_logic.ts', import.meta.url), 'utf8');
fs.writeFileSync(new URL('./src/data/wordSentenceBank.ts', import.meta.url), src);
console.log('written', src.length);
