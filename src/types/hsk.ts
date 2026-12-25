export type HskLevel = 'hsk4' | 'hsk5';

export type Hsk4Mode =
  | 'home'
  | 'sentences'
  | 'phrases'
  | 'vocab-sets'
  | 'stories'
  | 'writing'
  | 'tones'
  | 'speaking'
  | 'oral-qa'
  | 'char-pad'
  | 'test-writing';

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
