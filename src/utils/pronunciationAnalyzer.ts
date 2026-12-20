import hsk4VocabRaw from '../data/hsk4Vocab.json';
import { HSK4_SENTENCES } from '../data/hsk4Sentences';
import { HskVocabWord } from '../types/hsk';

export type MandarinTone = 0 | 1 | 2 | 3 | 4;

export interface ParsedSyllable {
  display: string;
  base: string;
  writtenTone: MandarinTone;
  spokenTone: MandarinTone;
  isSandhi: boolean;
}

export interface PitchFrame {
  timeMs: number;
  rms: number;
  f0: number | null;
}

export interface SyllableToneResult {
  syllable: string;
  base: string;
  writtenTone: MandarinTone;
  expectedTone: MandarinTone;
  isSandhi: boolean;
  passed: boolean;
  reason: string;
  contourPoints: number[]; // Normalized semitones [-6..+6] for SVG visualization
}

export interface PronunciationEvaluation {
  passed: boolean;
  noSpeech: boolean;
  pronunciationOk: boolean;
  tonesOk: boolean;
  heardText: string | null;
  asrUsed: boolean;
  headline: string;
  detail: string;
  syllableResults: SyllableToneResult[];
  updatedBaselineHz: number | null;
}

const VALID_PINYIN_SYLLABLES = new Set(
  ('a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou ' +
    'chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo ' +
    'da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'e ei en eng er fa fan fang fei fen feng fo fou fu ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'ka kai kan kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu long lou lu luan lun luo lv lve ' +
    'ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nun nuo nv nve ' +
    'o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou ' +
    'shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ' +
    'ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'wa wai wan wang wei wen weng wo wu ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi ' +
    'zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo ' +
    'n m ng hm hng').split(' ')
);

const TONE_CHAR_INFO: Record<string, { base: string; tone: MandarinTone }> = {
  ā: { base: 'a', tone: 1 }, á: { base: 'a', tone: 2 }, ǎ: { base: 'a', tone: 3 }, à: { base: 'a', tone: 4 },
  ē: { base: 'e', tone: 1 }, é: { base: 'e', tone: 2 }, ě: { base: 'e', tone: 3 }, è: { base: 'e', tone: 4 },
  ī: { base: 'i', tone: 1 }, í: { base: 'i', tone: 2 }, ǐ: { base: 'i', tone: 3 }, ì: { base: 'i', tone: 4 },
  ō: { base: 'o', tone: 1 }, ó: { base: 'o', tone: 2 }, ǒ: { base: 'o', tone: 3 }, ò: { base: 'o', tone: 4 },
  ū: { base: 'u', tone: 1 }, ú: { base: 'u', tone: 2 }, ǔ: { base: 'u', tone: 3 }, ù: { base: 'u', tone: 4 },
  ǖ: { base: 'v', tone: 1 }, ǘ: { base: 'v', tone: 2 }, ǚ: { base: 'v', tone: 3 }, ǜ: { base: 'v', tone: 4 },
  ü: { base: 'v', tone: 0 },
  ń: { base: 'n', tone: 2 }, ň: { base: 'n', tone: 3 }, ǹ: { base: 'n', tone: 4 },
};

function normalizeBaseLetter(ch: string): { base: string; tone: MandarinTone } {
  const lower = ch.toLowerCase();
  const mapped = TONE_CHAR_INFO[lower];
  if (mapped) return mapped;
  if (lower >= 'a' && lower <= 'z') return { base: lower, tone: 0 };
  return { base: '', tone: 0 };
}

function isErhuaSyllable(baseSlice: string): boolean {
  if (!baseSlice.endsWith('r') || baseSlice === 'er' || baseSlice.length < 2) return false;
  return VALID_PINYIN_SYLLABLES.has(baseSlice.slice(0, -1));
}

function splitContiguousPinyinToken(token: string): ParsedSyllable[] {
  const letters = Array.from(token).map((raw) => ({
    raw,
    ...normalizeBaseLetter(raw),
  }));
  const clean = letters.filter((item) => item.base.length > 0);
  const baseStr = clean.map((item) => item.base).join('');
  const n = baseStr.length;
  if (n === 0) return [];

  const dp: Array<{ count: number; ranges: Array<[number, number]> } | null> = Array(n + 1).fill(null);
  dp[n] = { count: 0, ranges: [] };

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const sub = baseStr.slice(i, j);
      const valid =
        VALID_PINYIN_SYLLABLES.has(sub) || (j === n && isErhuaSyllable(sub));
      if (!valid) continue;
      const rest = dp[j];
      if (!rest) continue;
      const current = dp[i];
      if (!current || rest.count + 1 < current.count) {
        dp[i] = { count: rest.count + 1, ranges: [[i, j], ...rest.ranges] };
      }
    }
  }

  const ranges = dp[0]?.ranges ?? [[0, n]];
  return ranges.map(([start, end]) => {
    const slice = clean.slice(start, end);
    const display = slice.map((s) => s.raw).join('');
    let base = slice.map((s) => s.base).join('');
    if (isErhuaSyllable(base)) {
      base = base.slice(0, -1);
    }
    const toneItem = slice.find((s) => s.tone !== 0);
    const writtenTone: MandarinTone = toneItem ? toneItem.tone : 0;
    return {
      display,
      base,
      writtenTone,
      spokenTone: writtenTone,
      isSandhi: false,
    };
  });
}

export function parsePinyinVariants(pinyin: string): ParsedSyllable[][] {
  const variants = pinyin
    .split('/')
    .map((v) => v.trim())
    .filter(Boolean);

  return variants.map((variant) => {
    const chunks = variant.split(/[\s'’\-]+/).filter(Boolean);
    const syllables = chunks.flatMap(splitContiguousPinyinToken);

    // Apply standard Mandarin 3rd-tone sandhi (3 + 3 -> 2 + 3)
    for (let i = 0; i < syllables.length - 1; i++) {
      if (syllables[i].writtenTone === 3 && syllables[i + 1].writtenTone === 3) {
        syllables[i] = {
          ...syllables[i],
          spokenTone: 2,
          isSandhi: true,
        };
      }
    }

    return syllables;
  });
}

// Build character -> possible { base, tone } map from HSK4 vocab + sentences + common tone-pair characters
type CharReading = { base: string; tone: MandarinTone };

function buildCharReadingMap(): Map<string, CharReading[]> {
  const map = new Map<string, CharReading[]>();

  const addReading = (ch: string, base: string, tone: MandarinTone) => {
    if (!/[\u4e00-\u9fff]/.test(ch) || !base) return;
    const list = map.get(ch) ?? [];
    if (!list.some((item) => item.base === base && item.tone === tone)) {
      list.push({ base, tone });
      map.set(ch, list);
    }
  };

  const indexPair = (zh: string, pinyin: string) => {
    const chars = Array.from(zh).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const variants = parsePinyinVariants(pinyin);
    for (const syllables of variants) {
      // Remove erhua 儿 from char count if pinyin merged it as dianr
      const filteredChars =
        chars.length > syllables.length && chars[chars.length - 1] === '儿'
          ? chars.slice(0, -1)
          : chars;
      if (filteredChars.length !== syllables.length) continue;
      for (let i = 0; i < filteredChars.length; i++) {
        addReading(filteredChars[i], syllables[i].base, syllables[i].writtenTone);
      }
    }
  };

  for (const w of hsk4VocabRaw as HskVocabWord[]) {
    indexPair(w.simplified, w.pinyin);
    if (w.traditional !== w.simplified) {
      indexPair(w.traditional, w.pinyin);
    }
  }

  for (const s of HSK4_SENTENCES) {
    indexPair(s.word, s.wordPinyin);
    indexPair(s.sentence, s.sentencePinyin);
  }

  // Common tone-pair characters for single-syllable contrast checks
  const extraPairs: Array<[string, string]> = [
    ['妈', 'mā'], ['麻', 'má'], ['马', 'mǎ'], ['骂', 'mà'], ['吗', 'ma'],
    ['汤', 'tāng'], ['糖', 'táng'], ['躺', 'tǎng'], ['烫', 'tàng'],
    ['诗', 'shī'], ['十', 'shí'], ['史', 'shǐ'], ['是', 'shì'], ['事', 'shì'],
    ['八', 'bā'], ['拔', 'bá'], ['把', 'bǎ'], ['爸', 'bà'],
    ['买', 'mǎi'], ['卖', 'mài'], ['问', 'wèn'], ['吻', 'wěn'], ['闻', 'wén'],
    ['睡', 'shuì'], ['水', 'shuǐ'], ['谁', 'shéi'],
    ['书', 'shū'], ['熟', 'shú'], ['数', 'shǔ'], ['树', 'shù'],
    ['好', 'hǎo'], ['号', 'hào'], ['你', 'nǐ'], ['我', 'wǒ'], ['他', 'tā'], ['她', 'tā'],
    ['看', 'kàn'], ['听', 'tīng'], ['说', 'shuō'], ['读', 'dú'], ['写', 'xiě'],
    ['爱', 'ài'], ['安', 'ān'], ['派', 'pài'], ['杨', 'yáng'], ['洋', 'yáng'], ['养', 'yǎng'], ['样', 'yàng'],
  ];
  for (const [ch, py] of extraPairs) {
    indexPair(ch, py);
  }

  return map;
}

const CHAR_READINGS = buildCharReadingMap();

function stripPunctuationAndSpace(text: string): string {
  return text.replace(/[\s。？！，、；：“”‘’.,!?;:'"()（）·\-]/g, '').trim();
}

function normalizeErhuaChars(text: string): string {
  // SpeechRecognition often transcribes 差点儿 without 儿 or with 儿
  return text.replace(/儿$/g, '');
}

/**
 * YIN fundamental frequency detector for Mandarin speech (70 Hz - 460 Hz).
 */
export function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number
): { rms: number; f0: number | null } {
  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < 0.01) {
    return { rms, f0: null };
  }

  const windowSize = Math.min(1024, Math.floor(buffer.length / 2));
  const minLag = Math.max(2, Math.floor(sampleRate / 460));
  const maxLag = Math.min(windowSize - 2, Math.ceil(sampleRate / 65));
  if (maxLag <= minLag) return { rms, f0: null };

  const diff = new Float32Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau++) {
    let acc = 0;
    for (let j = 0; j < windowSize; j++) {
      const d = buffer[j] - buffer[j + tau];
      acc += d * d;
    }
    diff[tau] = acc;
  }

  const cmndf = new Float32Array(maxLag + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let bestTau = -1;
  const threshold = 0.18;
  for (let tau = minLag; tau <= maxLag; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxLag && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  if (bestTau === -1) {
    let minVal = Infinity;
    for (let tau = minLag; tau <= maxLag; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        bestTau = tau;
      }
    }
    if (minVal > 0.27) {
      return { rms, f0: null };
    }
  }

  let refinedTau = bestTau;
  if (bestTau > minLag && bestTau < maxLag) {
    const s0 = cmndf[bestTau - 1];
    const s1 = cmndf[bestTau];
    const s2 = cmndf[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-6) {
      refinedTau = bestTau + (s2 - s0) / denom;
    }
  }

  const f0 = sampleRate / refinedTau;
  if (!Number.isFinite(f0) || f0 < 65 || f0 > 460) {
    return { rms, f0: null };
  }
  return { rms, f0 };
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function cleanPitchFrames(frames: PitchFrame[]): PitchFrame[] {
  return frames.map((frame, i) => {
    if (frame.f0 === null) return frame;
    const prev = frames[i - 1]?.f0 ?? null;
    const next = frames[i + 1]?.f0 ?? null;
    // Drop isolated 1-frame blips
    if (prev === null && next === null) {
      return { ...frame, f0: null };
    }
    const neighbors = [prev, frame.f0, next].filter((v): v is number => v !== null);
    if (neighbors.length === 3) {
      return { ...frame, f0: median(neighbors) };
    }
    return frame;
  });
}

function resampleContour(values: number[], targetCount = 9): number[] {
  if (values.length === 0) return [];
  if (values.length === 1) return Array(targetCount).fill(values[0]);

  // Trim tiny edge consonant glitches when we have enough frames
  const usable =
    values.length >= 7 ? values.slice(1, values.length - 1) : values;

  const out: number[] = [];
  for (let i = 0; i < targetCount; i++) {
    const pos = (i / (targetCount - 1)) * (usable.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(usable.length - 1, Math.ceil(pos));
    const t = pos - lo;
    out.push(usable[lo] * (1 - t) + usable[hi] * t);
  }
  return out;
}

export function getExpectedToneContourPoints(tone: MandarinTone): number[] {
  switch (tone) {
    case 1:
      return [3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5, 3.5];
    case 2:
      return [-0.5, 0.0, 0.5, 1.1, 1.8, 2.5, 3.1, 3.6, 4.0];
    case 3:
      return [-0.5, -1.8, -3.0, -3.8, -4.0, -3.4, -2.2, -0.8, 0.6];
    case 4:
      return [4.2, 3.4, 2.4, 1.2, 0.0, -1.2, -2.4, -3.4, -4.2];
    case 0:
    default:
      return [0.2, 0.0, -0.2, -0.4, -0.5, -0.6, -0.6, -0.7, -0.7];
  }
}

export function toneLabel(tone: MandarinTone): string {
  switch (tone) {
    case 1:
      return '1st (High Flat)';
    case 2:
      return '2nd (Rising)';
    case 3:
      return '3rd (Low/Dip)';
    case 4:
      return '4th (Falling)';
    case 0:
    default:
      return 'Neutral';
  }
}

function evaluateSyllableTone(
  contour: number[],
  expectedTone: MandarinTone,
  hasBaseline: boolean,
  utteranceHasHigherTone: boolean
): { passed: boolean; reason: string } {
  if (contour.length === 0) {
    if (expectedTone === 0) {
      return { passed: true, reason: 'Light neutral syllable' };
    }
    return { passed: false, reason: 'Syllable not voiced clearly' };
  }

  const start = contour[0];
  const end = contour[contour.length - 1];
  const minVal = Math.min(...contour);
  const maxVal = Math.max(...contour);
  const meanVal = contour.reduce((a, b) => a + b, 0) / contour.length;
  const delta = end - start;
  const range = maxVal - minVal;

  switch (expectedTone) {
    case 1: {
      if (delta < -2.1) {
        return { passed: false, reason: 'Pitch dropped — keep 1st tone high & steady' };
      }
      if (delta > 2.2) {
        return { passed: false, reason: 'Pitch rose — keep 1st tone flat, not rising' };
      }
      if (range > 4.2) {
        return { passed: false, reason: 'Pitch wavered too much — keep it steady' };
      }
      if (hasBaseline && utteranceHasHigherTone && meanVal < -2.8) {
        return { passed: false, reason: 'Too low — start higher for 1st tone (55)' };
      }
      return { passed: true, reason: 'High & steady (1st tone)' };
    }

    case 2: {
      const riseFromMin = end - minVal;
      if (delta < 0.7 && riseFromMin < 1.15) {
        return { passed: false, reason: 'Needs an upward rise for 2nd tone (35)' };
      }
      if (delta < -0.9) {
        return { passed: false, reason: 'Pitch fell instead of rising (2nd tone)' };
      }
      return { passed: true, reason: 'Rising contour (2nd tone)' };
    }

    case 3: {
      const dips = minVal <= start - 0.5 && end - minVal >= 0.45;
      const steepHighDrop = start > 1.2 && delta < -2.4 && end <= minVal + 0.35;
      const strongRiseOnly = delta > 2.1 && minVal >= start - 0.35;

      if (strongRiseOnly) {
        return { passed: false, reason: 'Rose like 2nd tone — dip low instead (3rd tone)' };
      }
      if (steepHighDrop) {
        return { passed: false, reason: 'Fell sharply like 4th tone — stay low/dip instead' };
      }
      if (!dips && hasBaseline && meanVal > 1.8) {
        return { passed: false, reason: 'Stayed too high — drop into your low range (3rd tone)' };
      }
      return { passed: true, reason: dips ? 'Low dipping contour (3rd tone)' : 'Low 3rd tone' };
    }

    case 4: {
      const dropFromMax = maxVal - end;
      if (delta > 0.6) {
        return { passed: false, reason: 'Pitch rose instead of falling (4th tone)' };
      }
      if (start - end < 1.0 && dropFromMax < 1.35) {
        return { passed: false, reason: 'Needs a sharper high-to-low drop (4th tone)' };
      }
      return { passed: true, reason: 'Sharp falling contour (4th tone)' };
    }

    case 0:
    default: {
      if (delta > 2.4) {
        return { passed: false, reason: 'Keep neutral tone light & short (avoid rising)' };
      }
      return { passed: true, reason: 'Light neutral tone' };
    }
  }
}

function checkTranscriptMatch(
  transcripts: string[],
  word: HskVocabWord,
  variants: ParsedSyllable[][]
): {
  exactMatch: boolean;
  basePinyinMatch: boolean;
  asrWrongToneHint: string | null;
  bestTranscript: string | null;
} {
  const cleaned = transcripts
    .map(stripPunctuationAndSpace)
    .filter(Boolean);

  if (cleaned.length === 0) {
    return {
      exactMatch: false,
      basePinyinMatch: false,
      asrWrongToneHint: null,
      bestTranscript: null,
    };
  }

  const targetSimp = normalizeErhuaChars(word.simplified);
  const targetTrad = normalizeErhuaChars(word.traditional);

  for (const t of cleaned) {
    const normT = normalizeErhuaChars(t);
    if (normT === targetSimp || normT === targetTrad || t === word.simplified || t === word.traditional) {
      return {
        exactMatch: true,
        basePinyinMatch: true,
        asrWrongToneHint: null,
        bestTranscript: t,
      };
    }
  }

  // Check if any transcript has matching base pinyin (homophone with potentially different tone)
  const expectedBaseOptions = variants.map((v) => v.map((s) => s.base).join(''));
  const expectedToneOptions = variants.map((v) => v.map((s) => s.spokenTone));

  for (const t of cleaned) {
    const chars = Array.from(normalizeErhuaChars(t)).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (chars.length === 0) continue;

    // Build all candidate base-pinyin strings for the recognized characters (usually 1-4 chars)
    let combos: Array<{ base: string; tones: MandarinTone[] }> = [{ base: '', tones: [] }];
    for (const ch of chars) {
      const readings = CHAR_READINGS.get(ch);
      if (!readings || readings.length === 0) {
        combos = [];
        break;
      }
      const next: Array<{ base: string; tones: MandarinTone[] }> = [];
      for (const c of combos) {
        for (const r of readings) {
          next.push({ base: c.base + r.base, tones: [...c.tones, r.tone] });
          if (next.length > 24) break;
        }
        if (next.length > 24) break;
      }
      combos = next;
    }

    for (let vIdx = 0; vIdx < expectedBaseOptions.length; vIdx++) {
      const targetBase = expectedBaseOptions[vIdx];
      const targetTones = expectedToneOptions[vIdx];
      const matchingCombo = combos.find((c) => c.base === targetBase);
      if (matchingCombo) {
        const tonesDiffer =
          matchingCombo.tones.length === targetTones.length &&
          matchingCombo.tones.some((tone, idx) => tone !== targetTones[idx]);
        return {
          exactMatch: false,
          basePinyinMatch: true,
          asrWrongToneHint: tonesDiffer
            ? `Heard "${t}" (same sound, different tone)`
            : null,
          bestTranscript: t,
        };
      }
    }
  }

  return {
    exactMatch: false,
    basePinyinMatch: false,
    asrWrongToneHint: null,
    bestTranscript: cleaned[0],
  };
}

export function evaluatePronunciationAttempt({
  word,
  frames,
  transcripts,
  asrAvailable,
  speakerBaselineHz,
}: {
  word: HskVocabWord;
  frames: PitchFrame[];
  transcripts: string[];
  asrAvailable: boolean;
  speakerBaselineHz: number | null;
}): PronunciationEvaluation {
  const variants = parsePinyinVariants(word.pinyin);
  const primarySyllables = variants[0] ?? [];
  const syllableCount = Math.max(1, primarySyllables.length);

  const cleanedFrames = cleanPitchFrames(frames);
  const allRms = cleanedFrames.map((f) => f.rms).sort((a, b) => a - b);
  const quietP20 = allRms.length > 0 ? allRms[Math.floor(allRms.length * 0.2)] : 0.005;
  const activeRmsThreshold = Math.max(0.015, quietP20 * 2.5);

  let firstActive = -1;
  let lastActive = -1;
  for (let i = 0; i < cleanedFrames.length; i++) {
    const f = cleanedFrames[i];
    if (f.rms >= activeRmsThreshold || f.f0 !== null) {
      if (firstActive === -1) firstActive = i;
      lastActive = i;
    }
  }

  const activeSlice =
    firstActive !== -1 && lastActive >= firstActive
      ? cleanedFrames.slice(firstActive, lastActive + 1)
      : [];
  const voicedF0s = activeSlice
    .map((f) => f.f0)
    .filter((f0): f0 is number => f0 !== null);

  const asrResult = checkTranscriptMatch(transcripts, word, variants);

  // If no voice energy was detected at all
  if (activeSlice.length < 4 || voicedF0s.length < 3) {
    return {
      passed: false,
      noSpeech: true,
      pronunciationOk: false,
      tonesOk: false,
      heardText: asrResult.bestTranscript,
      asrUsed: asrAvailable,
      headline: 'No clear voice detected',
      detail: 'Listen again and speak right after the prompt.',
      syllableResults: primarySyllables.map((s) => ({
        syllable: s.display,
        base: s.base,
        writtenTone: s.writtenTone,
        expectedTone: s.spokenTone,
        isSandhi: s.isSandhi,
        passed: false,
        reason: 'Not heard',
        contourPoints: [],
      })),
      updatedBaselineHz: speakerBaselineHz,
    };
  }

  // Compute speaker-normalized baseline
  const utteranceMedianHz = median(voicedF0s);
  const referenceHz = speakerBaselineHz ?? utteranceMedianHz;
  const updatedBaselineHz =
    voicedF0s.length >= 6
      ? speakerBaselineHz
        ? speakerBaselineHz * 0.72 + utteranceMedianHz * 0.28
        : utteranceMedianHz
      : speakerBaselineHz;

  // Segment active speech into N syllable slices using energy valleys near boundaries
  const boundaries: number[] = [0];
  const span = activeSlice.length;
  for (let k = 1; k < syllableCount; k++) {
    const nominal = Math.round((k / syllableCount) * span);
    const radius = Math.max(1, Math.round((0.24 * span) / syllableCount));
    const lo = Math.max(boundaries[k - 1] + 2, nominal - radius);
    const hi = Math.min(span - (syllableCount - k) * 2, nominal + radius);

    let bestIdx = Math.min(Math.max(nominal, boundaries[k - 1] + 1), span - 1);
    let bestScore = Infinity;
    for (let idx = lo; idx <= hi; idx++) {
      const f = activeSlice[idx];
      // Prefer unvoiced gaps and low RMS energy
      const score = f.rms + (f.f0 === null ? -0.02 : 0);
      if (score < bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    }
    boundaries.push(bestIdx);
  }
  boundaries.push(span);

  const utteranceHasHigherTone = primarySyllables.some(
    (s) => s.spokenTone === 1 || s.spokenTone === 4
  );

  // Check if utterance was way too short for multi-syllable word
  const totalDurationMs =
    activeSlice[activeSlice.length - 1].timeMs - activeSlice[0].timeMs;
  const tooShortForWord =
    syllableCount >= 2 && totalDurationMs < syllableCount * 110;

  const syllableResults: SyllableToneResult[] = primarySyllables.map((spec, idx) => {
    const segFrames = activeSlice.slice(boundaries[idx], boundaries[idx + 1]);
    const segSemis = segFrames
      .map((f) => f.f0)
      .filter((f0): f0 is number => f0 !== null)
      .map((f0) => 12 * Math.log2(f0 / referenceHz));

    const contourPoints = resampleContour(segSemis, 9);
    let evalRes = evaluateSyllableTone(
      contourPoints,
      spec.spokenTone,
      speakerBaselineHz !== null || syllableCount > 1,
      utteranceHasHigherTone
    );

    if (tooShortForWord && evalRes.passed && idx === syllableCount - 1) {
      evalRes = {
        passed: false,
        reason: `Pronounce all ${syllableCount} syllables clearly`,
      };
    }

    return {
      syllable: spec.display,
      base: spec.base,
      writtenTone: spec.writtenTone,
      expectedTone: spec.spokenTone,
      isSandhi: spec.isSandhi,
      passed: evalRes.passed,
      reason: evalRes.reason,
      contourPoints,
    };
  });

  const tonesOk = !tooShortForWord && syllableResults.every((r) => r.passed);

  // Determine segmental pronunciation result
  let pronunciationOk = false;
  if (asrAvailable) {
    if (transcripts.length > 0) {
      pronunciationOk = asrResult.exactMatch || asrResult.basePinyinMatch;
    } else {
      // ASR ran but returned nothing even though mic captured strong speech
      pronunciationOk = false;
    }
  } else {
    // Browser lacks SpeechRecognition (e.g. Firefox): rely on acoustic speech & tone verification
    pronunciationOk = !tooShortForWord && voicedF0s.length >= syllableCount * 4;
  }

  // Extra guard for single-syllable words where ASR explicitly recognized a DIFFERENT tone homophone
  // (e.g., target 妈 mā [1], ASR heard 马 mǎ [3])
  let finalTonesOk = tonesOk;
  if (
    syllableCount === 1 &&
    asrResult.basePinyinMatch &&
    !asrResult.exactMatch &&
    asrResult.asrWrongToneHint
  ) {
    // Only allow pass if acoustic contour is unmistakably clean on that tone
    const onlySyl = syllableResults[0];
    if (onlySyl && onlySyl.contourPoints.length > 0) {
      const delta =
        onlySyl.contourPoints[onlySyl.contourPoints.length - 1] -
        onlySyl.contourPoints[0];
      const expected = primarySyllables[0].spokenTone;
      const veryClear =
        (expected === 1 && Math.abs(delta) <= 1.2) ||
        (expected === 2 && delta >= 1.5) ||
        (expected === 4 && delta <= -1.8) ||
        expected === 3;
      if (!veryClear) {
        finalTonesOk = false;
        onlySyl.passed = false;
        onlySyl.reason = asrResult.asrWrongToneHint;
      }
    }
  }

  const passed = pronunciationOk && finalTonesOk;

  let headline = '';
  let detail = '';
  if (passed) {
    headline = 'Great! Pronunciation & tones matched!';
    detail = asrResult.bestTranscript
      ? `Heard "${asrResult.bestTranscript}" with accurate ${primarySyllables
          .map((s) => toneLabel(s.spokenTone))
          .join(' + ')}.`
      : `Tone contour matched ${primarySyllables
          .map((s) => toneLabel(s.spokenTone))
          .join(' + ')}.`;
  } else if (tooShortForWord) {
    headline = 'Too short — say the whole word';
    detail = `Expected ${syllableCount} syllables (${word.pinyin}). Listen again and repeat.`;
  } else if (!pronunciationOk) {
    if (asrResult.bestTranscript) {
      headline = `Heard "${asrResult.bestTranscript}" instead of "${word.simplified}"`;
      detail = `Focus on the sounds of ${word.pinyin} and try again.`;
    } else if (asrAvailable) {
      headline = 'Could not recognize the word clearly';
      detail = `Speak clearly into your microphone: ${word.simplified} (${word.pinyin}).`;
    } else {
      headline = 'Speak a little longer and clearer';
      detail = `Try repeating ${word.simplified} (${word.pinyin}).`;
    }
  } else {
    const failedSyl = syllableResults.find((s) => !s.passed);
    headline = failedSyl
      ? `Check tone on "${failedSyl.syllable}"`
      : 'Check your tonation';
    detail = failedSyl
      ? failedSyl.reason
      : 'Match the pitch contour shown below and repeat.';
  }

  return {
    passed,
    noSpeech: false,
    pronunciationOk,
    tonesOk: finalTonesOk,
    heardText: asrResult.bestTranscript,
    asrUsed: asrAvailable,
    headline,
    detail,
    syllableResults,
    updatedBaselineHz,
  };
}
