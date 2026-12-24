import { HskWritingPrompt } from '../data/hsk4WritingPrompts';
import { HskOralQuestion } from '../data/hsk4OralQuestions';

export const DEEPSEEK_KEY_STORAGE = 'hsk4_deepseek_api_key_v1';

export interface WritingCorrection {
  original: string;
  corrected: string;
  explanation: string;
}

export interface WritingFeedback {
  score: number;
  levelAssessment: string;
  summary: string;
  strengths: string[];
  corrections: WritingCorrection[];
  improvedVersion: string;
  nextTip: string;
  rawText?: string;
}

export interface OralSuggestion {
  original: string;
  better: string;
  pinyin: string;
  explanation: string;
}

export interface OralFeedback {
  answeredQuestion: boolean;
  score: number;
  levelAssessment: string;
  summary: string;
  strengths: string[];
  suggestions: OralSuggestion[];
  naturalReplyZh: string;
  naturalReplyPinyin: string;
  followUpQuestionZh: string;
  nextTip: string;
  rawText?: string;
}

export interface EnglishToChineseTranslation {
  englishInput: string;
  simplifiedZh: string;
  pinyin: string;
  tip: string;
}

async function callDeepSeekJson(
  apiKey: string,
  systemPrompt: string,
  userMessage: string,
  temperature = 0.3
): Promise<string> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Please enter your DeepSeek API key first.');
  }

  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${trimmedKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    let errDetail = '';
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      errDetail = errJson?.error?.message ?? '';
    } catch {
      // ignore json parse error
    }
    if (response.status === 401) {
      throw new Error('Invalid DeepSeek API key (401). Please double-check your key.');
    }
    throw new Error(
      `DeepSeek API error (${response.status})${errDetail ? `: ${errDetail}` : '.'}`
    );
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('DeepSeek returned an empty response. Please try again.');
  }

  // Strip accidental markdown code fences if present
  return content
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export async function evaluateWritingWithDeepSeek(
  apiKey: string,
  prompt: HskWritingPrompt,
  userWriting: string
): Promise<WritingFeedback> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Please enter your DeepSeek API key first.');
  }

  const trimmedWriting = userWriting.trim();
  if (!trimmedWriting) {
    throw new Error('Please write something in Chinese before requesting feedback.');
  }

  const targetWordsStr = prompt.targetWords.map((w) => `${w.zh} (${w.pinyin}: ${w.en})`).join(', ');

  const systemPrompt = `You are a supportive, expert Mandarin Chinese teacher and official New HSK Level 4 examiner.
Evaluate the student's Chinese writing for the given prompt.
Return ONLY a valid JSON object (no markdown fences) with this exact schema:
{
  "score": <integer 0-100>,
  "levelAssessment": "<short label e.g. 'Solid HSK 4' or 'Needs HSK 4 Polish'>",
  "summary": "<2-3 sentences of clear English feedback on relevance, clarity, and vocabulary>",
  "strengths": ["<strength 1 in English>", "<strength 2 in English>"],
  "corrections": [
    {
      "original": "<exact phrase with an error or awkward wording>",
      "corrected": "<natural Chinese correction>",
      "explanation": "<concise English explanation of why>"
    }
  ],
  "improvedVersion": "<a natural, well-written New HSK 4 Chinese version preserving the student's ideas>",
  "nextTip": "<one actionable study tip for HSK 4 writing>"
}
If the student's writing has no grammar errors, "corrections" can be an empty array [].`;

  const userMessage = `Topic: ${prompt.titleZh} (${prompt.titleEn})
Prompt: ${prompt.promptZh} (${prompt.promptEn})
Suggested New HSK 4 words: ${targetWordsStr}

Student's Chinese writing:
${trimmedWriting}`;

  const content = await callDeepSeekJson(apiKey, systemPrompt, userMessage, 0.3);

  try {
    const parsed = JSON.parse(content) as Partial<WritingFeedback>;
    return {
      score: typeof parsed.score === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.score))) : 75,
      levelAssessment: parsed.levelAssessment || 'HSK 4 Review',
      summary: parsed.summary || 'Feedback received from DeepSeek.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      corrections: Array.isArray(parsed.corrections) ? parsed.corrections : [],
      improvedVersion: parsed.improvedVersion || trimmedWriting,
      nextTip: parsed.nextTip || '',
    };
  } catch {
    return {
      score: 0,
      levelAssessment: 'Raw Feedback',
      summary: content,
      strengths: [],
      corrections: [],
      improvedVersion: '',
      nextTip: '',
      rawText: content,
    };
  }
}

export async function evaluateOralAnswerWithDeepSeek(
  apiKey: string,
  question: HskOralQuestion,
  userAnswer: string
): Promise<OralFeedback> {
  const trimmedAnswer = userAnswer.trim();
  if (!trimmedAnswer) {
    throw new Error('Please record or enter your spoken answer before verifying.');
  }

  const hintsStr = question.hintWords.map((w) => `${w.zh} (${w.pinyin}: ${w.en})`).join(', ');

  const systemPrompt = `You are a supportive, expert Mandarin Chinese speaking coach and official HSK Level 4 / HSKK Intermediate oral examiner.
The student listened to an oral question in Mandarin and spoke their answer aloud (transcribed by browser speech-to-text, so minor punctuation omissions or occasional speech-recognition homophone quirks are possible).
Verify whether the student's spoken answer directly and meaningfully answers the question, check grammar/word choice/naturalness, and provide practical speaking suggestions tailored to the question and their answer.

Return ONLY a valid JSON object (no markdown fences) with this exact schema:
{
  "answeredQuestion": <true if the answer reasonably responds to the question in Chinese, false if off-topic/incomplete/unclear>,
  "score": <integer 0-100>,
  "levelAssessment": "<short label e.g. 'Natural HSK 4 Answer', 'Good — Minor Polish Needed', or 'Needs Stronger Connection to Question'>",
  "summary": "<2-3 sentences of encouraging English evaluation addressing how well the spoken answer fits the question>",
  "strengths": ["<strength 1 in English>", "<strength 2 in English>"],
  "suggestions": [
    {
      "original": "<exact phrase from the student's answer or '(missing detail)' if they missed part of the question>",
      "better": "<more natural spoken Mandarin phrase>",
      "pinyin": "<tone-marked pinyin for 'better'>",
      "explanation": "<concise English explanation tailored to the question>"
    }
  ],
  "naturalReplyZh": "<a natural, conversational HSK 4 spoken Chinese answer preserving the student's own ideas and directly answering the full question>",
  "naturalReplyPinyin": "<tone-marked pinyin for naturalReplyZh>",
  "followUpQuestionZh": "<1 short natural follow-up question in Mandarin related to what the student said>",
  "nextTip": "<one practical oral speaking suggestion for answering this type of question>"
}
If the answer is already completely natural and answers all parts of the question, "suggestions" can be an empty array [] or give 1 optional upgrade expression.`;

  const userMessage = `Category: ${question.category}
Question (ZH): ${question.questionZh}
Question (EN): ${question.questionEn}
Helpful HSK 4 vocabulary for this topic: ${hintsStr}

Student's spoken answer (transcript):
${trimmedAnswer}`;

  const content = await callDeepSeekJson(apiKey, systemPrompt, userMessage, 0.35);

  try {
    const parsed = JSON.parse(content) as Partial<OralFeedback>;
    const score =
      typeof parsed.score === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.score))) : 75;
    return {
      answeredQuestion:
        typeof parsed.answeredQuestion === 'boolean' ? parsed.answeredQuestion : score >= 60,
      score,
      levelAssessment: parsed.levelAssessment || 'Oral Review',
      summary: parsed.summary || 'Feedback received from DeepSeek.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      naturalReplyZh: parsed.naturalReplyZh || trimmedAnswer,
      naturalReplyPinyin: parsed.naturalReplyPinyin || '',
      followUpQuestionZh: parsed.followUpQuestionZh || '',
      nextTip: parsed.nextTip || '',
    };
  } catch {
    return {
      answeredQuestion: false,
      score: 0,
      levelAssessment: 'Raw Feedback',
      summary: content,
      strengths: [],
      suggestions: [],
      naturalReplyZh: '',
      naturalReplyPinyin: '',
      followUpQuestionZh: '',
      nextTip: '',
      rawText: content,
    };
  }
}

export async function translateEnglishToChineseWithDeepSeek(
  apiKey: string,
  question: HskOralQuestion,
  englishText: string
): Promise<EnglishToChineseTranslation> {
  const trimmedEnglish = englishText.trim();
  if (!trimmedEnglish) {
    throw new Error('No English speech was captured. Try speaking again or type your English sentence.');
  }

  const systemPrompt = `You are a helpful Mandarin Chinese speaking tutor for an HSK Level 4 student.
The student heard an oral Chinese question and answered in English because they did not know how to say it in Chinese.
Translate what the student said into natural, conversational Simplified Chinese (HSK 4 level where possible) as a direct spoken reply to the question.

Return ONLY a valid JSON object (no markdown fences) with this exact schema:
{
  "simplifiedZh": "<natural Simplified Chinese translation>",
  "pinyin": "<full tone-marked pinyin for simplifiedZh>",
  "tip": "<1 short English tip explaining a useful word or sentence pattern used>"
}`;

  const userMessage = `Original Question (ZH): ${question.questionZh}
Original Question (EN): ${question.questionEn}

What the student said in English:
${trimmedEnglish}`;

  const content = await callDeepSeekJson(apiKey, systemPrompt, userMessage, 0.25);

  try {
    const parsed = JSON.parse(content) as Partial<EnglishToChineseTranslation>;
    const simplifiedZh = parsed.simplifiedZh?.trim();
    if (!simplifiedZh) {
      throw new Error('DeepSeek did not return a Chinese translation. Please try again.');
    }
    return {
      englishInput: trimmedEnglish,
      simplifiedZh,
      pinyin: parsed.pinyin?.trim() || '',
      tip: parsed.tip?.trim() || '',
    };
  } catch (err) {
    if (err instanceof SyntaxError) {
      return {
        englishInput: trimmedEnglish,
        simplifiedZh: content,
        pinyin: '',
        tip: '',
      };
    }
    throw err;
  }
}

export interface GeneratedWordSentence {
  zh: string;
  pinyin: string;
  en: string;
}

export async function generateWordSentencesBatch(
  apiKey: string,
  word: string,
  pinyin: string,
  meaning: string,
  count: number,
  existingSentences: string[],
  batchIndex: number
): Promise<GeneratedWordSentence[]> {
  const safeCount = Math.max(1, Math.min(25, Math.round(count)));
  const avoidSnippet =
    existingSentences.length > 0
      ? `\nAvoid duplicating these existing sentences:\n${existingSentences
          .slice(-15)
          .map((s) => `- ${s}`)
          .join('\n')}`
      : '';

  const systemPrompt = `You are a Mandarin Chinese curriculum writer creating natural example sentences for an HSK Level 4 learner.
Generate EXACTLY ${safeCount} distinct, natural, everyday Simplified Chinese sentences that each contain the target word "${word}".
Vary the contexts widely (daily life, work, travel, school, family, friends, health, shopping, feelings, opinions, past/future/questions/negatives).
Keep sentences clear and around HSK 3–4 level so they are easy to read aloud and shadow.

Return ONLY a valid JSON object (no markdown fences) with this exact schema:
{
  "sentences": [
    {
      "zh": "<Simplified Chinese sentence containing ${word}>",
      "pinyin": "<full tone-marked pinyin>",
      "en": "<natural English translation>"
    }
  ]
}`;

  const userMessage = `Target word: ${word} (${pinyin}) — ${meaning}
Batch: ${batchIndex + 1} (generate ${safeCount} new, varied sentences).${avoidSnippet}`;

  const content = await callDeepSeekJson(apiKey, systemPrompt, userMessage, 0.7);
  const parsed = JSON.parse(content) as { sentences?: GeneratedWordSentence[] };
  if (!Array.isArray(parsed.sentences)) {
    throw new Error('DeepSeek did not return a sentences list. Please try again.');
  }

  return parsed.sentences
    .map((item) => ({
      zh: typeof item.zh === 'string' ? item.zh.trim() : '',
      pinyin: typeof item.pinyin === 'string' ? item.pinyin.trim() : '',
      en: typeof item.en === 'string' ? item.en.trim() : '',
    }))
    .filter((item) => item.zh.length > 0);
}
