/**
 * Curated sentences for function words and other irregular HSK 4 entries that
 * cannot be handled well by the generic sentence frames (adverbs, conjunctions,
 * prepositions, measure words, particles, etc.). These sentences are written to
 * match the word's real grammatical pattern and are shown with `curated: true`.
 */
const FUNCTION_WORD_SENTENCES: Record<string, Array<[string, string, string]>> = __CURATED_FUNCTION_WORDS__;

const functionWordCache = new Map<string, OfflineWordSentence[]>();

function getCuratedFunctionSentences(zh: string): OfflineWordSentence[] {
  const hit = functionWordCache.get(zh);
  if (hit) return hit;
  const raw = FUNCTION_WORD_SENTENCES[zh];
  const list: OfflineWordSentence[] = (raw ?? []).map(([zhText, pinyin, en]) => ({
    zh: zhText,
    pinyin,
    en,
    curated: true,
  }));
  functionWordCache.set(zh, list);
  return list;
}
