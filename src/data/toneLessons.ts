export interface ToneInfo {
  toneNumber: 1 | 2 | 3 | 4 | 0;
  nameEn: string;
  nameZh: string;
  mark: string;
  pitchLabel: string;
  // SVG polyline points on a 100x60 viewBox (y: 10 = pitch 5 high, y: 50 = pitch 1 low)
  svgPoints: string;
  description: string;
  tip: string;
  examples: Array<{
    zh: string;
    pinyin: string;
    meaning: string;
  }>;
}

export interface SandhiRule {
  id: string;
  title: string;
  ruleSummary: string;
  explanation: string;
  examples: Array<{
    zh: string;
    writtenPinyin: string;
    spokenPinyin: string;
    meaning: string;
  }>;
}

export interface SoundContrastGroup {
  id: string;
  title: string;
  focus: string;
  tip: string;
  pairs: Array<{
    left: { zh: string; pinyin: string; meaning: string };
    right: { zh: string; pinyin: string; meaning: string };
  }>;
}

export interface ToneQuizItem {
  id: number;
  zh: string;
  pinyin: string;
  meaning: string;
  correctTone: 1 | 2 | 3 | 4;
  groupHint: string;
}

export const MANDARIN_TONES: ToneInfo[] = [
  {
    toneNumber: 1,
    nameEn: '1st Tone (High & Flat)',
    nameZh: '阴平 · 第一声',
    mark: 'ā',
    pitchLabel: '55 · High steady',
    svgPoints: '10,12 90,12',
    description: 'Start high and keep your voice completely steady and level without dropping.',
    tip: 'Imagine singing a steady high musical note or saying “ahhh” at the doctor.',
    examples: [
      { zh: '妈', pinyin: 'mā', meaning: 'mom' },
      { zh: '出差', pinyin: 'chūchāi', meaning: 'business trip (HSK 4)' },
      { zh: '安排', pinyin: 'ānpái', meaning: 'to arrange (1st + 2nd)' },
      { zh: '声音', pinyin: 'shēngyīn', meaning: 'sound, voice' },
    ],
  },
  {
    toneNumber: 2,
    nameEn: '2nd Tone (Rising)',
    nameZh: '阳平 · 第二声',
    mark: 'á',
    pitchLabel: '35 · Mid to high',
    svgPoints: '10,34 50,26 90,12',
    description: 'Start in the middle of your vocal range and rise smoothly upward to high.',
    tip: 'Like asking a surprised “What?” or “Huh?” in English.',
    examples: [
      { zh: '麻', pinyin: 'má', meaning: 'hemp / numb' },
      { zh: '原来', pinyin: 'yuánlái', meaning: 'originally (HSK 4)' },
      { zh: '诚实', pinyin: 'chéngshí', meaning: 'honest (HSK 4)' },
      { zh: '难忘', pinyin: 'nánwàng', meaning: 'unforgettable (HSK 4)' },
    ],
  },
  {
    toneNumber: 3,
    nameEn: '3rd Tone (Low / Dipping)',
    nameZh: '上声 · 第三声',
    mark: 'ǎ',
    pitchLabel: '214 · Low dip',
    svgPoints: '10,38 42,52 90,20',
    description: 'Drops low into the bottom of your voice and rises slightly at the end when alone.',
    tip: 'In real speech before another syllable, it stays short & low (21) — relax your throat!',
    examples: [
      { zh: '马', pinyin: 'mǎ', meaning: 'horse' },
      { zh: '表扬', pinyin: 'biǎoyáng', meaning: 'to praise (HSK 4)' },
      { zh: '理解', pinyin: 'lǐjiě', meaning: 'to understand (HSK 4)' },
      { zh: '标准', pinyin: 'biāozhǔn', meaning: 'standard (HSK 4)' },
    ],
  },
  {
    toneNumber: 4,
    nameEn: '4th Tone (Sharp Falling)',
    nameZh: '去声 · 第四声',
    mark: 'à',
    pitchLabel: '51 · High to low',
    svgPoints: '10,12 90,52',
    description: 'Starts very high and drops sharply and crisply down to the bottom.',
    tip: 'Like giving a firm, decisive command: “Stop!” or “No!”',
    examples: [
      { zh: '骂', pinyin: 'mà', meaning: 'to scold' },
      { zh: '道歉', pinyin: 'dàoqiàn', meaning: 'to apologize (HSK 4)' },
      { zh: '放弃', pinyin: 'fàngqì', meaning: 'to give up (HSK 4)' },
      { zh: '改变', pinyin: 'gǎibiàn', meaning: 'to change (HSK 4)' },
    ],
  },
  {
    toneNumber: 0,
    nameEn: 'Neutral Tone (Light & Short)',
    nameZh: '轻声',
    mark: 'a',
    pitchLabel: 'Light, unstressed',
    svgPoints: '25,32 75,32',
    description: 'Pronounced lightly, softly, and briefly with no fixed pitch contour.',
    tip: 'Its pitch gently follows whatever tone came right before it—never stress it!',
    examples: [
      { zh: '吗', pinyin: 'ma', meaning: 'question particle' },
      { zh: '盒子', pinyin: 'hézi', meaning: 'box (HSK 4)' },
      { zh: '玻璃', pinyin: 'bōli', meaning: 'glass' },
      { zh: '麻烦', pinyin: 'máfan', meaning: 'troublesome (HSK 4)' },
    ],
  },
];

export const SANDHI_RULES: SandhiRule[] = [
  {
    id: 'third-tone',
    title: '3rd Tone + 3rd Tone → 2nd + 3rd',
    ruleSummary: 'ǎ + ǎ  ⇒  á + ǎ',
    explanation:
      'When two 3rd-tone syllables appear together, the first one automatically changes to a 2nd (rising) tone in natural speech.',
    examples: [
      { zh: '理解', writtenPinyin: 'lǐjiě', spokenPinyin: 'líjiě', meaning: 'to understand' },
      { zh: '勇敢', writtenPinyin: 'yǒnggǎn', spokenPinyin: 'yónggǎn', meaning: 'brave' },
      { zh: '语法', writtenPinyin: 'yǔfǎ', spokenPinyin: 'yúfǎ', meaning: 'grammar' },
      { zh: '理想', writtenPinyin: 'lǐxiǎng', spokenPinyin: 'líxiǎng', meaning: 'ideal' },
    ],
  },
  {
    id: 'bu-sandhi',
    title: '“不” (bù) Before a 4th Tone → bú',
    ruleSummary: 'bù + à  ⇒  bú + à',
    explanation:
      '“不” is normally 4th tone (bù), but when followed by another 4th tone it rises to 2nd tone (bú).',
    examples: [
      { zh: '不必', writtenPinyin: 'bù bì', spokenPinyin: 'búbì', meaning: 'need not' },
      { zh: '不便', writtenPinyin: 'bù biàn', spokenPinyin: 'búbiàn', meaning: 'inconvenient' },
      { zh: '不断', writtenPinyin: 'bù duàn', spokenPinyin: 'búduàn', meaning: 'continuously' },
      { zh: '不够', writtenPinyin: 'bù gòu', spokenPinyin: 'búgòu', meaning: 'not enough' },
    ],
  },
  {
    id: 'yi-sandhi',
    title: '“一” (yī) Tone Changes',
    ruleSummary: 'yī + à ⇒ yí + à  |  yī + (ā/á/ǎ) ⇒ yì',
    explanation:
      'Alone or counting, “一” is 1st tone (yī). Before a 4th tone it becomes 2nd tone (yí). Before 1st, 2nd, or 3rd tones it becomes 4th tone (yì).',
    examples: [
      { zh: '一切', writtenPinyin: 'yī qiè', spokenPinyin: 'yíqiè', meaning: 'everything' },
      { zh: '一生', writtenPinyin: 'yī shēng', spokenPinyin: 'yìshēng', meaning: 'lifetime' },
      { zh: '一起', writtenPinyin: 'yī qǐ', spokenPinyin: 'yìqǐ', meaning: 'together' },
      { zh: '第一', writtenPinyin: 'dì yī', spokenPinyin: 'dì-yī', meaning: 'first (stays yī)' },
    ],
  },
];

export const SOUND_CONTRASTS: SoundContrastGroup[] = [
  {
    id: 'zh-z',
    title: 'Retroflex (zh / ch / sh) vs. Flat (z / c / s)',
    focus: 'Tongue tip curled back vs. flat behind teeth',
    tip: 'For zh/ch/sh, curl your tongue tip slightly up toward the roof of your mouth. For z/c/s, keep your tongue flat behind your teeth.',
    pairs: [
      {
        left: { zh: '支持', pinyin: 'zhīchí', meaning: 'to support' },
        right: { zh: '仔细', pinyin: 'zǐxì', meaning: 'careful' },
      },
      {
        left: { zh: '诚实', pinyin: 'chéngshí', meaning: 'honest' },
        right: { zh: '材料', pinyin: 'cáiliào', meaning: 'material' },
      },
      {
        left: { zh: '正式', pinyin: 'zhèngshì', meaning: 'formal' },
        right: { zh: '尊重', pinyin: 'zūnzhòng', meaning: 'to respect' },
      },
    ],
  },
  {
    id: 'j-q-x',
    title: 'Palatal Sounds (j / q / x) + ü',
    focus: 'Tongue flat forward + rounded lips for ü',
    tip: 'After j, q, x, the letter “u” is ALWAYS pronounced “ü” (say “ee” while rounding your lips like “oo”).',
    pairs: [
      {
        left: { zh: '拒绝', pinyin: 'jùjué', meaning: 'to refuse' },
        right: { zh: '距离', pinyin: 'jùlí', meaning: 'distance' },
      },
      {
        left: { zh: '区别', pinyin: 'qūbié', meaning: 'difference' },
        right: { zh: '取消', pinyin: 'qǔxiāo', meaning: 'to cancel' },
      },
      {
        left: { zh: '需要', pinyin: 'xūyào', meaning: 'to need' },
        right: { zh: '允许', pinyin: 'yǔnxǔ', meaning: 'to permit' },
      },
    ],
  },
  {
    id: 'n-ng',
    title: 'Front Nasal (-n) vs. Back Nasal (-ng)',
    focus: 'Tongue touches alveolar ridge (-n) vs. soft palate (-ng)',
    tip: 'End -n words cleanly with your tongue tip touching behind your upper teeth. For -ng, keep the tongue tip down and resonate at the back.',
    pairs: [
      {
        left: { zh: '信心', pinyin: 'xìnxīn', meaning: 'confidence' },
        right: { zh: '兴奋', pinyin: 'xīngfèn', meaning: 'excited' },
      },
      {
        left: { zh: '认真', pinyin: 'rènzhēn', meaning: 'conscientious' },
        right: { zh: '人生', pinyin: 'rénshēng', meaning: 'life' },
      },
      {
        left: { zh: '森林', pinyin: 'sēnlín', meaning: 'forest' },
        right: { zh: '冷静', pinyin: 'lěngjìng', meaning: 'calm' },
      },
    ],
  },
];

export const TONE_QUIZ_ITEMS: ToneQuizItem[] = [
  { id: 1, zh: '妈', pinyin: 'mā', meaning: 'mom', correctTone: 1, groupHint: 'ma' },
  { id: 2, zh: '麻', pinyin: 'má', meaning: 'hemp / numb', correctTone: 2, groupHint: 'ma' },
  { id: 3, zh: '马', pinyin: 'mǎ', meaning: 'horse', correctTone: 3, groupHint: 'ma' },
  { id: 4, zh: '骂', pinyin: 'mà', meaning: 'to scold', correctTone: 4, groupHint: 'ma' },
  { id: 5, zh: '诗', pinyin: 'shī', meaning: 'poem', correctTone: 1, groupHint: 'shi' },
  { id: 6, zh: '十', pinyin: 'shí', meaning: 'ten', correctTone: 2, groupHint: 'shi' },
  { id: 7, zh: '使', pinyin: 'shǐ', meaning: 'to make / cause (HSK 4)', correctTone: 3, groupHint: 'shi' },
  { id: 8, zh: '试', pinyin: 'shì', meaning: 'to try / test', correctTone: 4, groupHint: 'shi' },
  { id: 9, zh: '汤', pinyin: 'tāng', meaning: 'soup (HSK 4)', correctTone: 1, groupHint: 'tang' },
  { id: 10, zh: '糖', pinyin: 'táng', meaning: 'sugar / candy', correctTone: 2, groupHint: 'tang' },
  { id: 11, zh: '躺', pinyin: 'tǎng', meaning: 'to lie down (HSK 4)', correctTone: 3, groupHint: 'tang' },
  { id: 12, zh: '趟', pinyin: 'tàng', meaning: 'measure word for trips (HSK 4)', correctTone: 4, groupHint: 'tang' },
  { id: 13, zh: '买', pinyin: 'mǎi', meaning: 'to buy', correctTone: 3, groupHint: 'mai' },
  { id: 14, zh: '卖', pinyin: 'mài', meaning: 'to sell', correctTone: 4, groupHint: 'mai' },
  { id: 15, zh: '租', pinyin: 'zū', meaning: 'to rent (HSK 4)', correctTone: 1, groupHint: 'zu' },
  { id: 16, zh: '组', pinyin: 'zǔ', meaning: 'group / team (HSK 4)', correctTone: 3, groupHint: 'zu' },
];
