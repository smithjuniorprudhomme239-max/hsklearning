import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './context/AuthContext';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LogOut,
  Moon,
  Repeat,
  Shuffle,
  Sparkles,
  Sun,
} from 'lucide-react';
import hsk4VocabRaw from './data/hsk4Vocab.json';
import { HSK4_SENTENCES } from './data/hsk4Sentences';
import { HskLevel, HskSentenceItem, HskVocabWord } from './types/hsk';
import {
  getMandarinVoices,
  MandarinVoiceOption,
  speakMandarin,
  stopMandarinSpeech,
} from './utils/speech';
import { SpeakerButton } from './components/SpeakerButton';
import { VocabDrawer } from './components/VocabDrawer';
import { ChineseInput } from './components/ChineseInput';
import { VocabSetsPage } from './components/VocabSetsPage';
import { VocabSetPractice } from './components/VocabSetPractice';
import { SentenceSetsPage } from './components/SentenceSetsPage';
import { StoriesPage } from './components/StoriesPage';
import { StoryPractice } from './components/StoryPractice';
import { WordDrillPractice } from './components/WordDrillPractice';
import { WritingPractice } from './components/WritingPractice';
import { TonePronunciationPractice } from './components/TonePronunciationPractice';
import { SpeakPronunciationPractice } from './components/SpeakPronunciationPractice';
import { OralQaPractice } from './components/OralQaPractice';
import { CharWritingPractice } from './components/CharWritingPractice';
import { HSK4_STORIES } from './data/hsk4Stories';
import { HSK4_WRITING_PROMPTS } from './data/hsk4WritingPrompts';
import { HSK4_ORAL_QUESTIONS } from './data/hsk4OralQuestions';
import { chunkSentencesIntoSets, chunkVocabIntoSets } from './utils/vocabMatching';

const hsk4Vocab = hsk4VocabRaw as HskVocabWord[];
const hsk4Sets = chunkVocabIntoSets(hsk4Vocab, 20);
const hsk4SentenceSets = chunkSentencesIntoSets(HSK4_SENTENCES, 10);
const COMPLETED_SETS_STORAGE_KEY = 'hsk4_completed_sets_v1';
const COMPLETED_SENTENCE_SETS_STORAGE_KEY = 'hsk4_completed_sentence_sets_v1';
const COMPLETED_STORIES_STORAGE_KEY = 'hsk4_completed_stories_v1';
const COMPLETED_WORDS_STORAGE_KEY = 'hsk4_completed_words_v1';
const COMPLETED_SPOKEN_WORDS_STORAGE_KEY = 'hsk4_completed_spoken_words_v1';
const COMPLETED_ORAL_QUESTIONS_STORAGE_KEY = 'hsk4_completed_oral_v1';
const COMPLETED_DRAWN_WORDS_STORAGE_KEY = 'hsk4_completed_drawn_words_v1';
const COMPLETED_WRITING_STORAGE_KEY = 'hsk4_completed_writing_v1';
const THEME_STORAGE_KEY = 'hsk4_theme_v1';
const SESSION_STORAGE_KEY = 'hsk4_session_v1';

type Hsk4Mode =
  | 'sentences'
  | 'vocab-sets'
  | 'stories'
  | 'writing'
  | 'tones'
  | 'speaking'
  | 'oral-qa'
  | 'char-pad';

const HSK4_MODES: Hsk4Mode[] = [
  'sentences',
  'vocab-sets',
  'stories',
  'writing',
  'tones',
  'speaking',
  'oral-qa',
  'char-pad',
];

interface SavedSession {
  activeLevel?: HskLevel;
  hsk4Mode?: Hsk4Mode;
  selectedSetNumber?: number | null;
  selectedSentenceSetNumber?: number | null;
  selectedStoryId?: number | null;
  drillWordId?: number | null;
}

function loadSession(): SavedSession {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedSession) : {};
  } catch {
    return {};
  }
}

const initialSession = loadSession();

function stripTrailingPunctuation(str: string): string {
  return str.trim().replace(/[。？！，、；：“”‘’.,!?;:'"\s]+$/g, '');
}

function normalizeForCompare(str: string): string {
  return str
    .replace(/\s+/g, '')
    .replace(/,/g, '，')
    .replace(/\./g, '。')
    .replace(/\?/g, '？')
    .replace(/!/g, '！');
}

export function App() {
  const { user, signOut } = useAuth();
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [activeLevel, setActiveLevel] = useState<HskLevel>(
    initialSession.activeLevel === 'hsk5' ? 'hsk5' : 'hsk4'
  );
  const [hsk4Mode, setHsk4Mode] = useState<Hsk4Mode>(
    initialSession.hsk4Mode && HSK4_MODES.includes(initialSession.hsk4Mode)
      ? initialSession.hsk4Mode
      : 'sentences'
  );
  const [selectedSetNumber, setSelectedSetNumber] = useState<number | null>(() => {
    const n = initialSession.selectedSetNumber;
    return n != null && n >= 1 && n <= hsk4Sets.length ? n : null;
  });
  const [selectedSentenceSetNumber, setSelectedSentenceSetNumber] = useState<number | null>(() => {
    const n = initialSession.selectedSentenceSetNumber;
    return n != null && n >= 1 && n <= hsk4SentenceSets.length ? n : null;
  });
  const [selectedStoryId, setSelectedStoryId] = useState<number | null>(() => {
    const id = initialSession.selectedStoryId;
    return id != null && id >= 1 && id <= HSK4_STORIES.length ? id : null;
  });
  const [drillWord, setDrillWord] = useState<HskVocabWord | null>(() => {
    const id = initialSession.drillWordId;
    return id == null ? null : hsk4Vocab.find((word) => word.id === id) ?? null;
  });
  const [activeSetWordId, setActiveSetWordId] = useState<number | null>(null);
  const [setJumpToWordId, setSetJumpToWordId] = useState<number | null>(null);
  const activeSet =
    hsk4Mode === 'vocab-sets' && selectedSetNumber !== null && drillWord === null
      ? hsk4Sets[selectedSetNumber - 1] ?? null
      : null;
  const [completedWritingIds, setCompletedWritingIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_WRITING_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedWordIds, setCompletedWordIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_WORDS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedSpokenWordIds, setCompletedSpokenWordIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_SPOKEN_WORDS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedOralQuestionIds, setCompletedOralQuestionIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_ORAL_QUESTIONS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedDrawnWordIds, setCompletedDrawnWordIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_DRAWN_WORDS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedSetNumbers, setCompletedSetNumbers] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_SETS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedSentenceSetNumbers, setCompletedSentenceSetNumbers] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_SENTENCE_SETS_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [completedStoryIds, setCompletedStoryIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_STORIES_STORAGE_KEY);
      if (saved) return new Set(JSON.parse(saved) as number[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });
  const [items, setItems] = useState<HskSentenceItem[]>(HSK4_SENTENCES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedText, setTypedText] = useState('');

  // Study toggles
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [hideSentence, setHideSentence] = useState(false);
  const [isVocabOpen, setIsVocabOpen] = useState(false);

  // Audio state
  const [autoPlay, setAutoPlay] = useState(true);
  const [isPausedManually, setIsPausedManually] = useState(false);
  const [loopTick, setLoopTick] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voices, setVoices] = useState<MandarinVoiceOption[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [completedIds, setCompletedIds] = useState<Set<number>>(() => new Set());

  const inputRef = useRef<HTMLInputElement>(null);
  const replayTimerRef = useRef<number | null>(null);
  const currentItem = items[currentIndex] ?? items[0];

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          activeLevel,
          hsk4Mode,
          selectedSetNumber,
          selectedSentenceSetNumber,
          selectedStoryId,
          drillWordId: drillWord?.id ?? null,
        } satisfies SavedSession)
      );
    } catch {
      // ignore storage errors
    }
  }, [
    activeLevel,
    hsk4Mode,
    selectedSetNumber,
    selectedSentenceSetNumber,
    selectedStoryId,
    drillWord,
  ]);

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  // Load available Mandarin voices
  useEffect(() => {
    const loadVoices = () => {
      const list = getMandarinVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoiceURI) {
        setSelectedVoiceURI(list[0].voice.voiceURI);
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      };
    }
  }, [selectedVoiceURI]);

  const normalizedTyped = useMemo(() => normalizeForCompare(typedText), [typedText]);
  const isComplete = useMemo(() => {
    if (!currentItem) return false;
    const target = currentItem.sentence;
    return (
      normalizedTyped === target ||
      (stripTrailingPunctuation(normalizedTyped).length > 0 &&
        stripTrailingPunctuation(normalizedTyped) === stripTrailingPunctuation(target))
    );
  }, [normalizedTyped, currentItem]);

  useEffect(() => {
    if (isComplete && currentItem) {
      setCompletedIds((prev) => {
        if (prev.has(currentItem.id)) return prev;
        const next = new Set(prev);
        next.add(currentItem.id);
        return next;
      });
    }
  }, [isComplete, currentItem]);

  const handleSpeak = useCallback(
    (textToSpeak?: string) => {
      const text = textToSpeak ?? currentItem?.sentence;
      if (!text) return;

      clearReplayTimer();

      if (isSpeaking && !textToSpeak) {
        stopMandarinSpeech();
        setIsSpeaking(false);
        setIsPausedManually(true);
        return;
      }

      if (!textToSpeak && autoPlay && !isComplete) {
        setIsPausedManually(false);
        setLoopTick((t) => t + 1);
        return;
      }

      speakMandarin({
        text,
        voiceURI: selectedVoiceURI,
        rate: speechRate,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [currentItem, isSpeaking, selectedVoiceURI, speechRate, clearReplayTimer, autoPlay, isComplete]
  );

  // Auto-play and keep replaying while the user has not finished typing the sentence
  useEffect(() => {
    clearReplayTimer();

    if (
      !autoPlay ||
      isComplete ||
      activeLevel !== 'hsk4' ||
      hsk4Mode !== 'sentences' ||
      selectedSentenceSetNumber === null ||
      drillWord !== null ||
      isVocabOpen ||
      !currentItem ||
      isPausedManually
    ) {
      if (isComplete) {
        stopMandarinSpeech();
        setIsSpeaking(false);
      }
      return;
    }

    let cancelled = false;

    const playLoop = () => {
      if (cancelled) return;
      speakMandarin({
        text: currentItem.sentence,
        voiceURI: selectedVoiceURI,
        rate: speechRate,
        onStart: () => {
          if (!cancelled) setIsSpeaking(true);
        },
        onEnd: () => {
          if (cancelled) return;
          setIsSpeaking(false);
          replayTimerRef.current = window.setTimeout(playLoop, 1200);
        },
        onError: () => {
          if (!cancelled) setIsSpeaking(false);
        },
      });
    };

    const startTimer = window.setTimeout(playLoop, 100);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      clearReplayTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [
    autoPlay,
    isComplete,
    activeLevel,
    hsk4Mode,
    selectedSentenceSetNumber,
    drillWord,
    isVocabOpen,
    currentItem,
    selectedVoiceURI,
    speechRate,
    isPausedManually,
    loopTick,
    clearReplayTimer,
  ]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      clearReplayTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
      setIsPausedManually(false);
      setTypedText('');
      setCurrentIndex((nextIdx + items.length) % items.length);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    },
    [items.length, clearReplayTimer]
  );

  const handleShuffle = useCallback(() => {
    clearReplayTimer();
    const base =
      selectedSentenceSetNumber !== null
        ? hsk4SentenceSets[selectedSentenceSetNumber - 1]?.sentences ?? HSK4_SENTENCES
        : HSK4_SENTENCES;
    const shuffled = [...base].sort(() => Math.random() - 0.5);
    setItems(shuffled);
    setCurrentIndex(0);
    setTypedText('');
    setIsPausedManually(false);
    stopMandarinSpeech();
    setIsSpeaking(false);
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [clearReplayTimer, selectedSentenceSetNumber]);

  const persistCompletedSentenceSets = useCallback((next: Set<number>) => {
    try {
      localStorage.setItem(COMPLETED_SENTENCE_SETS_STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSentenceSetComplete = useCallback(
    (setNumber: number) => {
      setCompletedSentenceSetNumbers((prev) => {
        const next = new Set(prev);
        if (next.has(setNumber)) next.delete(setNumber);
        else next.add(setNumber);
        persistCompletedSentenceSets(next);
        return next;
      });
    },
    [persistCompletedSentenceSets]
  );

  const toggleStoryComplete = useCallback((storyId: number) => {
    setCompletedStoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(storyId)) next.delete(storyId);
      else next.add(storyId);
      try {
        localStorage.setItem(COMPLETED_STORIES_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markStoryComplete = useCallback((storyId: number) => {
    setCompletedStoryIds((prev) => {
      if (prev.has(storyId)) return prev;
      const next = new Set(prev);
      next.add(storyId);
      try {
        localStorage.setItem(COMPLETED_STORIES_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const openSentenceSet = useCallback(
    (setNumber: number) => {
      const targetSet = hsk4SentenceSets[setNumber - 1] ?? hsk4SentenceSets[0];
      clearReplayTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
      setIsPausedManually(false);
      setItems(targetSet.sentences);
      setCurrentIndex(0);
      setTypedText('');
      setSelectedSentenceSetNumber(targetSet.setNumber);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    },
    [clearReplayTimer]
  );

  const persistCompletedSets = useCallback((next: Set<number>) => {
    try {
      localStorage.setItem(COMPLETED_SETS_STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSetComplete = useCallback(
    (setNumber: number) => {
      setCompletedSetNumbers((prev) => {
        const next = new Set(prev);
        if (next.has(setNumber)) next.delete(setNumber);
        else next.add(setNumber);
        persistCompletedSets(next);
        return next;
      });
    },
    [persistCompletedSets]
  );

  const markSetComplete = useCallback(
    (setNumber: number) => {
      setCompletedSetNumbers((prev) => {
        if (prev.has(setNumber)) return prev;
        const next = new Set(prev);
        next.add(setNumber);
        persistCompletedSets(next);
        return next;
      });
    },
    [persistCompletedSets]
  );

  const toggleWordComplete = useCallback((wordId: number) => {
    setCompletedWordIds((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) next.delete(wordId);
      else next.add(wordId);
      try {
        localStorage.setItem(COMPLETED_WORDS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markWordComplete = useCallback((wordId: number) => {
    setCompletedWordIds((prev) => {
      if (prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.add(wordId);
      try {
        localStorage.setItem(COMPLETED_WORDS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markSpokenWordComplete = useCallback((wordId: number) => {
    setCompletedSpokenWordIds((prev) => {
      if (prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.add(wordId);
      try {
        localStorage.setItem(COMPLETED_SPOKEN_WORDS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markOralQuestionComplete = useCallback((questionId: number) => {
    setCompletedOralQuestionIds((prev) => {
      if (prev.has(questionId)) return prev;
      const next = new Set(prev);
      next.add(questionId);
      try {
        localStorage.setItem(COMPLETED_ORAL_QUESTIONS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markDrawnWordComplete = useCallback((wordId: number) => {
    setCompletedDrawnWordIds((prev) => {
      if (prev.has(wordId)) return prev;
      const next = new Set(prev);
      next.add(wordId);
      try {
        localStorage.setItem(COMPLETED_DRAWN_WORDS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleDrawnWordComplete = useCallback((wordId: number) => {
    setCompletedDrawnWordIds((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) next.delete(wordId);
      else next.add(wordId);
      try {
        localStorage.setItem(COMPLETED_DRAWN_WORDS_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleWritingComplete = useCallback((promptId: number) => {
    setCompletedWritingIds((prev) => {
      const next = new Set(prev);
      if (next.has(promptId)) next.delete(promptId);
      else next.add(promptId);
      try {
        localStorage.setItem(COMPLETED_WRITING_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const markWritingComplete = useCallback((promptId: number) => {
    setCompletedWritingIds((prev) => {
      if (prev.has(promptId)) return prev;
      const next = new Set(prev);
      next.add(promptId);
      try {
        localStorage.setItem(COMPLETED_WRITING_STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const handlePracticeVocabWord = useCallback((word: HskVocabWord) => {
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setActiveLevel('hsk4');
    setDrillWord(word);
    // On desktop keep the side menu pinned open; on narrow mobile close the overlay so the practice box is visible
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setIsVocabOpen(false);
    }
  }, [clearReplayTimer]);

  // Global Alt+S shortcut for audio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSpeak();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSpeak]);

  return (
    <div className={`app-shell${isVocabOpen ? ' drawer-open' : ''}`}>
      {/* Top Bar: Matches wireframe top-left ("New HSK 4   HSK 5") + subtle right controls */}
      <header className="app-header">
        <nav className="app-nav" aria-label="HSK Levels">
          <button
            type="button"
            onClick={() => setActiveLevel('hsk4')}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: activeLevel === 'hsk4' ? '1.5px solid var(--accent)' : '1.5px solid transparent',
              background: activeLevel === 'hsk4' ? 'var(--accent-soft)' : 'transparent',
              color: activeLevel === 'hsk4' ? 'var(--accent)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            New HSK 4
          </button>
          <button
            type="button"
            onClick={() => setActiveLevel('hsk5')}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: activeLevel === 'hsk5' ? '1.5px solid var(--accent)' : '1.5px solid transparent',
              background: activeLevel === 'hsk5' ? 'var(--accent-soft)' : 'transparent',
              color: activeLevel === 'hsk5' ? 'var(--accent)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease',
            }}
          >
            HSK 5
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                padding: '2px 6px',
                borderRadius: '999px',
                background: 'var(--surface-muted)',
                color: 'var(--text-muted)',
              }}
            >
              Soon
            </span>
          </button>

          {activeLevel === 'hsk4' && (
            <div
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '4px',
                padding: '3px',
                borderRadius: '10px',
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setDrillWord(null);
                  setHsk4Mode('sentences');
                  setSelectedSetNumber(null);
                  setSelectedSentenceSetNumber(null);
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'sentences' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'sentences' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'sentences' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Sentences ({hsk4SentenceSets.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('vocab-sets');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'vocab-sets' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'vocab-sets' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'vocab-sets' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Vocab Sets ({hsk4Sets.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('stories');
                  setSelectedStoryId(null);
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'stories' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'stories' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'stories' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Story ({HSK4_STORIES.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('writing');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'writing' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'writing' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'writing' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Writing ({HSK4_WRITING_PROMPTS.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('tones');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'tones' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'tones' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'tones' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Tones
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('speaking');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'speaking' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'speaking' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'speaking' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Speak
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('oral-qa');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'oral-qa' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'oral-qa' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'oral-qa' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Oral Q&amp;A ({HSK4_ORAL_QUESTIONS.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setDrillWord(null);
                  setHsk4Mode('char-pad');
                }}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: 'none',
                  background: hsk4Mode === 'char-pad' && !drillWord ? 'var(--surface)' : 'transparent',
                  color: hsk4Mode === 'char-pad' && !drillWord ? 'var(--text)' : 'var(--text-muted)',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  boxShadow: hsk4Mode === 'char-pad' && !drillWord ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                Hanzi Pad
              </button>
            </div>
          )}
        </nav>

        <div className="app-controls">
          {activeLevel === 'hsk4' && hsk4Mode === 'sentences' && (
            <>
            <button
              type="button"
              onClick={() => setShowPinyin((v) => !v)}
              style={pillStyle(showPinyin)}
            >
              Pinyin
            </button>
            <button
              type="button"
              onClick={() => setShowEnglish((v) => !v)}
              style={pillStyle(showEnglish)}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPausedManually(false);
                setAutoPlay((v) => !v);
              }}
              style={pillStyle(autoPlay)}
              title="Automatically keep playing voice until you finish typing"
            >
              <Repeat size={14} />
              Auto-loop
            </button>
            <button
              type="button"
              onClick={() => setHideSentence((v) => !v)}
              style={pillStyle(hideSentence)}
              title="Dictation mode: hide Chinese characters"
            >
              {hideSentence ? <EyeOff size={14} /> : <Eye size={14} />}
              {hideSentence ? 'Hidden' : 'Dictation'}
            </button>

            <select
              aria-label="Speech speed"
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              style={selectStyle}
              title="Speech speed (1.0x is normal tone & pace)"
            >
              <option value={1.0}>1.0x Normal</option>
              <option value={0.85}>0.85x Clear</option>
              <option value={0.7}>0.7x Slow</option>
            </select>

            {voices.length > 0 && (
              <select
                aria-label="Mandarin voice"
                value={selectedVoiceURI}
                onChange={(e) => setSelectedVoiceURI(e.target.value)}
                style={{ ...selectStyle, maxWidth: '175px' }}
                title="Select Mandarin Chinese voice"
              >
                {voices.map((v) => (
                  <option key={v.voice.voiceURI} value={v.voice.voiceURI}>
                    {v.isNatural ? '★ ' : ''}
                    {v.voice.name.replace('Microsoft ', '').replace(' Online (Natural)', '')}
                  </option>
                ))}
              </select>
            )}

            </>
          )}

          {activeLevel === 'hsk4' &&
            (hsk4Mode === 'speaking' || hsk4Mode === 'oral-qa' || hsk4Mode === 'char-pad') &&
            !drillWord && (
            <>
              <select
                aria-label="Speech speed"
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                style={selectStyle}
                title="Speech speed (1.0x is normal tone & pace)"
              >
                <option value={1.0}>1.0x Normal</option>
                <option value={0.85}>0.85x Clear</option>
                <option value={0.7}>0.7x Slow</option>
              </select>

              {voices.length > 0 && (
                <select
                  aria-label="Mandarin voice"
                  value={selectedVoiceURI}
                  onChange={(e) => setSelectedVoiceURI(e.target.value)}
                  style={{ ...selectStyle, maxWidth: '175px' }}
                  title="Select Mandarin Chinese voice"
                >
                  {voices.map((v) => (
                    <option key={v.voice.voiceURI} value={v.voice.voiceURI}>
                      {v.isNatural ? '★ ' : ''}
                      {v.voice.name.replace('Microsoft ', '').replace(' Online (Natural)', '')}
                    </option>
                  ))}
                </select>
              )}
            </>
          )}

          {activeLevel === 'hsk4' && (
            <button
              type="button"
              onClick={() => setIsVocabOpen((v) => !v)}
              style={{
                ...pillStyle(isVocabOpen),
                background: isVocabOpen ? 'var(--accent-soft)' : 'var(--surface)',
                borderColor: isVocabOpen ? 'var(--accent)' : 'var(--border-strong)',
                color: isVocabOpen ? 'var(--accent)' : 'var(--text)',
              }}
            >
              <BookOpen size={14} />
              {activeSet
                ? `Set ${activeSet.setNumber} Words (${activeSet.words.length})`
                : `All ${hsk4Vocab.length} Words`}
            </button>
          )}

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              ...pillStyle(false),
              background: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text)',
              padding: '6px 10px',
            }}
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            {darkMode ? 'Light' : 'Dark'}
          </button>

          <button
            type="button"
            onClick={() => void signOut()}
            title={user?.email ? `Signed in as ${user.email}` : 'Sign out'}
            style={{
              ...pillStyle(false),
              background: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text)',
              padding: '6px 10px',
            }}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      {/* Main Stage */}
      {activeLevel === 'hsk5' ? (
        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '48px 16px',
          }}
        >
          <div
            style={{
              maxWidth: '460px',
              background: 'var(--surface)',
              border: '1.5px solid var(--border)',
              borderRadius: '20px',
              padding: '36px 28px',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.04)',
            }}
          >
            <Sparkles size={32} color="var(--accent)" style={{ marginBottom: '12px' }} />
            <h1 style={{ margin: '0 0 8px', fontSize: '1.35rem', fontWeight: 700 }}>
              HSK 5 Coming Next
            </h1>
            <p style={{ margin: '0 0 24px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              We are starting with <strong>New HSK 4</strong> ({hsk4Vocab.length} official words &amp;
              natural sentences). HSK 5 can be plugged right into this same layout whenever you’re
              ready.
            </p>
            <button
              type="button"
              onClick={() => setActiveLevel('hsk4')}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--accent)',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.92rem',
                cursor: 'pointer',
              }}
            >
              Back to New HSK 4
            </button>
          </div>
        </main>
      ) : drillWord !== null ? (
        <WordDrillPractice
          word={drillWord}
          isWordCompleted={completedWordIds.has(drillWord.id)}
          autoPlay={autoPlay}
          onToggleAutoPlay={() => setAutoPlay((v) => !v)}
          selectedVoiceURI={selectedVoiceURI}
          speechRate={speechRate}
          onToggleWordComplete={toggleWordComplete}
          onMarkWordComplete={markWordComplete}
          onNextWord={() => {
            const idx = hsk4Vocab.findIndex((w) => w.id === drillWord.id);
            const nextWord = hsk4Vocab[(idx + 1) % hsk4Vocab.length];
            setDrillWord(nextWord);
          }}
          onExitDrill={() => setDrillWord(null)}
        />
      ) : hsk4Mode === 'tones' ? (
        <TonePronunciationPractice selectedVoiceURI={selectedVoiceURI} />
      ) : hsk4Mode === 'speaking' ? (
        <SpeakPronunciationPractice
          selectedVoiceURI={selectedVoiceURI}
          speechRate={speechRate}
          completedWordIds={completedSpokenWordIds}
          onMarkWordComplete={markSpokenWordComplete}
        />
      ) : hsk4Mode === 'oral-qa' ? (
        <OralQaPractice
          completedQuestionIds={completedOralQuestionIds}
          onMarkQuestionComplete={markOralQuestionComplete}
          selectedVoiceURI={selectedVoiceURI}
          speechRate={speechRate}
        />
      ) : hsk4Mode === 'char-pad' ? (
        <CharWritingPractice
          selectedVoiceURI={selectedVoiceURI}
          speechRate={speechRate}
          completedWordIds={completedDrawnWordIds}
          onMarkWordComplete={markDrawnWordComplete}
          onToggleWordComplete={toggleDrawnWordComplete}
          darkMode={darkMode}
        />
      ) : hsk4Mode === 'writing' ? (
        <WritingPractice
          completedPromptIds={completedWritingIds}
          onTogglePromptComplete={toggleWritingComplete}
          onMarkPromptComplete={markWritingComplete}
          selectedVoiceURI={selectedVoiceURI}
          speechRate={speechRate}
        />
      ) : hsk4Mode === 'stories' ? (
        selectedStoryId !== null ? (
          <StoryPractice
            story={HSK4_STORIES.find((s) => s.id === selectedStoryId) ?? HSK4_STORIES[0]}
            hasNextStory={selectedStoryId < HSK4_STORIES.length}
            isStoryCompleted={completedStoryIds.has(selectedStoryId)}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((v) => !v)}
            selectedVoiceURI={selectedVoiceURI}
            speechRate={speechRate}
            onBackToStories={() => setSelectedStoryId(null)}
            onMarkStoryComplete={markStoryComplete}
            onGoToNextStory={() =>
              setSelectedStoryId((id) => (id !== null && id < HSK4_STORIES.length ? id + 1 : id))
            }
          />
        ) : (
          <StoriesPage
            stories={HSK4_STORIES}
            completedStoryIds={completedStoryIds}
            onSelectStory={(id) => setSelectedStoryId(id)}
            onToggleStoryComplete={toggleStoryComplete}
          />
        )
      ) : hsk4Mode === 'vocab-sets' ? (
        selectedSetNumber !== null ? (
          <VocabSetPractice
            set={hsk4Sets[selectedSetNumber - 1] ?? hsk4Sets[0]}
            completedWordIds={completedWordIds}
            hasNextSet={selectedSetNumber < hsk4Sets.length}
            isSetCompleted={completedSetNumbers.has(selectedSetNumber)}
            autoPlay={autoPlay}
            onToggleAutoPlay={() => setAutoPlay((v) => !v)}
            selectedVoiceURI={selectedVoiceURI}
            speechRate={speechRate}
            onBackToSets={() => setSelectedSetNumber(null)}
            onMarkSetComplete={markSetComplete}
            onToggleWordComplete={toggleWordComplete}
            onMarkWordComplete={markWordComplete}
            onGoToNextSet={() => {
              setSelectedSetNumber((n) => (n !== null && n < hsk4Sets.length ? n + 1 : n));
              setSetJumpToWordId(null);
              setIsVocabOpen(true);
            }}
            onActiveWordChange={setActiveSetWordId}
            jumpToWordId={setJumpToWordId}
            onJumpHandled={() => setSetJumpToWordId(null)}
          />
        ) : (
          <VocabSetsPage
            sets={hsk4Sets}
            completedSetNumbers={completedSetNumbers}
            onSelectSet={(setNum) => {
              setSelectedSetNumber(setNum);
              setSetJumpToWordId(null);
              setIsVocabOpen(true);
            }}
            onToggleSetComplete={toggleSetComplete}
          />
        )
      ) : selectedSentenceSetNumber === null ? (
        <SentenceSetsPage
          sets={hsk4SentenceSets}
          completedSetNumbers={completedSentenceSetNumbers}
          onSelectSet={openSentenceSet}
          onToggleSetComplete={toggleSentenceSetComplete}
        />
      ) : (
        <main className="practice-main">
          {/* Progress & Navigation Row */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  clearReplayTimer();
                  stopMandarinSpeech();
                  setIsSpeaking(false);
                  setSelectedSentenceSetNumber(null);
                }}
                style={navBtnStyle}
              >
                <ArrowLeft size={15} /> All Sets
              </button>
              <span>
                <strong style={{ color: 'var(--text)' }}>Set {selectedSentenceSetNumber}</strong> ·{' '}
                Sentence {currentIndex + 1} of {items.length} ·{' '}
                <strong style={{ color: 'var(--text)' }}>{completedIds.size}</strong> completed
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => toggleSentenceSetComplete(selectedSentenceSetNumber)}
                style={{
                  ...navBtnStyle,
                  borderColor: completedSentenceSetNumbers.has(selectedSentenceSetNumber)
                    ? 'var(--correct)'
                    : 'var(--border)',
                  background: completedSentenceSetNumbers.has(selectedSentenceSetNumber)
                    ? 'var(--correct-bg)'
                    : 'var(--surface)',
                  color: completedSentenceSetNumbers.has(selectedSentenceSetNumber)
                    ? 'var(--correct)'
                    : 'var(--text)',
                }}
              >
                <CheckCircle2 size={14} />
                {completedSentenceSetNumbers.has(selectedSentenceSetNumber)
                  ? 'Set Completed'
                  : 'Mark Complete'}
              </button>
              <button
                type="button"
                onClick={() => goToIndex(currentIndex - 1)}
                style={navBtnStyle}
                title="Previous sentence"
              >
                <ChevronLeft size={16} /> Prev
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                style={navBtnStyle}
                title="Shuffle sentences"
              >
                <Shuffle size={14} /> Shuffle
              </button>
              <button
                type="button"
                onClick={() => goToIndex(currentIndex + 1)}
                style={navBtnStyle}
                title="Next sentence"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Center: Chinese Sentence + Speaker Icon (Exact match to wireframe!) */}
          <section
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '18px',
              padding: '16px 0',
            }}
          >
            {/* Target HSK 4 Word Pill */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '5px 12px',
                borderRadius: '999px',
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>New HSK 4 Word:</span>
              <strong className="zh" style={{ color: 'var(--accent)', fontSize: '0.95rem' }}>
                {currentItem.word}
              </strong>
              {showPinyin && <span>({currentItem.wordPinyin})</span>}
              {showEnglish && <span>— {currentItem.wordMeaning}</span>}
            </div>

            {/* Sentence + Speaker Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '18px',
                flexWrap: 'wrap',
                maxWidth: '820px',
              }}
            >
              <div
                className="zh"
                style={{
                  fontSize: 'clamp(1.65rem, 3.6vw, 2.5rem)',
                  fontWeight: 500,
                  lineHeight: 1.5,
                  letterSpacing: '0.03em',
                  filter: hideSentence && !isComplete ? 'blur(9px)' : 'none',
                  userSelect: hideSentence && !isComplete ? 'none' : 'text',
                  transition: 'filter 0.2s ease',
                }}
              >
                {Array.from(currentItem.sentence).map((char, idx) => {
                  const typedChar = Array.from(normalizedTyped)[idx];
                  let color = 'var(--text)';
                  let background = 'transparent';
                  let borderBottom = '2px solid transparent';

                  if (typedChar !== undefined) {
                    if (typedChar === char) {
                      color = 'var(--correct)';
                      background = 'var(--correct-bg)';
                    } else {
                      color = 'var(--wrong)';
                      background = 'var(--wrong-bg)';
                      borderBottom = '2px solid var(--wrong)';
                    }
                  }

                  return (
                    <span
                      key={idx}
                      style={{
                        color,
                        backgroundColor: background,
                        borderBottom,
                        borderRadius: '4px',
                        padding: '0 1px',
                        transition: 'color 0.1s ease, background-color 0.1s ease',
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>

              <SpeakerButton isSpeaking={isSpeaking} onClick={() => handleSpeak()} size="lg" />
            </div>

            {voices.length === 0 && (
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--wrong)' }}>
                No Mandarin (zh-CN) TTS voice detected in this browser. Try Microsoft Edge or
                install a Chinese language pack for natural voice playback.
              </p>
            )}

            {/* Pinyin & English hints */}
            <div style={{ minHeight: '48px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {showPinyin && (
                <div style={{ fontSize: '1.05rem', color: 'var(--accent)', fontWeight: 500 }}>
                  {currentItem.sentencePinyin}
                </div>
              )}
              {showEnglish && (
                <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                  {currentItem.sentenceEnglish}
                </div>
              )}
            </div>
          </section>

          {/* Bottom: Large "type here in chinese" Box (Exact match to wireframe!) */}
          <section style={{ width: '100%' }}>
            <ChineseInput
              value={typedText}
              onChange={setTypedText}
              isComplete={isComplete}
              onEnterComplete={() => goToIndex(currentIndex + 1)}
              inputRef={inputRef}
            />

            <div
              style={{
                marginTop: '12px',
                minHeight: '28px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>Tip: Press Alt + S anytime to hear the sentence in normal tone.</span>

              {isComplete && (
                <button
                  type="button"
                  onClick={() => goToIndex(currentIndex + 1)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: 'none',
                    background: 'var(--correct)',
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  <CheckCircle2 size={15} />
                  Correct! Press Enter for next →
                </button>
              )}
            </div>
          </section>
        </main>
      )}

      <VocabDrawer
        isOpen={isVocabOpen}
        onClose={() => setIsVocabOpen(false)}
        words={activeSet?.words ?? hsk4Vocab}
        title={activeSet ? `Set ${activeSet.setNumber} (${activeSet.words.length} words)` : undefined}
        hint={activeSet ? 'Click a word to practice it now' : undefined}
        activeWordId={drillWord?.id ?? activeSetWordId}
        completedWordIds={completedWordIds}
        onToggleWordComplete={toggleWordComplete}
        onSpeakWord={(text) => handleSpeak(text)}
        onPracticeWord={(word) => {
          if (activeSet) {
            setSetJumpToWordId(word.id);
            if (typeof window !== 'undefined' && window.innerWidth <= 900) {
              setIsVocabOpen(false);
            }
            return;
          }
          handlePracticeVocabWord(word);
        }}
      />
    </div>
  );
}

function pillStyle(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 12px',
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
  fontSize: '0.8rem',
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

export default App;
