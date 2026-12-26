import fs from 'fs';

let s = fs.readFileSync('_logic.ts', 'utf8');

const typeDecl = `type WordRole =
  | 'interjection'
  | 'classifier'
  | 'numeral'
  | 'preposition'
  | 'conjunction'
  | 'adverb'
  | 'pronoun'
  | 'adjective'
  | 'verb'
  | 'noun'
  | 'general';

`;

if (!s.startsWith('type WordRole')) {
  s = typeDecl + s;
}

// Deduplicate classifier set entries
s = s.replace("  '份', '批', '串', '束', '顿', '堂', '剂', '副', '面',\n", "  '批', '串', '束', '堂', '剂', '副', '面',\n");

fs.writeFileSync('_logic.ts', s);
console.log('done, starts with WordRole:', s.startsWith('type WordRole'));
