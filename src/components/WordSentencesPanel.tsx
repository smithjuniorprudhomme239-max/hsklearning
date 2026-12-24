import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { HskVocabWord } from '../types/hsk';
import { getSentencesForWord } from '../data/wordSentenceBank';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';

const COMPLETED_KEY = 'hsk4_completed_word_sentences_v1';

function sentenceKey(zh: string): string {
  return zh.replace(/\s+/g, '');
}

function loadDoneKeys(wordId: number): Set<string> {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return new Set();
    const saved = JSON.parse(raw) as Record<string, string[]>;
    const list = saved[String(wordId)];
    return new Set(Array.isArray(list) ? list.filter((k) => typeof k === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveDoneKeys(wordId: number, keys: Set<string>): void {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    const saved = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
    saved[String(wordId)] = Array.from(keys);
    localStorage.setItem(COMPLETED_KEY, JSON.stringify(saved));
  } catch {
    // ignore storage errors
  }
}

interface WordSentencesPanelProps {
  word: HskVocabWord;
  selectedVoiceURI: string;
  speechRate: number;
  showPinyin: boolean;
  showEnglish: boolean;
  onReadingStateChange?: (isReading: boolean) => void;
}

export const WordSentencesPanel: React.FC<WordSentencesPanelProps> = ({
  word,
  selectedVoiceURI,
  speechRate,
  showPinyin,
  showEnglish,
  onReadingStateChange,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeReadIndex, setActiveReadIndex] = useState<number | null>(null);
  const [isReadingAll, setIsReadingAll] = useState(false);
  const [doneKeys, setDoneKeys] = useState<Set<string>>(() => loadDoneKeys(word.id));

  const cancelReadRef = useRef(false);
  const playSessionRef = useRef(0);
  const readTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const allSentences = useMemo(() => getSentencesForWord(word), [word]);
  const studiedCount = useMemo(
    () => allSentences.filter((s) => doneKeys.has(sentenceKey(s.zh))).length,
    [allSentences, doneKeys]
  );

  const toggleSentenceDone = useCallback(
    (zh: string) => {
      setDoneKeys((prev) => {
        const next = new Set(prev);
        const key = sentenceKey(zh);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        saveDoneKeys(word.id, next);
        return next;
      });
    },
    [word.id]
  );

  const clearReadTimers = useCallback(() => {
    if (readTimerRef.current !== null) {
      window.clearTimeout(readTimerRef.current);
      readTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  // Notify parent whenever we start/stop reading a sentence so word auto-loop never interrupts
  useEffect(() => {
    onReadingStateChange?.(activeReadIndex !== null || isReadingAll);
  }, [activeReadIndex, isReadingAll, onReadingStateChange]);

  // Lock background scroll and allow Escape to exit full-screen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  // Reset reader when word changes
  useEffect(() => {
    playSessionRef.current += 1;
    cancelReadRef.current = true;
    clearReadTimers();
    stopMandarinSpeech();
    setIsReadingAll(false);
    setActiveReadIndex(null);
    setDoneKeys(loadDoneKeys(word.id));
  }, [word.id, clearReadTimers]);

  useEffect(() => {
    return () => {
      playSessionRef.current += 1;
      cancelReadRef.current = true;
      clearReadTimers();
      stopMandarinSpeech();
      onReadingStateChange?.(false);
    };
  }, [clearReadTimers, onReadingStateChange]);

  const stopReading = useCallback(() => {
    playSessionRef.current += 1;
    cancelReadRef.current = true;
    clearReadTimers();
    stopMandarinSpeech();
    setIsReadingAll(false);
    setActiveReadIndex(null);
  }, [clearReadTimers]);

  const readSingle = useCallback(
    (index: number) => {
      const target = allSentences[index];
      if (!target) return;
      if (activeReadIndex === index && !isReadingAll) {
        stopReading();
        return;
      }
      const sessionId = ++playSessionRef.current;
      cancelReadRef.current = false;
      clearReadTimers();
      stopMandarinSpeech();
      setIsReadingAll(false);
      setActiveReadIndex(index);
      onReadingStateChange?.(true);

      const playLoop = () => {
        if (cancelReadRef.current || playSessionRef.current !== sessionId) return;

        let finished = false;
        const scheduleNext = () => {
          if (finished || cancelReadRef.current || playSessionRef.current !== sessionId) return;
          finished = true;
          clearReadTimers();
          readTimerRef.current = window.setTimeout(playLoop, 850);
        };

        const maxDurationMs = Math.max(5000, target.zh.length * 600);
        safetyTimerRef.current = window.setTimeout(scheduleNext, maxDurationMs);

        speakMandarin({
          text: target.zh,
          voiceURI: selectedVoiceURI,
          rate: speechRate,
          onEnd: scheduleNext,
          onError: () => {
            if (playSessionRef.current !== sessionId) return;
            clearReadTimers();
            setActiveReadIndex(null);
          },
        });
      };

      playLoop();
    },
    [
      activeReadIndex,
      allSentences,
      clearReadTimers,
      isReadingAll,
      onReadingStateChange,
      selectedVoiceURI,
      speechRate,
      stopReading,
    ]
  );

  const readAllFrom = useCallback(
    (startIndex: number) => {
      if (allSentences.length === 0) return;
      const sessionId = ++playSessionRef.current;
      cancelReadRef.current = false;
      clearReadTimers();
      stopMandarinSpeech();
      setIsReadingAll(true);
      onReadingStateChange?.(true);

      const playNext = (idx: number) => {
        if (cancelReadRef.current || playSessionRef.current !== sessionId || idx >= allSentences.length) {
          if (playSessionRef.current === sessionId) {
            clearReadTimers();
            setIsReadingAll(false);
            setActiveReadIndex(null);
          }
          return;
        }
        const item = allSentences[idx];
        setActiveReadIndex(idx);
        const el = document.getElementById(`word-sent-${idx}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        let finished = false;
        const advance = () => {
          if (finished || cancelReadRef.current || playSessionRef.current !== sessionId) return;
          finished = true;
          clearReadTimers();
          readTimerRef.current = window.setTimeout(() => playNext(idx + 1), 550);
        };

        const maxDurationMs = Math.max(5000, item.zh.length * 600);
        safetyTimerRef.current = window.setTimeout(advance, maxDurationMs);

        speakMandarin({
          text: item.zh,
          voiceURI: selectedVoiceURI,
          rate: speechRate,
          onEnd: advance,
          onError: () => {
            if (playSessionRef.current !== sessionId) return;
            clearReadTimers();
            setIsReadingAll(false);
            setActiveReadIndex(null);
          },
        });
      };

      playNext(startIndex);
    },
    [allSentences, clearReadTimers, onReadingStateChange, selectedVoiceURI, speechRate]
  );

  const renderHighlighted = (sentence: string) => {
    const parts = sentence.split(word.simplified);
    if (parts.length <= 1) return sentence;
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {part}
        {idx < parts.length - 1 && (
          <strong style={{ color: 'var(--accent)', fontWeight: 700 }}>{word.simplified}</strong>
        )}
      </React.Fragment>
    ));
  };

  const showList = isExpanded || isFullscreen;

  return (
    <section
      style={
        isFullscreen
          ? {
              position: 'fixed',
              inset: 0,
              zIndex: 1000,
              width: '100vw',
              height: '100dvh',
              background: 'var(--surface)',
              border: 'none',
              borderRadius: 0,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }
          : {
              width: '100%',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }
      }
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          padding: '14px 18px',
          borderBottom: showList ? '1px solid var(--border)' : 'none',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={() => {
            if (!isFullscreen) setIsExpanded((v) => !v);
          }}
          style={{
            border: 'none',
            background: 'transparent',
            padding: 0,
            cursor: isFullscreen ? 'default' : 'pointer',
            color: 'var(--text)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '0.94rem',
          }}
        >
          {!isFullscreen && (showList ? <ChevronUp size={17} /> : <ChevronDown size={17} />)}
          <span>
            Sentences for <span className="zh">{word.simplified}</span>
          </span>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {studiedCount}/{allSentences.length} studied
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isReadingAll && activeReadIndex !== null && (
            <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>
              Reading {activeReadIndex + 1}/{allSentences.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => (isReadingAll ? stopReading() : readAllFrom(activeReadIndex ?? 0))}
            className={`topbar-btn${isReadingAll ? ' active' : ''}`}
          >
            {isReadingAll ? <Square size={13} /> : <Play size={13} />}
            <span>{isReadingAll ? 'Stop' : 'Read All'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsFullscreen((v) => {
                const next = !v;
                if (next) setIsExpanded(true);
                return next;
              });
            }}
            className={`topbar-btn${isFullscreen ? ' active' : ''}`}
            title={isFullscreen ? 'Exit full screen (Esc)' : 'Open sentence bank full screen'}
            aria-label={isFullscreen ? 'Exit full screen' : 'Full screen sentence bank'}
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isFullscreen ? 'Exit' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Sentences List */}
      {showList && (
        <div
          style={
            isFullscreen
              ? {
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                }
              : {
                  maxHeight: '440px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                }
          }
        >
          {allSentences.map((s, idx) => {
            const isActive = activeReadIndex === idx;
            const isDone = doneKeys.has(sentenceKey(s.zh));
            return (
              <div
                key={`${idx}-${s.zh}`}
                id={`word-sent-${idx}`}
                onClick={() => readSingle(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    readSingle(idx);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '12px 18px',
                  borderBottom: idx < allSentences.length - 1 ? '1px solid var(--border)' : 'none',
                  background: isActive
                    ? 'var(--accent-soft)'
                    : isDone
                      ? 'var(--correct-bg)'
                      : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.14s ease',
                }}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSentenceDone(s.zh);
                  }}
                  title={isDone ? 'Marked studied (click to unmark)' : 'Mark sentence as studied'}
                  aria-label={isDone ? `Unmark sentence ${idx + 1}` : `Mark sentence ${idx + 1} studied`}
                  aria-pressed={isDone}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: '2px',
                    cursor: 'pointer',
                    color: isDone ? 'var(--correct)' : 'var(--border-strong)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  {isDone ? <CheckSquare size={18} /> : <Square size={18} />}
                </button>

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '3px',
                    opacity: isDone ? 0.78 : 1,
                  }}
                >
                  <div
                    className="zh"
                    style={{ fontSize: '1.05rem', lineHeight: 1.5, color: 'var(--text)' }}
                  >
                    <span
                      style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                        marginRight: '8px',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {idx + 1}.
                    </span>
                    {renderHighlighted(s.zh)}
                  </div>
                  {showPinyin && s.pinyin && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>{s.pinyin}</div>
                  )}
                  {showEnglish && s.en && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.en}</div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    readSingle(idx);
                  }}
                  title={isActive ? 'Stop repeating' : 'Repeat sentence sound'}
                  aria-label={isActive ? `Stop repeating sentence ${idx + 1}` : `Repeat sentence ${idx + 1}`}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                    background: isActive ? 'var(--accent)' : 'var(--surface)',
                    color: isActive ? '#fff' : 'var(--text)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  {isActive ? <Square size={12} /> : <Volume2 size={16} />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
