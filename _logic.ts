type WordRole =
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

/**
 * Some HSK 4 vocabulary entries are listed with an unusual POS tag (e.g. 头痛
 * is tagged "adjective" even though it is a noun; 打招呼 has no POS at all).
 * These lookups correct the most common misclassifications so the generated
 * sentences remain grammatically sound.
 */
const ROLE_OVERRIDES: Record<string, WordRole> = {
  啊: "interjection",
  打招呼: "verb",
  零下: "general",
  能否: "general",
  十字路口: "noun",
  此次: "adverb",
  开玩笑: "verb",
  头痛: "noun",
  头疼: "noun",
  准时: "adverb",
  按时: "adverb",
  从来: "adverb",
  终于: "adverb",
  已经: "adverb",
  一直: "adverb",
  马上: "adverb",
  立刻: "adverb",
  忽然: "adverb",
  突然: "adverb",
  渐渐: "adverb",
  逐渐: "adverb",
  顺便: "adverb",
  赶快: "adverb",
  只好: "adverb",
  只有: "adverb",
  至少: "adverb",
  大概: "adverb",
  的确: "adverb",
  几乎: "adverb",
  恐怕: "adverb",
  千万不要: "adverb",
  千万: "adverb",
  仍然: "adverb",
  始终: "adverb",
  曾经: "adverb",
  不时: "adverb",
  不断: "adverb",
  不住: "adverb",
  陆续: "adverb",
  纷纷: "adverb",
  故意: "adverb",
  专门: "adverb",
  特意: "adverb",
  随便: "adverb",
  算了: "adverb",
  正好: "adverb",
  差不多: "adverb",
  一再: "adverb",
  一一: "adverb",
  一同: "adverb",
  互相: "adverb",
  分别: "adverb",
  亲自: "adverb",
  独自: "adverb",
  共同: "adverb",
  至今: "adverb",
  究竟: "adverb",
  到底: "adverb",
  差点儿: "adverb",
  好在: "adverb",
  何必: "adverb",
  未必: "adverb",
  简直: "adverb",
  硬: "adverb",
};

/** Classifiers / measure-word entries in the HSK list. */
const CLASSIFIER_WORDS = new Set([
  '倍', '部', '场', '道', '等', '队', '顿', '份', '幅', '公里', '管', '棵', '克',
  '两', '列', '秒', '排', '篇', '片', '期', '千克', '摄氏度', '身', '首', '台',
  '趟', '通', '项', '夜', '组', '座', '层', '支', '只', '间', '套', '张', '双',
  '批', '串', '束', '堂', '剂', '副', '面',
]);

/**
 * Dual-tagged entries that are really function words in everyday HSK4 usage
 * (副词/连词/介词), even though the source POS list also includes a verb/noun.
 * For these, preferring the function-word role gives much more natural frames.
 */
const FUNCTION_WORD_ONLY_DUAL = new Set([
  '并', '不过', '不光', '不仅', '并且', '即使', '既然', '哪怕', '无论', '不管',
  '此外', '然而', '因此', '于是', '否则', '甚至', '另外', '反而', '同时', '再说',
  '结果', '由于', '随着', '通过', '按照', '关于', '对于', '当', '等到', '连', '由',
  '与', '作为', '趁', '按', '将', '就', '就是', '算是', '光', '够', '倒', '空',
  '死', '准', '自然', '正好', '专门', '实在', '完全', '永远', '原来', '真正',
  '及时', '基本', '根本', '实际上', '恐怕', '肯定', '究竟', '到底', '万一',
  '说不定', '未必', '何必', '好在', '看来', '毕竟', '难道', '竟然', '居然',
  '难免', '幸亏', '偏偏', '简直', '几乎', , '接连', '赶紧', '赶快',
]);

function detectRole(word: HskVocabWord): WordRole {
  const zh = word.simplified;
  const override = ROLE_OVERRIDES[zh];
  if (override) return override;

  const pos = word.pos ?? [];
  const meaningText = (word.meanings ?? []).join('; ').toLowerCase();

  // Measure words are usually tagged "classifier" or described as "measure word".
  if (pos.includes('classifier') || CLASSIFIER_WORDS.has(zh) || /measure word/.test(meaningText)) {
    return 'classifier';
  }

  // Interjections are unambiguous.
  if (pos.includes('interjection')) return 'interjection';

  // 的/地/得-like particles are not really any of the major classes.
  if (pos.includes('particle') || pos.includes('suffix')) return 'general';

  // Prepositions (including 将/由/由于/对于 ...).
  if (pos.includes('preposition') && !pos.includes('verb')) return 'preposition';

  // Conjunctions, but only when they are not primarily verbs/nouns (e.g. 并 is both).
  if (pos.includes('conjunction') && !pos.includes('verb') && !pos.includes('noun')) {
    return 'conjunction';
  }

  // Adverbs (但 并 等 dual-tagged words are handled by override or by POS fallback).
  if (pos.includes('adverb') && !pos.includes('verb') && !pos.includes('noun') && !pos.includes('adjective')) {
    return 'adverb';
  }

  // Some dual-tagged adverb/verb, conjunction/noun etc. entries are primarily
  // function words whose verb/noun reading is marginal (e.g. 并, 就, 干). For
  // those we prefer the function-word role only when the curated sentences will
  // supply the natural usage; otherwise we follow the dominant POS below.
  if (FUNCTION_WORD_ONLY_DUAL.has(zh)) {
    if (pos.includes('conjunction')) return 'conjunction';
    if (pos.includes('preposition')) return 'preposition';
    if (pos.includes('adverb')) return 'adverb';
  }

  if (pos.includes('pronoun')) return 'pronoun';
  if (pos.includes('numeral')) return 'numeral';

  // Verb-first fallback for words whose first meaning is "to ...".
  if (pos.includes('verb')) return 'verb';
  if (pos.includes('adjective')) return 'adjective';
  if (pos.includes('noun')) return 'noun';

  // Last-resort POS inference from the English gloss.
  if (/^to\s/.test(meaningText)) return 'verb';
  return 'general';
}

function cleanMeaning(word: HskVocabWord): string {
  const first = word.meanings?.[0] ?? word.simplified;
  return first.split(',')[0].trim().replace(/^to\s+/i, '');
}

function framesForRole(role: WordRole): SentenceFrame[] {
  switch (role) {
    case 'interjection':
      return INTERJECTION_FRAMES;
    case 'classifier':
      return CLASSIFIER_FRAMES;
    case 'preposition':
      return PREPOSITION_FRAMES;
    case 'conjunction':
      return CONJUNCTION_FRAMES;
    case 'adverb':
      return ADVERB_FRAMES;
    case 'adjective':
      return ADJ_FRAMES;
    case 'verb':
      return VERB_FRAMES;
    case 'noun':
      return NOUN_FRAMES;
    default:
      return GENERAL_FRAMES;
  }
}

const cache = new Map<number, OfflineWordSentence[]>();

export function getSentencesForWord(word: HskVocabWord): OfflineWordSentence[] {
  const hit = cache.get(word.id);
  if (hit) return hit;

  const result: OfflineWordSentence[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: OfflineWordSentence) => {
    const key = item.zh.replace(/\s+/g, '');
    if (!key || seen.has(key)) return;
    seen.add(key);
    result.push(item);
  };

  // 1. Pin any curated HSK 4 sentences first (these take priority and use the
  //    full, human-written pinyin / translation).
  for (const s of HSK4_SENTENCES) {
    if (s.word === word.simplified) {
      pushUnique({
        zh: s.sentence,
        pinyin: s.sentencePinyin,
        en: s.sentenceEnglish,
        curated: true,
      });
    }
  }

  // 2. Also include any HSK 4 sentence that happens to contain this word so the
  //    word can be seen in a genuinely natural context.
  for (const s of HSK4_SENTENCES) {
    if (s.word !== word.simplified && s.sentence.includes(word.simplified)) {
      pushUnique({
        zh: s.sentence,
        pinyin: s.sentencePinyin,
        en: s.sentenceEnglish,
        curated: true,
      });
    }
  }

  // 2b. Curated sentences for function words / irregular entries. Those read
  //     far more naturally than any frame, so they are laid on top of whatever
  //     the generic frames produce.
  for (const item of getCuratedFunctionSentences(word.simplified)) {
    pushUnique(item);
  }

  // 3. Add unique sentences from role-matched frames. For each role we add the
  //    primary frames first; if the word has a second, compatible role (e.g.
  //    a word tagged noun+verb) we add a few frames from that role as well so
  //    the list stays varied and the word gets both usages.
  //
  //    For function words that already have curated sentences we don't generate
  //    frame-based sentences at all: the generic frames pattern-match badly for
  //    function words, and the curated set is already the natural usage.

  const curatedWordCount = getCuratedFunctionSentences(word.simplified).length;
  if (curatedWordCount >= 2) {
    // Fill the rest of the list with a couple of general "word learning" lines.
    for (let i = 0; i < 2; i++) {
      const frame = GENERAL_FRAMES[(i + word.id) % GENERAL_FRAMES.length];
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en((word.meanings?.[0] ?? word.simplified).split(',')[0].trim()),
      });
    }
    cache.set(word.id, result);
    return result;
  }

  const primaryRole = detectRole(word);
  const primaryFrames = framesForRole(primaryRole);
  const primaryMeaning = cleanMeaning(word);
  const rawMeaning = (word.meanings?.[0] ?? word.simplified).split(',')[0].trim();

  const roleFrameUsage = (frames: SentenceFrame[], isPrimary: boolean, offset: number) => {
    for (let i = 0; i < frames.length; i++) {
      const fIdx = (i + offset) % frames.length;
      const frame = frames[fIdx];
      const meaningToUse = isPrimary && primaryRole === 'verb' ? primaryMeaning : rawMeaning;
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en(meaningToUse),
      });
    }
  };

  roleFrameUsage(primaryFrames, true, word.id);

  // 4. If the word has multiple POS tags, add a handful of frames for the
  //    secondary role as additional variety.
  const pos = word.pos ?? [];
  const secondaryRoles: WordRole[] = [];
  if (pos.includes('noun') && primaryRole !== 'noun') secondaryRoles.push('noun');
  if (pos.includes('verb') && primaryRole !== 'verb') secondaryRoles.push('verb');
  if (pos.includes('adjective') && primaryRole !== 'adjective') secondaryRoles.push('adjective');

  for (const role of secondaryRoles) {
    const frames = framesForRole(role);
    // Only take 3 extra sentences per secondary role to keep the list focused.
    for (let i = 0; i < Math.min(3, frames.length); i++) {
      const frame = frames[(i + word.id) % frames.length];
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en(rawMeaning),
      });
    }
  }

  // 5. Always finish with a couple of general "word-learning" frames so the
  //    list never looks empty and there is always a fallback for unusual words.
  for (let i = 0; i < Math.min(2, GENERAL_FRAMES.length); i++) {
    const frame = GENERAL_FRAMES[(i + word.id) % GENERAL_FRAMES.length];
    pushUnique({
      zh: frame.zh(word.simplified),
      pinyin: frame.py(word.pinyin),
      en: frame.en(rawMeaning),
    });
  }

  cache.set(word.id, result);
  return result;
}
