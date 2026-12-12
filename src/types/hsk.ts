export type HskLevel = 'hsk4' | 'hsk5';

export interface HskVocabWord {
  id: number;
  simplified: string;
  traditional: string;
  pinyin: string;
  meanings: string[];
  pos: string[];
  frequency: number;
}

export interface HskSentenceItem {
  id: number;
  word: string;
  wordPinyin: string;
  wordMeaning: string;
  sentence: string;
  sentencePinyin: string;
  sentenceEnglish: string;
}
