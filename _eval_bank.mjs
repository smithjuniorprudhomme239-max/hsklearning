import fs from 'fs';

// Load the TS module by stripping types crudely is hard; instead, emulate the
// generator logic by reading the built frames via a tiny transpile using esbuild
// (vite dep). Simpler: use tsx-free approach -> read generated file and eval after
// removing TS annotations is fragile. Instead we import the JSON frames and rerun
// the same detectRole logic in plain JS.

const framesAll = {};
for (const f of ['_frames_all.json', '_frames_verb_adj.json', '_frames_adv_conj.json', '_frames_special.json']) {
  Object.assign(framesAll, JSON.parse(fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8')));
}
const vocab = JSON.parse(fs.readFileSync(new URL('./src/data/hsk4Vocab.json', import.meta.url), 'utf8'));

// Minimal replicas
const ROLE_OVERRIDES_TXT = fs.readFileSync(new URL('./_logic.ts', import.meta.url), 'utf8');
// Extract ROLE_OVERRIDES object body + CLASSIFIER_WORDS
function extractBlock(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  const e = src.indexOf(endMarker, s);
  return src.slice(s, e + endMarker.length);
}
const roleBlock = extractBlock(ROLE_OVERRIDES_TXT, 'const ROLE_OVERRIDES', '};');
const ROLE_OVERRIDES = eval('(' + roleBlock.replace(/^[^=]*=/, '').replace(/;$/, '').replace(/Record<string, WordRole>/, '') + ')');
const classBlock = extractBlock(ROLE_OVERRIDES_TXT, 'const CLASSIFIER_WORDS', ']);');
const CLASSIFIER_WORDS = eval(classBlock.replace(/^[^=]*=/, '').replace(/\);$/, ')'));

function detectRole(word) {
  const zh = word.simplified;
  if (ROLE_OVERRIDES[zh]) return ROLE_OVERRIDES[zh];
  const pos = word.pos ?? [];
  const mt = (word.meanings ?? []).join('; ').toLowerCase();
  if (pos.includes('classifier') || CLASSIFIER_WORDS.has(zh) || /measure word/.test(mt)) return 'classifier';
  if (pos.includes('interjection')) return 'interjection';
  if (pos.includes('particle') || pos.includes('suffix')) return 'general';
  if (pos.includes('preposition') && !pos.includes('verb')) return 'preposition';
  if (pos.includes('conjunction') && !pos.includes('verb') && !pos.includes('noun')) return 'conjunction';
  if (pos.includes('adverb') && !pos.includes('verb') && !pos.includes('noun') && !pos.includes('adjective')) return 'adverb';
  if (pos.includes('pronoun')) return 'pronoun';
  if (pos.includes('numeral')) return 'numeral';
  if (pos.includes('verb')) return 'verb';
  if (pos.includes('adjective')) return 'adjective';
  if (pos.includes('noun')) return 'noun';
  if (/^to\s/.test(mt)) return 'verb';
  return 'general';
}

const MAP = {
  interjection: 'INTERJECTION_FRAMES',
  classifier: 'CLASSIFIER_FRAMES',
  preposition: 'PREPOSITION_FRAMES',
  conjunction: 'CONJUNCTION_FRAMES',
  adverb: 'ADVERB_FRAMES',
  adjective: 'ADJ_FRAMES',
  verb: 'VERB_FRAMES',
  noun: 'NOUN_FRAMES',
  general: 'GENERAL_FRAMES',
};

const fill = (tpl, w, p, m) => tpl.replace(/\{w\}/g, w).replace(/\{p\}/g, p).replace(/\{m\}/g, m);

const testWords = ['啊', '不得不', '按', '倍', '通过', '随着', '头痛', '准时', '打招呼', '零下', '不过', '不仅', '爱心', '安排', '美好', '但', '并', '对于', '由于', '场', '秒', '公里'];
for (const zh of testWords) {
  const w = vocab.find((x) => x.simplified === zh);
  if (!w) { console.log('NOT FOUND', zh); continue; }
  const role = detectRole(w);
  const frames = framesAll[MAP[role]] || framesAll.GENERAL_FRAMES;
  const m = (w.meanings[0] || '').split(',')[0].trim();
  console.log('\n=== ' + zh + ' [' + role + '] ' + m + ' | y=' + w.pinyin);
  for (let i = 0; i < 3; i++) {
    const f = frames[(i + w.id) % frames.length];
    console.log('   ' + fill(f[0], w.simplified, w.pinyin, m));
  }
}
