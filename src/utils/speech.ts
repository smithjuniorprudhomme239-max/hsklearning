export interface MandarinVoiceOption {
  voice: SpeechSynthesisVoice;
  label: string;
  isNatural: boolean;
}

const PREFERRED_VOICE_PATTERNS = [
  /xiaoxiao.*natural/i,
  /yunxi.*natural/i,
  /xiaoyi.*natural/i,
  /yunjian.*natural/i,
  /natural/i,
  /google\s*普通话/i,
  /tingting/i,
  /huihui/i,
  /yaoyao/i,
  /kangkang/i,
];

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang === 'zh-cn' || lang === 'zh_cn') score += 100;
  else if (lang.startsWith('zh-hans')) score += 80;
  else if (lang.startsWith('zh')) score += 50;
  else return -1;

  for (let i = 0; i < PREFERRED_VOICE_PATTERNS.length; i++) {
    if (PREFERRED_VOICE_PATTERNS[i].test(voice.name)) {
      score += 50 - i * 3;
      break;
    }
  }

  if (!voice.localService) {
    // Cloud/online neural voices usually sound much more natural
    score += 15;
  }

  return score;
}

export function getMandarinVoices(): MandarinVoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }

  const voices = window.speechSynthesis.getVoices();
  const scored = voices
    .map((voice) => ({ voice, score: scoreVoice(voice) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);

  return scored.map(({ voice }) => ({
    voice,
    label: `${voice.name} (${voice.lang})`,
    isNatural: /natural|google/i.test(voice.name),
  }));
}

export interface SpeakOptions {
  text: string;
  voiceURI?: string;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakMandarin({
  text,
  voiceURI,
  rate = 1.0,
  onStart,
  onEnd,
  onError,
}: SpeakOptions): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onError?.();
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'zh-CN';
  // Normal tone: keep pitch strictly at 1.0 so Mandarin tones are not distorted
  utterance.pitch = 1.0;
  utterance.rate = rate;
  utterance.volume = 1.0;

  const mandarinVoices = getMandarinVoices();
  if (mandarinVoices.length > 0) {
    const matched = voiceURI
      ? mandarinVoices.find((v) => v.voice.voiceURI === voiceURI)
      : undefined;
    utterance.voice = (matched ?? mandarinVoices[0]).voice;
  }

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onError?.();

  // Small timeout after cancel() prevents a known Chrome/Edge bug where
  // speak() silently drops if called synchronously right after cancel().
  window.setTimeout(() => {
    synth.speak(utterance);
  }, 30);
}

export function stopMandarinSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
