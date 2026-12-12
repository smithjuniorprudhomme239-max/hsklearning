import { HskWritingPrompt } from '../data/hsk4WritingPrompts';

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
      temperature: 0.3,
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
  const cleaned = content
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<WritingFeedback>;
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
