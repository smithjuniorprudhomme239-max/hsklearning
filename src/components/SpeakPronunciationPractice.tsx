import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Repeat,
  RotateCcw,
  Shuffle,
  Square,
  Volume2,
} from 'lucide-react';
import hsk4VocabRaw from '../data/hsk4Vocab.json';
import { HskVocabWord } from '../types/hsk';
import { chunkVocabIntoSets } from '../utils/vocabMatching';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';
import {
  detectPitchYIN,
  evaluatePronunciationAttempt,
  getExpectedToneContourPoints,
  parsePinyinVariants,
  PitchFrame,
  PronunciationEvaluation,
  toneLabel,
} from '../utils/pronunciationAnalyzer';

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

const hsk4Vocab = hsk4VocabRaw as HskVocabWord[];
const hsk4Sets = chunkVocabIntoSets(hsk4Vocab, 20);

// Curated starter deck covering all 4 tones, tone pairs, and classic HSK 4 words
const TONE_WARMUP_WORDS: HskVocabWord[] = [
  { id: 90001, simplified: '妈', traditional: '媽', pinyin: 'mā', meanings: ['mom (1st tone — high & flat)'], pos: ['noun'], frequency: 0 },
  { id: 90002, simplified: '麻', traditional: '麻', pinyin: 'má', meanings: ['hemp / numb (2nd tone — rising)'], pos: ['noun'], frequency: 0 },
  { id: 90003, simplified: '马', traditional: '馬', pinyin: 'mǎ', meanings: ['horse (3rd tone — low / dipping)'], pos: ['noun'], frequency: 0 },
  { id: 90004, simplified: '骂', traditional: '罵', pinyin: 'mà', meanings: ['to scold (4th tone — sharp falling)'], pos: ['verb'], frequency: 0 },
  ...['安排', '诚实', '保护', '道歉', '标准', '表扬', '出差', '原来', '理解', '放弃', '改变', '打招呼']
    .map((zh) => hsk4Vocab.find((w) => w.simplified === zh))
    .filter((w): w is HskVocabWord => Boolean(w)),
];

type DeckId = 'warmup' | 'all' | `set-${number}`;
type LoopPhase = 'idle' | 'speaking' | 'listening' | 'checking' | 'rep-passed' | 'retry' | 'passed';
const FIVE_TIMES_TARGET = 5;

interface SpeakPronunciationPracticeProps {
  selectedVoiceURI: string;
  speechRate: number;
  completedWordIds: Set<number>;
  onMarkWordComplete: (wordId: number) => void;
}

export const SpeakPronunciationPractice: React.FC<SpeakPronunciationPracticeProps> = ({
  selectedVoiceURI,
  speechRate,
  completedWordIds,
  onMarkWordComplete,
}) => {
  const [deckId, setDeckId] = useState<DeckId>('warmup');
  const [deckWords, setDeckWords] = useState<HskVocabWord[]>(TONE_WARMUP_WORDS);
  const [wordIndex, setWordIndex] = useState(0);

  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [autoLoop, setAutoLoop] = useState(true);
  const [fiveTimesMode, setFiveTimesMode] = useState(false);
  const [streakCount, setStreakCount] = useState(0);
  const [streakResetNotice, setStreakResetNotice] = useState(false);

  const [phase, setPhase] = useState<LoopPhase>('idle');
  const [isLoopActive, setIsLoopActive] = useState(false);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const [sessionPassedCount, setSessionPassedCount] = useState(0);
  const [lastResult, setLastResult] = useState<PronunciationEvaluation | null>(null);

  const asrSupported = useMemo(() => getSpeechRecognitionCtor() !== null, []);

  const currentWord = deckWords[wordIndex] ?? deckWords[0];
  const parsedSyllables = useMemo(
    () => (currentWord ? parsePinyinVariants(currentWord.pinyin)[0] ?? [] : []),
    [currentWord]
  );

  // Refs for stable loop control without stale closures
  const runIdRef = useRef(0);
  const isLoopActiveRef = useRef(false);
  const autoLoopRef = useRef(autoLoop);
  const fiveTimesModeRef = useRef(fiveTimesMode);
  const streakCountRef = useRef(streakCount);
  const wordIndexRef = useRef(wordIndex);
  const speechRateRef = useRef(speechRate);
  const voiceURIRef = useRef(selectedVoiceURI);
  const currentWordRef = useRef(currentWord);
  const baselineHzRef = useRef<number | null>(null);

  autoLoopRef.current = autoLoop;
  fiveTimesModeRef.current = fiveTimesMode;
  streakCountRef.current = streakCount;
  wordIndexRef.current = wordIndex;
  speechRateRef.current = speechRate;
  voiceURIRef.current = selectedVoiceURI;
  currentWordRef.current = currentWord;

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const framesRef = useRef<PitchFrame[]>([]);
  const transcriptsRef = useRef<string[]>([]);
  const asrEndedRef = useRef<boolean>(true);
  const asrUsableRef = useRef<boolean>(asrSupported);

  const phaseTimerRef = useRef<number | null>(null);
  const captureIntervalRef = useRef<number | null>(null);

  const clearTimersAndCapture = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (captureIntervalRef.current !== null) {
      window.clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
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
    setMicLevel(0);
  }, []);

  const releaseMicrophone = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const stopSession = useCallback(
    (resetToIdle = true) => {
      runIdRef.current += 1;
      isLoopActiveRef.current = false;
      setIsLoopActive(false);
      clearTimersAndCapture();
      stopMandarinSpeech();
      setIsSpeakingAudio(false);
      if (resetToIdle) {
        setPhase('idle');
      }
    },
    [clearTimersAndCapture]
  );

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      isLoopActiveRef.current = false;
      clearTimersAndCapture();
      stopMandarinSpeech();
      releaseMicrophone();
    };
  }, [clearTimersAndCapture, releaseMicrophone]);

  const ensureMicrophoneReady = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone capture is not supported in this browser.');
      return false;
    }

    try {
      if (!mediaStreamRef.current) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: false,
          },
        });
        mediaStreamRef.current = stream;
      }

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(mediaStreamRef.current);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.15;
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

  // Forward-declared ref so runWordCycle -> evaluate -> replay / advance can call cleanly
  const startWordCycleRef = useRef<(wordOverride?: HskVocabWord) => void>(() => {});
  const advanceWordRef = useRef<(delta: number, keepLooping: boolean) => void>(() => {});

  const finalizeListeningAndEvaluate = useCallback(
    (activeRunId: number) => {
      if (activeRunId !== runIdRef.current) return;

      if (captureIntervalRef.current !== null) {
        window.clearInterval(captureIntervalRef.current);
        captureIntervalRef.current = null;
      }
      setMicLevel(0);
      setPhase('checking');

      if (recognitionRef.current && !asrEndedRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          asrEndedRef.current = true;
        }
      }

      const runEvaluation = () => {
        if (activeRunId !== runIdRef.current) return;
        const target = currentWordRef.current;
        if (!target) return;

        const evaluation = evaluatePronunciationAttempt({
          word: target,
          frames: framesRef.current,
          transcripts: transcriptsRef.current,
          asrAvailable: asrUsableRef.current,
          speakerBaselineHz: baselineHzRef.current,
        });

        if (evaluation.updatedBaselineHz !== null) {
          baselineHzRef.current = evaluation.updatedBaselineHz;
        }

        setLastResult(evaluation);
        setAttemptCount((n) => n + 1);

        if (evaluation.passed) {
          setStreakResetNotice(false);
          const targetReps = fiveTimesModeRef.current ? FIVE_TIMES_TARGET : 1;
          const nextStreak = streakCountRef.current + 1;
          streakCountRef.current = nextStreak;
          setStreakCount(nextStreak);

          if (nextStreak < targetReps) {
            setPhase('rep-passed');
            phaseTimerRef.current = window.setTimeout(() => {
              if (activeRunId !== runIdRef.current) return;
              isLoopActiveRef.current = true;
              setIsLoopActive(true);
              startWordCycleRef.current();
            }, 980);
            return;
          }

          setPhase('passed');
          setSessionPassedCount((c) => c + 1);
          if (target.id < 90000) {
            onMarkWordComplete(target.id);
          }

          phaseTimerRef.current = window.setTimeout(() => {
            if (activeRunId !== runIdRef.current) return;
            advanceWordRef.current(1, true);
          }, 1250);
          return;
        }

        // Did NOT pass: reset consecutive streak in 5x mode, show feedback, and replay if autoLoop is enabled
        const hadStreak = fiveTimesModeRef.current && streakCountRef.current > 0;
        if (streakCountRef.current !== 0) {
          streakCountRef.current = 0;
          setStreakCount(0);
        }
        setStreakResetNotice(hadStreak);
        setPhase('retry');
        if (isLoopActiveRef.current && autoLoopRef.current) {
          phaseTimerRef.current = window.setTimeout(() => {
            if (activeRunId !== runIdRef.current || !isLoopActiveRef.current) return;
            startWordCycleRef.current();
          }, 1350);
        } else {
          isLoopActiveRef.current = false;
          setIsLoopActive(false);
        }
      };

      // Give Web Speech API a brief moment to flush its final transcript after stop()
      if (recognitionRef.current && !asrEndedRef.current) {
        const waitStarted = performance.now();
        const pollAsr = () => {
          if (activeRunId !== runIdRef.current) return;
          if (asrEndedRef.current || performance.now() - waitStarted >= 650) {
            recognitionRef.current = null;
            runEvaluation();
            return;
          }
          phaseTimerRef.current = window.setTimeout(pollAsr, 50);
        };
        phaseTimerRef.current = window.setTimeout(pollAsr, 50);
      } else {
        recognitionRef.current = null;
        runEvaluation();
      }
    },
    [onMarkWordComplete]
  );

  const startListeningPhase = useCallback(
    (activeRunId: number) => {
      if (activeRunId !== runIdRef.current || !isLoopActiveRef.current) return;
      const analyser = analyserRef.current;
      const audioCtx = audioCtxRef.current;
      if (!analyser || !audioCtx) {
        stopSession(true);
        return;
      }

      setPhase('listening');
      framesRef.current = [];
      transcriptsRef.current = [];
      asrEndedRef.current = true;

      // Start SpeechRecognition alongside acoustic pitch capture
      const SpeechCtor = getSpeechRecognitionCtor();
      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.lang = 'zh-CN';
          rec.continuous = false;
          rec.interimResults = false;
          rec.maxAlternatives = 5;
          asrEndedRef.current = false;

          rec.onresult = (event) => {
            const collected: string[] = [];
            for (let i = 0; i < event.results.length; i++) {
              const res = event.results[i];
              for (let j = 0; j < res.length; j++) {
                const txt = res[j]?.transcript?.trim();
                if (txt && !collected.includes(txt)) {
                  collected.push(txt);
                }
              }
            }
            transcriptsRef.current = collected;
          };

          rec.onerror = (ev) => {
            if (
              ev.error === 'network' ||
              ev.error === 'service-not-allowed' ||
              ev.error === 'not-allowed'
            ) {
              asrUsableRef.current = false;
            }
            asrEndedRef.current = true;
          };

          rec.onend = () => {
            asrEndedRef.current = true;
          };

          rec.start();
          recognitionRef.current = rec;
        } catch {
          asrUsableRef.current = false;
          asrEndedRef.current = true;
          recognitionRef.current = null;
        }
      }

      const pcmBuf = new Float32Array(analyser.fftSize);
      const startTime = performance.now();
      let speechStartedAt: number | null = null;
      let lastSpeechAt: number | null = null;

      const VOICE_RMS_THRESHOLD = 0.022;
      const NO_SPEECH_TIMEOUT_MS = 4200;
      const TRAILING_SILENCE_MS = 750;
      const MIN_SPEECH_MS = 280;
      const MAX_UTTERANCE_MS = 2800;

      captureIntervalRef.current = window.setInterval(() => {
        if (activeRunId !== runIdRef.current || !isLoopActiveRef.current) return;

        analyser.getFloatTimeDomainData(pcmBuf);
        const now = performance.now();
        const { rms, f0 } = detectPitchYIN(pcmBuf, audioCtx.sampleRate);

        framesRef.current.push({
          timeMs: now - startTime,
          rms,
          f0,
        });

        // Smooth visual mic level [0..1]
        const visualLevel = Math.min(1, rms * 8.5);
        setMicLevel(visualLevel);

        if (rms >= VOICE_RMS_THRESHOLD || f0 !== null) {
          if (speechStartedAt === null) {
            speechStartedAt = now;
          }
          lastSpeechAt = now;
        }

        if (speechStartedAt === null) {
          if (now - startTime >= NO_SPEECH_TIMEOUT_MS) {
            finalizeListeningAndEvaluate(activeRunId);
          }
          return;
        }

        const spokenMs = now - speechStartedAt;
        const silentMs = lastSpeechAt !== null ? now - lastSpeechAt : 0;

        if (
          (spokenMs >= MIN_SPEECH_MS && silentMs >= TRAILING_SILENCE_MS) ||
          spokenMs >= MAX_UTTERANCE_MS
        ) {
          finalizeListeningAndEvaluate(activeRunId);
        }
      }, 22);
    },
    [finalizeListeningAndEvaluate, stopSession]
  );

  const startWordCycle = useCallback(
    (wordOverride?: HskVocabWord) => {
      const target = wordOverride ?? currentWordRef.current;
      if (!target) return;

      runIdRef.current += 1;
      const activeRunId = runIdRef.current;
      clearTimersAndCapture();

      setPhase('speaking');
      setIsSpeakingAudio(true);

      // Safety guard in case speechSynthesis onEnd fails to fire in the browser
      let speechFinished = false;
      const safetyTimeoutMs = Math.max(4500, target.simplified.length * 1400);
      const safetyTimer = window.setTimeout(() => {
        if (speechFinished || activeRunId !== runIdRef.current) return;
        speechFinished = true;
        setIsSpeakingAudio(false);
        if (isLoopActiveRef.current) {
          startListeningPhase(activeRunId);
        } else {
          setPhase('idle');
        }
      }, safetyTimeoutMs);

      speakMandarin({
        text: target.simplified,
        voiceURI: voiceURIRef.current,
        rate: speechRateRef.current,
        onStart: () => {
          if (activeRunId === runIdRef.current) {
            setIsSpeakingAudio(true);
          }
        },
        onEnd: () => {
          if (speechFinished) return;
          speechFinished = true;
          window.clearTimeout(safetyTimer);
          if (activeRunId !== runIdRef.current) return;
          setIsSpeakingAudio(false);
          if (!isLoopActiveRef.current) {
            setPhase('idle');
            return;
          }
          // Brief echo-decay guard so speaker audio never triggers mic detection
          phaseTimerRef.current = window.setTimeout(() => {
            startListeningPhase(activeRunId);
          }, 320);
        },
        onError: () => {
          if (speechFinished) return;
          speechFinished = true;
          window.clearTimeout(safetyTimer);
          if (activeRunId !== runIdRef.current) return;
          setIsSpeakingAudio(false);
          if (isLoopActiveRef.current) {
            phaseTimerRef.current = window.setTimeout(() => {
              startListeningPhase(activeRunId);
            }, 200);
          } else {
            setPhase('idle');
          }
        },
      });
    },
    [clearTimersAndCapture, startListeningPhase]
  );

  startWordCycleRef.current = startWordCycle;

  const startPracticeLoop = useCallback(async () => {
    const ok = await ensureMicrophoneReady();
    if (!ok) return;

    isLoopActiveRef.current = true;
    setIsLoopActive(true);
    setLastResult(null);
    startWordCycle();
  }, [ensureMicrophoneReady, startWordCycle]);

  const advanceWord = useCallback(
    (delta: number, keepLooping = isLoopActiveRef.current) => {
      runIdRef.current += 1;
      clearTimersAndCapture();
      stopMandarinSpeech();
      setIsSpeakingAudio(false);
      setLastResult(null);
      setAttemptCount(0);
      streakCountRef.current = 0;
      setStreakCount(0);
      setStreakResetNotice(false);

      const nextIdx = (wordIndexRef.current + delta + deckWords.length) % deckWords.length;
      const nextWord = deckWords[nextIdx];
      wordIndexRef.current = nextIdx;
      setWordIndex(nextIdx);
      currentWordRef.current = nextWord;

      if (keepLooping) {
        isLoopActiveRef.current = true;
        setIsLoopActive(true);
        startWordCycle(nextWord);
      } else {
        isLoopActiveRef.current = false;
        setIsLoopActive(false);
        setPhase('idle');
      }
    },
    [clearTimersAndCapture, deckWords, startWordCycle]
  );

  advanceWordRef.current = advanceWord;

  const handleToggleFiveTimes = () => {
    const next = !fiveTimesModeRef.current;
    fiveTimesModeRef.current = next;
    setFiveTimesMode(next);
    streakCountRef.current = 0;
    setStreakCount(0);
    setStreakResetNotice(false);
  };

  const handleDeckChange = (nextDeckId: DeckId) => {
    stopSession(true);
    setDeckId(nextDeckId);
    setLastResult(null);
    setAttemptCount(0);
    streakCountRef.current = 0;
    setStreakCount(0);
    setStreakResetNotice(false);
    wordIndexRef.current = 0;
    setWordIndex(0);

    if (nextDeckId === 'warmup') {
      setDeckWords(TONE_WARMUP_WORDS);
    } else if (nextDeckId === 'all') {
      setDeckWords(hsk4Vocab);
    } else {
      const setNum = Number(nextDeckId.replace('set-', ''));
      const found = hsk4Sets[setNum - 1];
      setDeckWords(found ? found.words : hsk4Vocab);
    }
  };

  const handleShuffle = () => {
    const wasLooping = isLoopActiveRef.current;
    stopSession(false);
    const shuffled = [...deckWords].sort(() => Math.random() - 0.5);
    setDeckWords(shuffled);
    wordIndexRef.current = 0;
    setWordIndex(0);
    setLastResult(null);
    setAttemptCount(0);
    streakCountRef.current = 0;
    setStreakCount(0);
    setStreakResetNotice(false);
    currentWordRef.current = shuffled[0];
    if (wasLooping && shuffled[0]) {
      isLoopActiveRef.current = true;
      setIsLoopActive(true);
      startWordCycle(shuffled[0]);
    } else {
      setPhase('idle');
    }
  };

  const handleManualSpeak = () => {
    if (!currentWord) return;
    if (isLoopActiveRef.current) {
      // Restart current cycle cleanly to replay the word now
      startWordCycle(currentWord);
      return;
    }
    if (isSpeakingAudio) {
      stopMandarinSpeech();
      setIsSpeakingAudio(false);
      return;
    }
    speakMandarin({
      text: currentWord.simplified,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setIsSpeakingAudio(true),
      onEnd: () => setIsSpeakingAudio(false),
      onError: () => setIsSpeakingAudio(false),
    });
  };

  if (!currentWord) return null;

  return (
    <main className="practice-main" style={{ gap: '20px', paddingTop: '20px' }}>
      {/* Top Controls & Deck Selector */}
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
            aria-label="Practice word deck"
            value={deckId}
            onChange={(e) => handleDeckChange(e.target.value as DeckId)}
            style={selectStyle}
          >
            <option value="warmup">Tone Warm-up ({TONE_WARMUP_WORDS.length} words)</option>
            <option value="all">All HSK 4 Words ({hsk4Vocab.length})</option>
            {hsk4Sets.map((s) => (
              <option key={s.setNumber} value={`set-${s.setNumber}`}>
                Set {s.setNumber} (Words {s.startIndex}–{s.endIndex})
              </option>
            ))}
          </select>

          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Word <strong style={{ color: 'var(--text)' }}>{wordIndex + 1}</strong> of {deckWords.length} ·{' '}
            <strong style={{ color: 'var(--correct)' }}>{sessionPassedCount}</strong> passed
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
          <button
            type="button"
            onClick={() => setAutoLoop((v) => !v)}
            style={pillStyle(autoLoop)}
            title="Keep repeating the word until pronunciation and tones match"
          >
            <Repeat size={14} />
            Auto-loop
          </button>
          <button
            type="button"
            onClick={handleToggleFiveTimes}
            aria-pressed={fiveTimesMode}
            style={{
              ...pillStyle(fiveTimesMode),
              fontWeight: 700,
            }}
            title="Practice each word 5 times in a row before automatically moving to the next word"
          >
            5x
          </button>

          <button type="button" onClick={() => advanceWord(-1)} style={navBtnStyle} title="Previous word">
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" onClick={handleShuffle} style={navBtnStyle} title="Shuffle words">
            <Shuffle size={14} /> Shuffle
          </button>
          <button type="button" onClick={() => advanceWord(1)} style={navBtnStyle} title="Next word">
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Main Speaking Practice Card */}
      <section
        className="story-passage-card"
        style={{
          alignItems: 'center',
          textAlign: 'center',
          padding: '28px clamp(16px, 3vw, 34px)',
          gap: '20px',
          borderColor:
            phase === 'passed' || phase === 'rep-passed'
              ? 'var(--correct)'
              : phase === 'listening'
                ? 'var(--accent)'
                : 'var(--border)',
          transition: 'border-color 0.2s ease',
        }}
      >
        {/* Status Banner */}
        <PhaseBanner
          phase={phase}
          micLevel={micLevel}
          attemptCount={attemptCount}
          fiveTimesMode={fiveTimesMode}
          streakCount={streakCount}
          streakResetNotice={streakResetNotice}
          isWordAlreadyCompleted={currentWord.id < 90000 && completedWordIds.has(currentWord.id)}
        />

        {/* 5x Streak Progress Indicator */}
        {fiveTimesMode && (
          <div
            aria-label={`5x streak progress: ${streakCount} of ${FIVE_TIMES_TARGET}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: '999px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
            }}
          >
            <span style={{ color: 'var(--text)' }}>5x in a row</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              {Array.from({ length: FIVE_TIMES_TARGET }).map((_, i) => {
                const filled = i < streakCount;
                return (
                  <span
                    key={i}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      background: filled ? 'var(--correct)' : 'var(--surface)',
                      color: filled ? '#fff' : 'var(--text-muted)',
                      border: `1.5px solid ${filled ? 'var(--correct)' : 'var(--border-strong)'}`,
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {filled ? <Check size={12} strokeWidth={3} /> : i + 1}
                  </span>
                );
              })}
            </div>
            <span style={{ color: streakCount > 0 ? 'var(--correct)' : 'var(--text-muted)' }}>
              {streakCount}/{FIVE_TIMES_TARGET}
            </span>
          </div>
        )}

        {/* Target Word + Speaker */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '18px',
            flexWrap: 'wrap',
          }}
        >
          {(phase === 'passed' || phase === 'rep-passed') && (
            <div
              aria-label="Pronunciation passed"
              style={{
                width: 48,
                height: 48,
                borderRadius: '999px',
                background: 'var(--correct)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(31, 122, 76, 0.28)',
                flexShrink: 0,
              }}
            >
              <Check size={28} strokeWidth={3} />
            </div>
          )}

          <div
            className="zh"
            style={{
              fontSize: 'clamp(2.8rem, 6vw, 4.2rem)',
              fontWeight: 700,
              lineHeight: 1.2,
              color: phase === 'passed' || phase === 'rep-passed' ? 'var(--correct)' : 'var(--text)',
              transition: 'color 0.2s ease',
            }}
          >
            {currentWord.simplified}
          </div>

          <SpeakerButton
            isSpeaking={isSpeakingAudio}
            onClick={handleManualSpeak}
            size="lg"
            title="Hear word again"
          />
        </div>

        {/* Pinyin & Expected Tone Pills */}
        {showPinyin && (
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
            {parsedSyllables.map((syl, idx) => (
              <div
                key={idx}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: '12px',
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                <span style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--accent)' }}>
                  {syl.display}
                </span>
                <ToneMiniSvg
                  expectedPoints={getExpectedToneContourPoints(syl.spokenTone)}
                  userPoints={lastResult?.syllableResults[idx]?.contourPoints}
                  passed={lastResult?.syllableResults[idx]?.passed}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  {toneLabel(syl.spokenTone)}
                  {syl.isSandhi ? ' (sandhi)' : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* English Meaning */}
        {showEnglish && (
          <div style={{ fontSize: '0.98rem', color: 'var(--text-muted)', maxWidth: '520px' }}>
            {currentWord.meanings.join('; ')}
          </div>
        )}

        {/* Mic Error */}
        {micError && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 14px',
              borderRadius: '12px',
              background: 'var(--wrong-bg)',
              border: '1px solid var(--wrong)',
              color: 'var(--wrong)',
              fontSize: '0.86rem',
              maxWidth: '560px',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{micError}</span>
          </div>
        )}

        {/* Evaluation Feedback Card */}
        {lastResult && (
          <div
            style={{
              width: '100%',
              maxWidth: '640px',
              padding: '14px 16px',
              borderRadius: '14px',
              border: lastResult.passed
                ? '1.5px solid var(--correct)'
                : '1.5px solid var(--wrong)',
              background: lastResult.passed ? 'var(--correct-bg)' : 'var(--wrong-bg)',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {lastResult.passed ? (
                <CheckCircle2 size={18} color="var(--correct)" />
              ) : (
                <Volume2 size={18} color="var(--wrong)" />
              )}
              <strong
                style={{
                  color: lastResult.passed ? 'var(--correct)' : 'var(--wrong)',
                  fontSize: '0.96rem',
                }}
              >
                {lastResult.headline}
              </strong>
              {lastResult.passed && (
                <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--correct)', fontWeight: 600 }}>
                  {fiveTimesMode && streakCount < FIVE_TIMES_TARGET
                    ? `${streakCount}/${FIVE_TIMES_TARGET} in a row — repeat again…`
                    : 'Verified! Jumping to next word…'}
                </span>
              )}
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text)', lineHeight: 1.45 }}>
              {lastResult.detail}
            </div>

            {!lastResult.noSpeech && lastResult.syllableResults.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
                  gap: '8px',
                }}
              >
                {lastResult.syllableResults.map((syl, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'var(--surface)',
                      border: `1px solid ${syl.passed ? 'var(--correct)' : 'var(--wrong)'}`,
                      borderRadius: '10px',
                      padding: '8px 10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                        {syl.syllable}{' '}
                        <span style={{ color: syl.passed ? 'var(--correct)' : 'var(--wrong)' }}>
                          {syl.passed ? '✓' : '✗'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                        {syl.reason}
                      </div>
                    </div>
                    <ToneMiniSvg
                      expectedPoints={getExpectedToneContourPoints(syl.expectedTone)}
                      userPoints={syl.contourPoints}
                      passed={syl.passed}
                      size="md"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Primary Action Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px', marginTop: '4px' }}>
          {!isLoopActive ? (
            <button
              type="button"
              onClick={() => void startPracticeLoop()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                borderRadius: '999px',
                border: 'none',
                background: 'var(--accent)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.96rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(200, 62, 55, 0.25)',
              }}
            >
              <Mic size={18} />
              {lastResult && !lastResult.passed ? 'Try Again' : 'Start Repeat & Check'}
            </button>
          ) : (
            <>
              {phase === 'listening' && (
                <button
                  type="button"
                  onClick={() => finalizeListeningAndEvaluate(runIdRef.current)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '11px 20px',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'var(--correct)',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                  }}
                >
                  <Check size={17} /> Check Now
                </button>
              )}

              <button
                type="button"
                onClick={() => startWordCycle()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '11px 18px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={15} /> Hear Word Again
              </button>

              <button
                type="button"
                onClick={() => stopSession(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '11px 18px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--wrong)',
                  background: 'var(--wrong-bg)',
                  color: 'var(--wrong)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                <Square size={14} fill="currentColor" /> Stop
              </button>
            </>
          )}

          {phase === 'passed' && (
            <button
              type="button"
              onClick={() => advanceWord(1, isLoopActiveRef.current || autoLoopRef.current)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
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
              Next Word <ChevronRight size={17} />
            </button>
          )}
        </div>

        {/* Capability / Tip Footer */}
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '580px', lineHeight: 1.5 }}>
          {asrSupported ? (
            <>
              Checks both <strong>word pronunciation</strong> (Mandarin speech recognition) and{' '}
              <strong>pitch tonation</strong> (real-time voice contour). As long as either misses, the word
              repeats automatically.
            </>
          ) : (
            <>
              <MicOff size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
              Tone-only mode: this browser does not support Mandarin Speech-to-Text (use Chrome or Edge to check
              word consonants/vowels as well as tones).
            </>
          )}
        </div>
      </section>
    </main>
  );
};

const PhaseBanner: React.FC<{
  phase: LoopPhase;
  micLevel: number;
  attemptCount: number;
  fiveTimesMode: boolean;
  streakCount: number;
  streakResetNotice: boolean;
  isWordAlreadyCompleted: boolean;
}> = ({
  phase,
  micLevel,
  attemptCount,
  fiveTimesMode,
  streakCount,
  streakResetNotice,
  isWordAlreadyCompleted,
}) => {
  let label = 'Press Start to hear the word and repeat it';
  let bg = 'var(--surface-muted)';
  let color = 'var(--text-muted)';
  let border = 'var(--border)';

  if (phase === 'speaking') {
    label = fiveTimesMode
      ? `Listen carefully… (${streakCount}/${FIVE_TIMES_TARGET})`
      : 'Listen carefully…';
    bg = 'var(--accent-soft)';
    color = 'var(--accent)';
    border = 'var(--accent)';
  } else if (phase === 'listening') {
    label = fiveTimesMode
      ? `Your turn — say it cleanly (${streakCount + 1}/${FIVE_TIMES_TARGET})`
      : 'Your turn — repeat the word now!';
    bg = 'var(--accent-soft)';
    color = 'var(--accent)';
    border = 'var(--accent)';
  } else if (phase === 'checking') {
    label = 'Checking pronunciation & tone contour…';
  } else if (phase === 'rep-passed') {
    label = `Good! ${streakCount}/${FIVE_TIMES_TARGET} in a row — repeat again…`;
    bg = 'var(--correct-bg)';
    color = 'var(--correct)';
    border = 'var(--correct)';
  } else if (phase === 'retry') {
    label = streakResetNotice
      ? `Attempt #${attemptCount} — streak reset (0/${FIVE_TIMES_TARGET}), replaying…`
      : `Attempt #${attemptCount} — replaying word…`;
    bg = 'var(--wrong-bg)';
    color = 'var(--wrong)';
    border = 'var(--wrong)';
  } else if (phase === 'passed') {
    label = fiveTimesMode
      ? `${FIVE_TIMES_TARGET}/${FIVE_TIMES_TARGET} in a row! Moving to next word…`
      : 'Green check! Moving to next word…';
    bg = 'var(--correct-bg)';
    color = 'var(--correct)';
    border = 'var(--correct)';
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            padding: '5px 14px',
            borderRadius: '999px',
            background: bg,
            color,
            border: `1px solid ${border}`,
            fontSize: '0.83rem',
            fontWeight: 600,
          }}
        >
          {phase === 'listening' && <Mic size={14} />}
          {phase === 'speaking' && <Volume2 size={14} />}
          {(phase === 'passed' || phase === 'rep-passed') && <CheckCircle2 size={14} />}
          {label}
        </span>

        {isWordAlreadyCompleted && phase !== 'passed' && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'var(--correct-bg)',
              color: 'var(--correct)',
              fontSize: '0.76rem',
              fontWeight: 600,
            }}
          >
            <Check size={12} /> Spoken before
          </span>
        )}
      </div>

      {phase === 'listening' && (
        <div
          aria-label="Microphone level"
          style={{
            width: '100%',
            maxWidth: '240px',
            height: '7px',
            borderRadius: '999px',
            background: 'var(--surface-muted)',
            overflow: 'hidden',
            border: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              width: `${Math.max(6, Math.round(micLevel * 100))}%`,
              height: '100%',
              background: 'var(--accent)',
              transition: 'width 45ms linear',
            }}
          />
        </div>
      )}
    </div>
  );
};

const ToneMiniSvg: React.FC<{
  expectedPoints: number[];
  userPoints?: number[];
  passed?: boolean;
  size?: 'sm' | 'md';
}> = ({ expectedPoints, userPoints, passed, size = 'sm' }) => {
  const w = size === 'md' ? 68 : 42;
  const h = size === 'md' ? 38 : 24;

  const toPolyline = (pts: number[]) => {
    if (pts.length === 0) return '';
    return pts
      .map((semi, idx) => {
        const x = pts.length === 1 ? w / 2 : 4 + (idx / (pts.length - 1)) * (w - 8);
        const clamped = Math.max(-5, Math.min(5, semi));
        const y = h / 2 - (clamped / 5) * (h / 2 - 4);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  // Shift user contour slightly around 0 so shape comparison is super clear visually
  const centeredUserPoints = useMemo(() => {
    if (!userPoints || userPoints.length === 0) return [];
    const userMean = userPoints.reduce((a, b) => a + b, 0) / userPoints.length;
    const expMean = expectedPoints.reduce((a, b) => a + b, 0) / expectedPoints.length;
    const shift = expMean - userMean;
    return userPoints.map((v) => v + shift * 0.5);
  }, [userPoints, expectedPoints]);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{
        background: 'var(--surface)',
        borderRadius: '6px',
        border: '1px solid var(--border)',
        flexShrink: 0,
      }}
    >
      <polyline
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="2"
        strokeDasharray={centeredUserPoints.length > 0 ? '3 2' : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        points={toPolyline(expectedPoints)}
      />
      {centeredUserPoints.length > 0 && (
        <polyline
          fill="none"
          stroke={passed ? 'var(--correct)' : 'var(--wrong)'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={toPolyline(centeredUserPoints)}
        />
      )}
    </svg>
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
