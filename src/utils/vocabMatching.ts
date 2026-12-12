import { HskSentenceItem, HskVocabWord } from '../types/hsk';

export interface VocabSet {
  setNumber: number;
  words: HskVocabWord[];
  startIndex: number;
  endIndex: number;
}

export interface SentenceSet {
  setNumber: number;
  sentences: HskSentenceItem[];
  startIndex: number;
  endIndex: number;
}

export function chunkVocabIntoSets(words: HskVocabWord[], setSize = 20): VocabSet[] {
  const sets: VocabSet[] = [];
  for (let i = 0; i < words.length; i += setSize) {
    const slice = words.slice(i, i + setSize);
    sets.push({
      setNumber: sets.length + 1,
      words: slice,
      startIndex: i + 1,
      endIndex: i + slice.length,
    });
  }
  return sets;
}

export function chunkSentencesIntoSets(
  sentences: HskSentenceItem[],
  setSize = 10
): SentenceSet[] {
  const sets: SentenceSet[] = [];
  for (let i = 0; i < sentences.length; i += setSize) {
    const slice = sentences.slice(i, i + setSize);
    sets.push({
      setNumber: sets.length + 1,
      sentences: slice,
      startIndex: i + 1,
      endIndex: i + slice.length,
    });
  }
  return sets;
}

function cleanEnglishPhrase(text: string): string {
  return text
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ') // remove parenthetical notes like "(term of address...)"
    .replace(/[^a-z0-9\s'-]/g, ' ')
    .replace(/^(to|a|an|the)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isEnglishMeaningMatch(userInput: string, meanings: string[]): boolean {
  const userClean = cleanEnglishPhrase(userInput);
  if (!userClean || userClean.length < 2) return false;

  for (const rawMeaning of meanings) {
    // Split compound meanings like "to arrange, plan" or "safe; secure"
    const parts = rawMeaning.split(/[;,/]/);
    for (const part of parts) {
      const targetClean = cleanEnglishPhrase(part);
      if (!targetClean) continue;

      if (userClean === targetClean) return true;

      // Accept exact match against individual meaningful words in short definitions
      // e.g. user types "sorry" for "to be sorry" or "love" for "to love one's country"
      const targetTokens = targetClean.split(' ').filter((t) => t.length >= 3);
      if (targetTokens.includes(userClean) && userClean.length >= 3) {
        return true;
      }

      // Accept if user typed a longer phrase containing the core meaning
      if (targetClean.length >= 4 && userClean.includes(targetClean)) {
        return true;
      }
    }
  }

  return false;
}
