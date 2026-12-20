import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Languages,
  Lightbulb,
  Loader2,
  MessageCircleQuestion,
  Mic,
  MicOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { HSK4_ORAL_QUESTIONS, HskOralQuestion } from '../data/hsk4OralQuestions';
import {
  DEEPSEEK_KEY_STORAGE,
  EnglishToChineseTranslation,
  evaluateOralAnswerWithDeepSeek,
  OralFeedback,
  translateEnglishToChineseWithDeepSeek,
} from '../utils/deepseek';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function getPreferredAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface OralQaPracticeProps {
  completedQuestionIds: Set<number>;
  onMarkQuestionComplete: (questionId: number) => void;
  selectedVoiceURI: string;
  speechRate: number;
}

export const OralQaPractice: React.FC<OralQaPracticeProps> = ({
  completedQuestionIds,
  onMarkQuestionComplete,
  selectedVoiceURI,
  speechRate,
}) => {
  const [questions, setQuestions] = useState<HskOralQuestion[]>(HSK4_ORAL_QUESTIONS);
  const [questionIndex, setQuestionIndex] = useState(0);

  // Hints & audio settings
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showHints, setShowHints] = useState(true);
  const [autoAsk, setAutoAsk] = useState(true);

  // DeepSeek API key (shared with WritingPractice via localStorage)
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(DEEPSEEK_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [showKeyInput, setShowKeyInput] = useState<boolean>(() => !apiKey);
  const [revealKey, setRevealKey] = useState(false);

  // Per-question answer, English helper & feedback
  const [answersByQuestion, setAnswersByQuestion] = useState<Record<number, string>>({});
  const [englishByQuestion, setEnglishByQuestion] = useState<Record<number, string>>({});
  const [translationsByQuestion, setTranslationsByQuestion] = useState<
    Record<number, EnglishToChineseTranslation>
  >({});
  const [feedbackByQuestion, setFeedbackByQuestion] = useState<Record<number, OralFeedback>>({});
  const [recordedAudioUrls, setRecordedAudioUrls] = useState<Record<number, string>>({});

  // Recording / listening / API states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingMode, setRecordingMode] = useState<'zh' | 'en'>('zh');
  const [isWaitingForAsk, setIsWaitingForAsk] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [speakingTag, setSpeakingTag] = useState<
    'question' | 'natural' | 'followup' | 'translation' | null
  >(null);

  const asrSupported = useMemo(() => getSpeechRecognitionCtor() !== null, []);
  const currentQuestion = questions[questionIndex] ?? questions[0];

  const currentAnswer = currentQuestion ? answersByQuestion[currentQuestion.id] ?? '' : '';
  const currentEnglish = currentQuestion ? englishByQuestion[currentQuestion.id] ?? '' : '';
  const currentTranslation = currentQuestion ? translationsByQuestion[currentQuestion.id] : undefined;
  const currentFeedback = currentQuestion ? feedbackByQuestion[currentQuestion.id] : undefined;
  const currentAudioUrl = currentQuestion ? recordedAudioUrls[currentQuestion.id] : undefined;

  // Refs for stable async recording & speech callbacks
  const sessionRunRef = useRef(0);
  const isRecordingRef = useRef(false);
  const recordingModeRef = useRef<'zh' | 'en'>('zh');
  const apiKeyRef = useRef(apiKey);
  const currentQuestionRef = useRef(currentQuestion);
  const selectedVoiceRef = useRef(selectedVoiceURI);
  const speechRateRef = useRef(speechRate);
  const autoAskRef = useRef(autoAsk);

  apiKeyRef.current = apiKey;
  currentQuestionRef.current = currentQuestion;
  selectedVoiceRef.current = selectedVoiceURI;
  speechRateRef.current = speechRate;
  autoAskRef.current = autoAsk;

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const asrEndedRef = useRef(true);
  const finalTranscriptRef = useRef('');
  const interimTranscriptRef = useRef('');
  const levelIntervalRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const delayTimerRef = useRef<number | null>(null);
  const audioUrlsRef = useRef<Record<number, string>>({});

  audioUrlsRef.current = recordedAudioUrls;

  const saveApiKey = (nextKey: string) => {
    setApiKey(nextKey);
    try {
      if (nextKey.trim()) {
        localStorage.setItem(DEEPSEEK_KEY_STORAGE, nextKey.trim());
      } else {
        localStorage.removeItem(DEEPSEEK_KEY_STORAGE);
      }
    } catch {
      // ignore storage errors
    }
  };

  const updateAnswerForQuestion = useCallback((questionId: number, text: string) => {
    setAnswersByQuestion((prev) => ({ ...prev, [questionId]: text }));
  }, []);

  const updateEnglishForQuestion = useCallback((questionId: number, text: string) => {
    setEnglishByQuestion((prev) => ({ ...prev, [questionId]: text }));
  }, []);

  const clearRecordingTimers = useCallback(() => {
    if (levelIntervalRef.current !== null) {
      window.clearInterval(levelIntervalRef.current);
      levelIntervalRef.current = null;
    }
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const stopActiveCapture = useCallback(() => {
    isRecordingRef.current = false;
    setIsRecording(false);
    setIsWaitingForAsk(false);
    setMicLevel(0);
    clearRecordingTimers();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // ignore abort errors
      }
      recognitionRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore recorder stop errors
      }
    }
    mediaRecorderRef.current = null;
  }, [clearRecordingTimers]);

  const releaseMicResources = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      sessionRunRef.current += 1;
      stopActiveCapture();
      stopMandarinSpeech();
      releaseMicResources();
      Object.values(audioUrlsRef.current).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [releaseMicResources, stopActiveCapture]);

  const handleSpeakText = useCallback(
    (text: string, tag: 'question' | 'natural' | 'followup' | 'translation') => {
      if (!text.trim()) return;
      if (speakingTag === tag) {
        stopMandarinSpeech();
        setSpeakingTag(null);
        return;
      }
      speakMandarin({
        text,
        voiceURI: selectedVoiceRef.current,
        rate: speechRateRef.current,
        onStart: () => setSpeakingTag(tag),
        onEnd: () => setSpeakingTag(null),
        onError: () => setSpeakingTag(null),
      });
    },
    [speakingTag]
  );

  // Auto-ask question when switching questions if Auto-ask is enabled
  useEffect(() => {
    if (!currentQuestion || !autoAskRef.current) return;
    const timer = window.setTimeout(() => {
      speakMandarin({
        text: currentQuestion.questionZh,
        voiceURI: selectedVoiceRef.current,
        rate: speechRateRef.current,
        onStart: () => setSpeakingTag('question'),
        onEnd: () => setSpeakingTag(null),
        onError: () => setSpeakingTag(null),
      });
    }, 120);
    return () => {
      window.clearTimeout(timer);
      stopMandarinSpeech();
      setSpeakingTag(null);
    };
  }, [currentQuestion?.id]);

  const ensureMicReady = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser.');
      return false;
    }

    try {
      if (!mediaStreamRef.current) {
        mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
      }

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(mediaStreamRef.current);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.2;
        source.connect(analyser);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
      }

      if (audioCtxRef.current.state === 'suspended') {
        await audioCtxRef.current.resume();
      }

      setMicError(null);
      return true;
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow mic access in your browser and try again.'
          : 'Could not access your microphone. Please check your audio input device.';
      setMicError(msg);
      return false;
    }
  }, []);

  const verifyAnswer = useCallback(
    async (question: HskOralQuestion, answerText: string) => {
      const trimmedKey = apiKeyRef.current.trim();
      if (!trimmedKey) {
        setShowKeyInput(true);
        setVerifyError('Please enter and save your DeepSeek API key above to verify your answer.');
        return;
      }
      if (!answerText.trim()) {
        setVerifyError(
          asrSupported
            ? 'No Chinese speech was captured yet. Try recording again or type your answer below.'
            : 'No transcript captured. Type what you said below and click Verify.'
        );
        return;
      }

      setIsVerifying(true);
      setVerifyError(null);

      try {
        const feedback = await evaluateOralAnswerWithDeepSeek(trimmedKey, question, answerText);
        setFeedbackByQuestion((prev) => ({ ...prev, [question.id]: feedback }));
        if (feedback.answeredQuestion || feedback.score >= 60) {
          onMarkQuestionComplete(question.id);
        }
      } catch (err) {
        setVerifyError(err instanceof Error ? err.message : 'Failed to verify answer with DeepSeek.');
      } finally {
        setIsVerifying(false);
      }
    },
    [asrSupported, onMarkQuestionComplete]
  );

  const translateEnglishAndSpeak = useCallback(
    async (question: HskOralQuestion, englishText: string) => {
      const trimmedKey = apiKeyRef.current.trim();
      if (!trimmedKey) {
        setShowKeyInput(true);
        setVerifyError('Please enter and save your DeepSeek API key above to translate English to Chinese.');
        return;
      }
      if (!englishText.trim()) {
        setVerifyError(
          asrSupported
            ? 'No English speech was captured. Try speaking again or type your English sentence below.'
            : 'Speech-to-text is unavailable in this browser. Type your English sentence below and click Translate.'
        );
        return;
      }

      setIsTranslating(true);
      setVerifyError(null);

      try {
        const result = await translateEnglishToChineseWithDeepSeek(
          trimmedKey,
          question,
          englishText
        );
        setTranslationsByQuestion((prev) => ({ ...prev, [question.id]: result }));
        // Automatically generate and play the Mandarin voice of the translated sentence
        speakMandarin({
          text: result.simplifiedZh,
          voiceURI: selectedVoiceRef.current,
          rate: speechRateRef.current,
          onStart: () => setSpeakingTag('translation'),
          onEnd: () => setSpeakingTag(null),
          onError: () => setSpeakingTag(null),
        });
      } catch (err) {
        setVerifyError(
          err instanceof Error ? err.message : 'Failed to translate English to Chinese.'
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [asrSupported]
  );

  const beginListeningAndRecording = useCallback(
    async (question: HskOralQuestion, activeRunId: number, mode: 'zh' | 'en' = 'zh') => {
      const ok = await ensureMicReady();
      if (!ok || activeRunId !== sessionRunRef.current) {
        setIsWaitingForAsk(false);
        return;
      }

      const stream = mediaStreamRef.current;
      const analyser = analyserRef.current;
      if (!stream || !analyser) return;

      stopMandarinSpeech();
      setSpeakingTag(null);
      setIsWaitingForAsk(false);
      setVerifyError(null);
      setMicError(null);
      setRecordingSeconds(0);
      setInterimText('');
      recordingModeRef.current = mode;
      setRecordingMode(mode);
      finalTranscriptRef.current = '';
      interimTranscriptRef.current = '';

      if (mode === 'zh') {
        updateAnswerForQuestion(question.id, '');
        // Clear previous audio recording URL for this question
        setRecordedAudioUrls((prev) => {
          const existing = prev[question.id];
          if (existing) URL.revokeObjectURL(existing);
          const copy = { ...prev };
          delete copy[question.id];
          return copy;
        });

        // Start MediaRecorder to genuinely record user's Chinese voice audio
        recordedChunksRef.current = [];
        if (typeof MediaRecorder !== 'undefined') {
          try {
            const mimeType = getPreferredAudioMimeType();
            const recorder = mimeType
              ? new MediaRecorder(stream, { mimeType })
              : new MediaRecorder(stream);

            recorder.ondataavailable = (ev) => {
              if (ev.data && ev.data.size > 0) {
                recordedChunksRef.current.push(ev.data);
              }
            };

            recorder.onstop = () => {
              const chunks = recordedChunksRef.current;
              recordedChunksRef.current = [];
              if (chunks.length === 0) return;
              const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
              const url = URL.createObjectURL(blob);
              setRecordedAudioUrls((prev) => {
                const old = prev[question.id];
                if (old) URL.revokeObjectURL(old);
                return { ...prev, [question.id]: url };
              });
            };

            recorder.start(200);
            mediaRecorderRef.current = recorder;
          } catch {
            mediaRecorderRef.current = null;
          }
        }
      } else {
        updateEnglishForQuestion(question.id, '');
      }

      // Start continuous SpeechRecognition (Mandarin zh-CN or English en-US)
      const SpeechCtor = getSpeechRecognitionCtor();
      asrEndedRef.current = true;
      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.lang = mode === 'en' ? 'en-US' : 'zh-CN';
          rec.continuous = true;
          rec.interimResults = true;
          rec.maxAlternatives = 1;
          asrEndedRef.current = false;

          rec.onresult = (event) => {
            if (activeRunId !== sessionRunRef.current) return;
            let finalAcc = finalTranscriptRef.current;
            let interimAcc = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const res = event.results[i];
              const txt = res[0]?.transcript ?? '';
              if (res.isFinal) {
                finalAcc += mode === 'en' && finalAcc && !finalAcc.endsWith(' ') ? ` ${txt}` : txt;
              } else {
                interimAcc += txt;
              }
            }
            finalTranscriptRef.current = finalAcc;
            interimTranscriptRef.current = interimAcc;
            setInterimText(interimAcc);
            const combined = (finalAcc + interimAcc).trim();
            if (mode === 'en') {
              updateEnglishForQuestion(question.id, combined);
            } else {
              updateAnswerForQuestion(question.id, combined);
            }
          };

          rec.onerror = (ev) => {
            if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
              setMicError('Speech recognition permission was blocked in this browser.');
            }
            asrEndedRef.current = true;
          };

          rec.onend = () => {
            asrEndedRef.current = true;
            // Some browsers restart/stop early during long pauses; restart automatically while recording
            if (isRecordingRef.current && activeRunId === sessionRunRef.current) {
              try {
                asrEndedRef.current = false;
                rec.start();
              } catch {
                asrEndedRef.current = true;
              }
            }
          };

          rec.start();
          recognitionRef.current = rec;
        } catch {
          asrEndedRef.current = true;
          recognitionRef.current = null;
        }
      }

      isRecordingRef.current = true;
      setIsRecording(true);

      // Live microphone meter
      const pcm = new Float32Array(analyser.fftSize);
      levelIntervalRef.current = window.setInterval(() => {
        if (!isRecordingRef.current || activeRunId !== sessionRunRef.current) return;
        analyser.getFloatTimeDomainData(pcm);
        let sumSq = 0;
        for (let i = 0; i < pcm.length; i++) sumSq += pcm[i] * pcm[i];
        const rms = Math.sqrt(sumSq / pcm.length);
        setMicLevel(Math.min(1, rms * 8));
      }, 45);

      // Elapsed seconds counter
      const startedAt = Date.now();
      timerIntervalRef.current = window.setInterval(() => {
        if (!isRecordingRef.current || activeRunId !== sessionRunRef.current) return;
        const secs = Math.floor((Date.now() - startedAt) / 1000);
        setRecordingSeconds(secs);
      }, 250);
    },
    [ensureMicReady, updateAnswerForQuestion, updateEnglishForQuestion]
  );

  const handleStartDirectRecord = async () => {
    if (!currentQuestion) return;
    sessionRunRef.current += 1;
    const activeRunId = sessionRunRef.current;
    stopActiveCapture();
    await beginListeningAndRecording(currentQuestion, activeRunId, 'zh');
  };

  const handleStartEnglishTranslateRecord = async () => {
    if (!currentQuestion) return;
    if (!apiKeyRef.current.trim()) {
      setShowKeyInput(true);
      setVerifyError('Please enter and save your DeepSeek API key above to translate English to Chinese.');
      return;
    }
    sessionRunRef.current += 1;
    const activeRunId = sessionRunRef.current;
    stopActiveCapture();
    await beginListeningAndRecording(currentQuestion, activeRunId, 'en');
  };

  const handleAskThenRecord = async () => {
    if (!currentQuestion) return;
    const ok = await ensureMicReady();
    if (!ok) return;

    sessionRunRef.current += 1;
    const activeRunId = sessionRunRef.current;
    stopActiveCapture();
    setIsWaitingForAsk(true);
    setVerifyError(null);

    let finished = false;
    const proceed = () => {
      if (finished || activeRunId !== sessionRunRef.current) return;
      finished = true;
      setSpeakingTag(null);
      delayTimerRef.current = window.setTimeout(() => {
        if (activeRunId !== sessionRunRef.current) return;
        void beginListeningAndRecording(currentQuestion, activeRunId, 'zh');
      }, 320);
    };

    const safetyMs = Math.max(5500, currentQuestion.questionZh.length * 450);
    delayTimerRef.current = window.setTimeout(proceed, safetyMs);

    speakMandarin({
      text: currentQuestion.questionZh,
      voiceURI: selectedVoiceRef.current,
      rate: speechRateRef.current,
      onStart: () => {
        if (activeRunId === sessionRunRef.current) setSpeakingTag('question');
      },
      onEnd: () => {
        if (delayTimerRef.current !== null) {
          window.clearTimeout(delayTimerRef.current);
          delayTimerRef.current = null;
        }
        proceed();
      },
      onError: () => {
        if (delayTimerRef.current !== null) {
          window.clearTimeout(delayTimerRef.current);
          delayTimerRef.current = null;
        }
        proceed();
      },
    });
  };

  const handleStopRecording = (actionAfterStop: 'verify' | 'translate' | 'none') => {
    const question = currentQuestionRef.current;
    if (!question) return;

    const mode = recordingModeRef.current;
    isRecordingRef.current = false;
    setIsRecording(false);
    setMicLevel(0);
    clearRecordingTimers();

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    mediaRecorderRef.current = null;

    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.onend = () => {
          asrEndedRef.current = true;
        };
        rec.stop();
      } catch {
        asrEndedRef.current = true;
      }
      recognitionRef.current = null;
    }

    const activeRunId = sessionRunRef.current;
    const finalize = () => {
      if (activeRunId !== sessionRunRef.current) return;
      const merged = (finalTranscriptRef.current + interimTranscriptRef.current).trim();
      setInterimText('');
      if (mode === 'en') {
        if (merged) {
          updateEnglishForQuestion(question.id, merged);
        }
        if (actionAfterStop === 'translate') {
          const textToTranslate = merged || (englishByQuestion[question.id] ?? '').trim();
          void translateEnglishAndSpeak(question, textToTranslate);
        }
        return;
      }

      if (merged) {
        updateAnswerForQuestion(question.id, merged);
      }
      if (actionAfterStop === 'verify') {
        const textToCheck = merged || (answersByQuestion[question.id] ?? '').trim();
        void verifyAnswer(question, textToCheck);
      }
    };

    if (!asrEndedRef.current) {
      const waitStarted = performance.now();
      const poll = () => {
        if (activeRunId !== sessionRunRef.current) return;
        if (asrEndedRef.current || performance.now() - waitStarted >= 650) {
          finalize();
          return;
        }
        delayTimerRef.current = window.setTimeout(poll, 50);
      };
      delayTimerRef.current = window.setTimeout(poll, 50);
    } else {
      finalize();
    }
  };

  const goToQuestion = (nextIdx: number) => {
    sessionRunRef.current += 1;
    stopActiveCapture();
    stopMandarinSpeech();
    setSpeakingTag(null);
    setVerifyError(null);
    setMicError(null);
    setInterimText('');
    setRecordingSeconds(0);
    const wrapped = (nextIdx + questions.length) % questions.length;
    setQuestionIndex(wrapped);
  };

  const handleShuffle = () => {
    sessionRunRef.current += 1;
    stopActiveCapture();
    stopMandarinSpeech();
    setSpeakingTag(null);
    setVerifyError(null);
    setMicError(null);
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setQuestionIndex(0);
  };

  if (!currentQuestion) return null;

  const isQuestionCompleted = completedQuestionIds.has(currentQuestion.id);

  return (
    <main className="practice-main" style={{ gap: '18px', paddingTop: '20px' }}>
      {/* Top Bar: Question Selector & Toggles */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <select
            aria-label="Select oral question"
            value={currentQuestion.id}
            onChange={(e) => {
              const id = Number(e.target.value);
              const idx = questions.findIndex((q) => q.id === id);
              if (idx >= 0) goToQuestion(idx);
            }}
            style={selectStyle}
          >
            {questions.map((q, idx) => (
              <option key={q.id} value={q.id}>
                Q{idx + 1} · {q.category}: {q.questionZh.slice(0, 18)}…
              </option>
            ))}
          </select>

          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text)' }}>{questionIndex + 1}</strong> / {questions.length} ·{' '}
            <strong style={{ color: 'var(--correct)' }}>{completedQuestionIds.size}</strong> completed
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
          <button type="button" onClick={() => setShowPinyin((v) => !v)} style={pillStyle(showPinyin)}>
            {showPinyin ? <Eye size={14} /> : <EyeOff size={14} />}
            Pinyin
          </button>
          <button type="button" onClick={() => setShowEnglish((v) => !v)} style={pillStyle(showEnglish)}>
            English
          </button>
          <button type="button" onClick={() => setShowHints((v) => !v)} style={pillStyle(showHints)}>
            <Lightbulb size={14} />
            Hints
          </button>
          <button
            type="button"
            onClick={() => setAutoAsk((v) => !v)}
            style={pillStyle(autoAsk)}
            title="Automatically read the question aloud when switching questions"
          >
            <Volume2 size={14} />
            Auto-ask
          </button>
          <button
            type="button"
            onClick={() => setShowKeyInput((v) => !v)}
            style={pillStyle(Boolean(apiKey.trim()))}
            title="Configure DeepSeek API key"
          >
            <KeyRound size={14} />
            {apiKey.trim() ? 'API Key Ready' : 'Set API Key'}
          </button>

          <button type="button" onClick={() => goToQuestion(questionIndex - 1)} style={navBtnStyle}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" onClick={handleShuffle} style={navBtnStyle} title="Shuffle questions">
            <Shuffle size={14} /> Shuffle
          </button>
          <button type="button" onClick={() => goToQuestion(questionIndex + 1)} style={navBtnStyle}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Collapsible DeepSeek API Key Card */}
      {showKeyInput && (
        <section
          className="story-passage-card"
          style={{
            background: 'var(--surface-muted)',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.92rem' }}>
              <KeyRound size={16} color="var(--accent)" />
              DeepSeek API Key (saved locally in your browser &amp; shared with Writing)
            </div>
            {apiKey && (
              <button
                type="button"
                onClick={() => saveApiKey('')}
                style={{
                  ...navBtnStyle,
                  color: 'var(--wrong)',
                  borderColor: 'var(--wrong)',
                  fontSize: '0.78rem',
                  padding: '4px 9px',
                }}
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <input
              type={revealKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              placeholder="sk-..."
              style={{
                flex: '1 1 260px',
                padding: '9px 12px',
                borderRadius: '10px',
                border: '1.5px solid var(--border-strong)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
            <button type="button" onClick={() => setRevealKey((v) => !v)} style={navBtnStyle}>
              {revealKey ? <EyeOff size={14} /> : <Eye size={14} />}
              {revealKey ? 'Hide' : 'Show'}
            </button>
            {apiKey.trim() && (
              <button
                type="button"
                onClick={() => setShowKeyInput(false)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '9px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                }}
              >
                Done
              </button>
            )}
          </div>
        </section>
      )}

      {/* Question Card */}
      <section className="story-passage-card" style={{ gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 11px',
                borderRadius: '999px',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <MessageCircleQuestion size={14} />
              {currentQuestion.category}
            </span>
            {isQuestionCompleted && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'var(--correct-bg)',
                  color: 'var(--correct)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={13} /> Answered
              </span>
            )}
          </div>

          <SpeakerButton
            isSpeaking={speakingTag === 'question'}
            onClick={() => handleSpeakText(currentQuestion.questionZh, 'question')}
            size="md"
            title="Hear the question aloud"
          />
        </div>

        <div className="zh" style={{ fontSize: 'clamp(1.28rem, 2.5vw, 1.55rem)', fontWeight: 700, lineHeight: 1.55 }}>
          {currentQuestion.questionZh}
        </div>

        {showPinyin && (
          <div style={{ fontSize: '0.95rem', color: 'var(--accent)', fontWeight: 500, lineHeight: 1.5 }}>
            {currentQuestion.questionPinyin}
          </div>
        )}

        {showEnglish && (
          <div style={{ fontSize: '0.92rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            {currentQuestion.questionEn}
          </div>
        )}

        {showHints && currentQuestion.hintWords.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
            {currentQuestion.hintWords.map((w) => (
              <span
                key={w.zh}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 10px',
                  borderRadius: '10px',
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                  fontSize: '0.82rem',
                }}
              >
                <strong className="zh" style={{ fontSize: '0.94rem' }}>{w.zh}</strong>
                {showPinyin && <span style={{ color: 'var(--accent)' }}>{w.pinyin}</span>}
                <span style={{ color: 'var(--text-muted)' }}>· {w.en}</span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Microphone Listening & Recording Card */}
      <section
        className="story-passage-card"
        style={{
          gap: '14px',
          borderColor: isRecording ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '999px',
                background: isRecording || isWaitingForAsk ? 'var(--accent-soft)' : 'var(--surface-muted)',
                color: isRecording || isWaitingForAsk ? 'var(--accent)' : 'var(--text-muted)',
                border: `1px solid ${isRecording || isWaitingForAsk ? 'var(--accent)' : 'var(--border)'}`,
                fontSize: '0.82rem',
                fontWeight: 600,
              }}
            >
              {isWaitingForAsk ? (
                <>
                  <Volume2 size={14} /> Asking question — get ready to answer…
                </>
              ) : isRecording ? (
                <>
                  <Mic size={14} />{' '}
                  {recordingMode === 'en'
                    ? `Listening in English (${formatDuration(recordingSeconds)})`
                    : `Listening & recording (${formatDuration(recordingSeconds)})`}
                </>
              ) : currentAudioUrl ? (
                <>
                  <CheckCircle2 size={14} color="var(--correct)" /> Recording captured — review or verify below
                </>
              ) : (
                <>
                  <Mic size={14} /> Ready to record your spoken Chinese answer
                </>
              )}
            </span>
          </div>

          {!asrSupported && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MicOff size={13} /> Speech-to-Text unavailable in this browser (audio still records; type transcript below)
            </span>
          )}
        </div>

        {/* Live Microphone Level Bar */}
        {isRecording && (
          <div
            aria-label="Microphone volume level"
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '999px',
              background: 'var(--surface-muted)',
              overflow: 'hidden',
              border: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                width: `${Math.max(5, Math.round(micLevel * 100))}%`,
                height: '100%',
                background: 'var(--accent)',
                transition: 'width 45ms linear',
              }}
            />
          </div>
        )}

        {/* Primary Recording Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          {!isRecording && !isWaitingForAsk ? (
            <>
              <button
                type="button"
                onClick={() => void handleAskThenRecord()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 20px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(200, 62, 55, 0.25)',
                }}
              >
                <Volume2 size={17} /> Ask &amp; Record Answer
              </button>

              <button
                type="button"
                onClick={() => void handleStartDirectRecord()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '10px 18px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                <Mic size={16} /> Record Now
              </button>

              <button
                type="button"
                onClick={() => void handleStartEnglishTranslateRecord()}
                title="Speak in English when you don't know how to say it in Chinese — translates to Simplified Chinese and reads it aloud"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '10px 18px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--accent)',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                <Languages size={16} /> Speak English → 中文
              </button>
            </>
          ) : isWaitingForAsk ? (
            <button
              type="button"
              onClick={() => {
                sessionRunRef.current += 1;
                stopMandarinSpeech();
                stopActiveCapture();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 18px',
                borderRadius: '999px',
                border: '1.5px solid var(--wrong)',
                background: 'var(--wrong-bg)',
                color: 'var(--wrong)',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <Square size={14} fill="currentColor" /> Cancel
            </button>
          ) : recordingMode === 'en' ? (
            <>
              <button
                type="button"
                onClick={() => handleStopRecording('translate')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 20px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                <Square size={14} fill="currentColor" /> Stop &amp; Translate to 中文
              </button>

              <button
                type="button"
                onClick={() => handleStopRecording('none')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                <Square size={13} /> Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleStopRecording('verify')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '11px 20px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'var(--correct)',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                }}
              >
                <Square size={14} fill="currentColor" /> Stop &amp; Verify Answer
              </button>

              <button
                type="button"
                onClick={() => handleStopRecording('none')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '10px 16px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                }}
              >
                <Square size={13} /> Stop Only
              </button>
            </>
          )}
        </div>

        {/* English-to-Simplified-Chinese Speech Helper */}
        {((isRecording && recordingMode === 'en') ||
          isTranslating ||
          Boolean(currentEnglish.trim()) ||
          Boolean(currentTranslation)) && (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '12px',
              background: 'var(--surface-muted)',
              border: '1.5px solid var(--accent)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)' }}>
                <Languages size={15} />
                English → Simplified Chinese Helper
              </span>
              {isTranslating && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Loader2 size={14} className="spin" /> Translating &amp; generating voice…
                </span>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                lang="en"
                value={currentEnglish}
                readOnly={isRecording && recordingMode === 'en'}
                onChange={(e) => updateEnglishForQuestion(currentQuestion.id, e.target.value)}
                placeholder="Speak in English (or type English here)…"
                style={{
                  flex: '1 1 240px',
                  padding: '8px 11px',
                  borderRadius: '9px',
                  border: '1px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontSize: '0.88rem',
                  outline: 'none',
                }}
              />
              {!(isRecording && recordingMode === 'en') && (
                <button
                  type="button"
                  disabled={isTranslating || !currentEnglish.trim()}
                  onClick={() => void translateEnglishAndSpeak(currentQuestion, currentEnglish)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '9px',
                    border: 'none',
                    background: isTranslating || !currentEnglish.trim() ? 'var(--border-strong)' : 'var(--accent)',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                    cursor: isTranslating || !currentEnglish.trim() ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Volume2 size={14} /> Translate &amp; Speak
                </button>
              )}
            </div>

            {currentTranslation && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div className="zh" style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.55 }}>
                    {currentTranslation.simplifiedZh}
                  </div>
                  <SpeakerButton
                    isSpeaking={speakingTag === 'translation'}
                    onClick={() => handleSpeakText(currentTranslation.simplifiedZh, 'translation')}
                    size="md"
                    title="Hear the Simplified Chinese translation"
                  />
                </div>
                {currentTranslation.pinyin && (
                  <div style={{ fontSize: '0.86rem', color: 'var(--accent)', fontWeight: 500 }}>
                    {currentTranslation.pinyin}
                  </div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '2px' }}>
                  {currentTranslation.tip ? (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', flex: '1 1 200px' }}>
                      {currentTranslation.tip}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      updateAnswerForQuestion(currentQuestion.id, currentTranslation.simplifiedZh);
                      setVerifyError(null);
                    }}
                    style={navBtnStyle}
                    title="Copy this Chinese sentence into your answer box below"
                  >
                    Use as My Answer
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recorded Audio Playback */}
        {currentAudioUrl && !isRecording && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              borderRadius: '12px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
            }}
          >
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Your Recording:
            </span>
            <audio controls src={currentAudioUrl} style={{ height: '34px', flex: '1 1 240px' }} />
          </div>
        )}

        {/* Spoken Transcript (live + editable) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="oral-transcript-box"
            style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}
          >
            Spoken Chinese Transcript {interimText ? '(listening…)' : '(you can edit if speech-to-text misheard a character)'}
          </label>
          <textarea
            id="oral-transcript-box"
            lang="zh-CN"
            rows={3}
            value={currentAnswer}
            onChange={(e) => updateAnswerForQuestion(currentQuestion.id, e.target.value)}
            placeholder="Speak into your microphone — your Mandarin answer will appear here…"
            className="zh writing-textarea"
            readOnly={isRecording}
          />
        </div>

        {/* Verify / Clear Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {currentAnswer.trim() && !isRecording && (
              <button
                type="button"
                onClick={() => {
                  updateAnswerForQuestion(currentQuestion.id, '');
                  setVerifyError(null);
                }}
                style={navBtnStyle}
              >
                <RotateCcw size={14} /> Clear Text
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={isRecording || isVerifying || !currentAnswer.trim()}
            onClick={() => void verifyAnswer(currentQuestion, currentAnswer)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background:
                isRecording || isVerifying || !currentAnswer.trim()
                  ? 'var(--border-strong)'
                  : 'var(--accent)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor:
                isRecording || isVerifying || !currentAnswer.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            {isVerifying ? (
              <>
                <Loader2 size={16} className="spin" /> Verifying with DeepSeek…
              </>
            ) : (
              <>
                <Sparkles size={16} /> Verify &amp; Get Suggestions
              </>
            )}
          </button>
        </div>

        {(micError || verifyError) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'var(--wrong-bg)',
              border: '1px solid var(--wrong)',
              color: 'var(--wrong)',
              fontSize: '0.88rem',
              fontWeight: 500,
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{micError || verifyError}</span>
          </div>
        )}
      </section>

      {/* DeepSeek AI Feedback & Suggestions Card */}
      {currentFeedback && (
        <section
          className="story-passage-card"
          style={{
            borderColor: currentFeedback.answeredQuestion ? 'var(--correct)' : 'var(--accent)',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {currentFeedback.answeredQuestion ? (
                <CheckCircle2 size={20} color="var(--correct)" />
              ) : (
                <Sparkles size={20} color="var(--accent)" />
              )}
              <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
                Oral Verification &amp; Suggestions
              </h3>
            </div>

            {currentFeedback.score > 0 && (
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  background: currentFeedback.score >= 75 ? 'var(--correct-bg)' : 'var(--accent-soft)',
                  color: currentFeedback.score >= 75 ? 'var(--correct)' : 'var(--accent)',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                }}
              >
                {currentFeedback.score} / 100 · {currentFeedback.levelAssessment}
              </span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>{currentFeedback.summary}</p>

          {currentFeedback.strengths.length > 0 && (
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--correct)', marginBottom: '6px' }}>
                What Worked Well
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {currentFeedback.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {currentFeedback.suggestions.length > 0 && (
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' }}>
                Suggestions for Your Answer
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {currentFeedback.suggestions.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'var(--surface-muted)',
                      border: '1px solid var(--border)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <div className="zh" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                      {item.original && (
                        <>
                          <span style={{ color: 'var(--wrong)', textDecoration: 'line-through' }}>
                            {item.original}
                          </span>
                          <span>→</span>
                        </>
                      )}
                      <strong style={{ color: 'var(--correct)' }}>{item.better}</strong>
                      {item.pinyin && (
                        <span style={{ color: 'var(--accent)', fontSize: '0.82rem' }}>({item.pinyin})</span>
                      )}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>{item.explanation}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentFeedback.naturalReplyZh && (
            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--correct-bg)',
                border: '1px solid var(--correct)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--correct)' }}>
                  Suggested Natural Spoken Answer (HSK 4)
                </span>
                <SpeakerButton
                  isSpeaking={speakingTag === 'natural'}
                  onClick={() => handleSpeakText(currentFeedback.naturalReplyZh, 'natural')}
                  size="md"
                  title="Listen to the natural spoken answer"
                />
              </div>
              <div className="zh" style={{ fontSize: '1.05rem', lineHeight: 1.7 }}>
                {currentFeedback.naturalReplyZh}
              </div>
              {currentFeedback.naturalReplyPinyin && (
                <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: 1.5 }}>
                  {currentFeedback.naturalReplyPinyin}
                </div>
              )}
            </div>
          )}

          {currentFeedback.followUpQuestionZh && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--accent)' }}>Follow-up question to think about:</strong>{' '}
                <span className="zh">{currentFeedback.followUpQuestionZh}</span>
              </div>
              <SpeakerButton
                isSpeaking={speakingTag === 'followup'}
                onClick={() => handleSpeakText(currentFeedback.followUpQuestionZh, 'followup')}
                size="md"
                title="Hear follow-up question"
              />
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            {currentFeedback.nextTip ? (
              <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', flex: '1 1 260px' }}>
                <strong>Speaking Tip:</strong> {currentFeedback.nextTip}
              </div>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => goToQuestion(questionIndex + 1)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--correct)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              Next Question <ChevronRight size={16} />
            </button>
          </div>
        </section>
      )}
    </main>
  );
};

function pillStyle(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 11px',
    borderRadius: '8px',
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-soft)' : 'var(--surface)',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    fontSize: '0.8rem',
    fontWeight: 500,
    cursor: 'pointer',
  };
}

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '0.82rem',
  fontWeight: 500,
  cursor: 'pointer',
  maxWidth: '280px',
};

const navBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: '6px 11px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '0.82rem',
  fontWeight: 500,
  cursor: 'pointer',
};
