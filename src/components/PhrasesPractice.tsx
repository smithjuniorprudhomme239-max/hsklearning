import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  Keyboard,
  List,
  Repeat,
  Shuffle,
  Square,
  Volume2,
} from 'lucide-react';
import { HskPhraseItem, PhraseSet } from '../data/hsk4Phrases';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { ChineseInput } from './ChineseInput';
import { SpeakerButton } from './SpeakerButton';

interface PhrasesPracticeProps {
  sets: PhraseSet[];
  selectedSetNumber: number | null;
  onSelectSet: (setNumber: number | null) => void;
  completedSetNumbers: Set<number>;
  onToggleSetComplete: (setNumber: number) => void;
  onMarkSetComplete: (setNumber: number) => void;
  completedPhraseIds: Set<number>;
  onTogglePhraseComplete: (phraseId: number) => void;
  onMarkPhraseComplete: (phraseId: number) => void;
  selectedVoiceURI: string;
  speechRate: number;
}

function normalizePhrase(str: string): string {
  return str.replace(/\s+/g, '').toLowerCase();
}

export const PhrasesPractice: React.FC<PhrasesPracticeProps> = ({
  sets,
  selectedSetNumber,
  onSelectSet,
  completedSetNumbers,
  onToggleSetComplete,
  onMarkSetComplete,
  completedPhraseIds,
  onTogglePhraseComplete,
  onMarkPhraseComplete,
  selectedVoiceURI,
  speechRate,
}) => {
  const [viewMode, setViewMode] = useState<'browse' | 'type'>('browse');
  const [items, setItems] = useState<HskPhraseItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [hidePhrase, setHidePhrase] = useState(false);
  const [autoLoop, setAutoLoop] = useState(true);
  const [isPausedManually, setIsPausedManually] = useState(false);
  const [loopTick, setLoopTick] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [repeatingBrowseId, setRepeatingBrowseId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const replayTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const browseSessionRef = useRef(0);

  const activeSet = useMemo(
    () => (selectedSetNumber !== null ? sets.find((s) => s.setNumber === selectedSetNumber) ?? null : null),
    [selectedSetNumber, sets]
  );

  const currentPhrase = items[currentIndex] ?? items[0];

  const clearTimers = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const stopAllSpeech = useCallback(() => {
    browseSessionRef.current += 1;
    clearTimers();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setRepeatingBrowseId(null);
  }, [clearTimers]);

  // Reset local set state when active set changes
  useEffect(() => {
    stopAllSpeech();
    if (activeSet) {
      setItems(activeSet.phrases);
      setCurrentIndex(0);
      setTypedText('');
      setIsPausedManually(false);
      setViewMode('browse');
    } else {
      setItems([]);
    }
  }, [activeSet, stopAllSpeech]);

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, [stopAllSpeech]);

  const normalizedTyped = useMemo(() => normalizePhrase(typedText), [typedText]);
  const isComplete = useMemo(() => {
    if (!currentPhrase) return false;
    return normalizedTyped.length > 0 && normalizedTyped === normalizePhrase(currentPhrase.zh);
  }, [normalizedTyped, currentPhrase]);

  // Mark phrase and parent set complete automatically when typed correctly
  useEffect(() => {
    if (!isComplete || !currentPhrase || !activeSet) return;
    if (!completedPhraseIds.has(currentPhrase.id)) {
      onMarkPhraseComplete(currentPhrase.id);
    }
    const allDone = activeSet.phrases.every(
      (p) => p.id === currentPhrase.id || completedPhraseIds.has(p.id)
    );
    if (allDone && !completedSetNumbers.has(activeSet.setNumber)) {
      onMarkSetComplete(activeSet.setNumber);
    }
  }, [
    isComplete,
    currentPhrase,
    activeSet,
    completedPhraseIds,
    completedSetNumbers,
    onMarkPhraseComplete,
    onMarkSetComplete,
  ]);

  // Auto-loop speech in Type Practice mode
  useEffect(() => {
    if (viewMode !== 'type') return;
    clearTimers();

    if (!activeSet || !currentPhrase || !autoLoop || isPausedManually || isComplete) {
      if (isComplete) {
        stopMandarinSpeech();
        setIsSpeaking(false);
      }
      return;
    }

    let cancelled = false;
    const playLoop = () => {
      if (cancelled) return;
      let ended = false;
      const scheduleNext = () => {
        if (ended || cancelled) return;
        ended = true;
        clearTimers();
        setIsSpeaking(false);
        replayTimerRef.current = window.setTimeout(playLoop, 1000);
      };

      const maxDurationMs = Math.max(4000, currentPhrase.zh.length * 1000);
      safetyTimerRef.current = window.setTimeout(scheduleNext, maxDurationMs);

      speakMandarin({
        text: currentPhrase.zh,
        voiceURI: selectedVoiceURI,
        rate: speechRate,
        onStart: () => {
          if (!cancelled) setIsSpeaking(true);
        },
        onEnd: scheduleNext,
        onError: () => {
          if (!cancelled) {
            clearTimers();
            setIsSpeaking(false);
          }
        },
      });
    };

    const startTimer = window.setTimeout(playLoop, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      clearTimers();
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [
    viewMode,
    activeSet,
    currentPhrase,
    autoLoop,
    isPausedManually,
    isComplete,
    selectedVoiceURI,
    speechRate,
    loopTick,
    clearTimers,
  ]);

  const handleToggleBrowseRepeat = useCallback(
    (phrase: HskPhraseItem) => {
      if (repeatingBrowseId === phrase.id) {
        stopAllSpeech();
        return;
      }
      const sessionId = ++browseSessionRef.current;
      clearTimers();
      stopMandarinSpeech();
      setIsSpeaking(false);
      setRepeatingBrowseId(phrase.id);

      const playLoop = () => {
        if (browseSessionRef.current !== sessionId) return;
        let ended = false;
        const scheduleNext = () => {
          if (ended || browseSessionRef.current !== sessionId) return;
          ended = true;
          clearTimers();
          replayTimerRef.current = window.setTimeout(playLoop, 850);
        };

        const maxDurationMs = Math.max(4500, phrase.zh.length * 900);
        safetyTimerRef.current = window.setTimeout(scheduleNext, maxDurationMs);

        speakMandarin({
          text: phrase.zh,
          voiceURI: selectedVoiceURI,
          rate: speechRate,
          onEnd: scheduleNext,
          onError: () => {
            if (browseSessionRef.current !== sessionId) return;
            clearTimers();
            setRepeatingBrowseId(null);
          },
        });
      };

      playLoop();
    },
    [repeatingBrowseId, stopAllSpeech, clearTimers, selectedVoiceURI, speechRate]
  );

  const handleSpeakTypePhrase = useCallback(() => {
    if (!currentPhrase) return;
    clearTimers();
    if (isSpeaking) {
      stopMandarinSpeech();
      setIsSpeaking(false);
      if (autoLoop && !isComplete) setIsPausedManually(true);
      return;
    }
    if (autoLoop && !isComplete) {
      setIsPausedManually(false);
      setLoopTick((t) => t + 1);
      return;
    }
    speakMandarin({
      text: currentPhrase.zh,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, [currentPhrase, isSpeaking, autoLoop, isComplete, clearTimers, selectedVoiceURI, speechRate]);

  // Alt+S shortcut inside Type Practice mode
  useEffect(() => {
    if (!activeSet || viewMode !== 'type') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSpeakTypePhrase();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSet, viewMode, handleSpeakTypePhrase]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (items.length === 0) return;
      clearTimers();
      stopMandarinSpeech();
      setIsSpeaking(false);
      setIsPausedManually(false);
      setTypedText('');
      setCurrentIndex((nextIdx + items.length) % items.length);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    },
    [items.length, clearTimers]
  );

  const handleShuffle = useCallback(() => {
    if (!activeSet) return;
    clearTimers();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setIsPausedManually(false);
    setItems([...activeSet.phrases].sort(() => Math.random() - 0.5));
    setCurrentIndex(0);
    setTypedText('');
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [activeSet, clearTimers]);

  const switchToTypeAt = useCallback(
    (phraseId?: number) => {
      stopAllSpeech();
      setIsPausedManually(false);
      setTypedText('');
      if (phraseId !== undefined && activeSet) {
        const idx = items.findIndex((p) => p.id === phraseId);
        setCurrentIndex(idx >= 0 ? idx : 0);
      }
      setViewMode('type');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    },
    [stopAllSpeech, activeSet, items]
  );

  // Sets Overview
  if (!activeSet) {
    const totalPhrases = sets.reduce((sum, s) => sum + s.phrases.length, 0);
    const pct = sets.length > 0 ? Math.round((completedSetNumbers.size / sets.length) * 100) : 0;

    return (
      <main className="collection-page">
        <div className="collection-header">
          <div>
            <h1>Everyday Phrases</h1>
            <p>20 phrases per set · Browse everyday HSK 4 expressions and practice by typing them.</p>
          </div>
          <div className="collection-stat">
            <strong>{completedSetNumbers.size}</strong> / {sets.length} sets ·{' '}
            <strong>{completedPhraseIds.size}</strong> / {totalPhrases} phrases
          </div>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--correct)' }} />
        </div>

        <div className="clean-list">
          {sets.map((set) => {
            const doneInSet = set.phrases.filter((p) => completedPhraseIds.has(p.id)).length;
            const isSetDone = completedSetNumbers.has(set.setNumber) || doneInSet === set.phrases.length;
            const preview = set.phrases
              .slice(0, 5)
              .map((p) => p.zh)
              .join(' · ');

            return (
              <div
                key={set.setNumber}
                className={`clean-list-row${isSetDone ? ' done' : ''}`}
                onClick={() => onSelectSet(set.setNumber)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSet(set.setNumber);
                  }
                }}
              >
                <button
                  type="button"
                  className={`clean-row-check${isSetDone ? ' done' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSetComplete(set.setNumber);
                  }}
                  title={isSetDone ? 'Marked complete (click to unmark)' : 'Mark set as complete'}
                  aria-label={
                    isSetDone ? `Unmark Phrase Set ${set.setNumber}` : `Mark Phrase Set ${set.setNumber} complete`
                  }
                >
                  {isSetDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                </button>

                <div className="clean-row-main">
                  <div className="clean-row-title-line">
                    <span className="clean-row-title">
                      Set {set.setNumber} · {set.title}
                    </span>
                    <span className="clean-row-sub">
                      Phrases {set.startIndex}–{set.endIndex}
                    </span>
                    <span
                      className="clean-row-sub"
                      style={{
                        color: doneInSet > 0 ? 'var(--correct)' : 'var(--text-muted)',
                        fontWeight: 600,
                      }}
                    >
                      · {doneInSet}/{set.phrases.length} practiced
                    </span>
                  </div>
                  <span className="clean-row-preview zh">{preview}</span>
                </div>

                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            );
          })}
        </div>
      </main>
    );
  }

  const doneInActiveSet = activeSet.phrases.filter((p) => completedPhraseIds.has(p.id)).length;
  const isActiveSetDone = completedSetNumbers.has(activeSet.setNumber);

  return (
    <main className="practice-main" style={{ gap: '18px', paddingTop: '20px' }}>
      {/* Top Bar */}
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
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              onSelectSet(null);
            }}
            style={navBtnStyle}
          >
            <ArrowLeft size={15} /> All Sets
          </button>

          <div
            role="group"
            aria-label="Phrase view mode"
            style={{
              display: 'inline-flex',
              padding: '3px',
              borderRadius: '9px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
              gap: '3px',
            }}
          >
            <button
              type="button"
              onClick={() => {
                stopAllSpeech();
                setViewMode('browse');
              }}
              style={segmentBtnStyle(viewMode === 'browse')}
            >
              <List size={14} /> Browse ({activeSet.phrases.length})
            </button>
            <button
              type="button"
              onClick={() => switchToTypeAt()}
              style={segmentBtnStyle(viewMode === 'type')}
            >
              <Keyboard size={14} /> Type Practice
            </button>
          </div>

          <span>
            <strong style={{ color: 'var(--text)' }}>Set {activeSet.setNumber}</strong> ·{' '}
            <strong style={{ color: 'var(--correct)' }}>{doneInActiveSet}</strong>/{activeSet.phrases.length} practiced
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
          <button type="button" onClick={() => setShowPinyin((v) => !v)} style={pillStyle(showPinyin)}>
            Pinyin
          </button>
          <button type="button" onClick={() => setShowEnglish((v) => !v)} style={pillStyle(showEnglish)}>
            English
          </button>
          <button
            type="button"
            onClick={() => onToggleSetComplete(activeSet.setNumber)}
            style={{
              ...navBtnStyle,
              borderColor: isActiveSetDone ? 'var(--correct)' : 'var(--border)',
              background: isActiveSetDone ? 'var(--correct-bg)' : 'var(--surface)',
              color: isActiveSetDone ? 'var(--correct)' : 'var(--text)',
            }}
          >
            <CheckCircle2 size={14} />
            {isActiveSetDone ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Browse View: All 20 Phrases */}
      {viewMode === 'browse' && (
        <section
          style={{
            width: '100%',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '14px 18px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: 'var(--text)' }}>
                Set {activeSet.setNumber}: {activeSet.title}
              </h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Click a phrase or speaker to repeat its sound, or click Type to practice.
              </span>
            </div>
            <button
              type="button"
              onClick={() => switchToTypeAt(activeSet.phrases[0]?.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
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
              <Keyboard size={15} /> Practice All {activeSet.phrases.length}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {activeSet.phrases.map((phrase, idx) => {
              const isDone = completedPhraseIds.has(phrase.id);
              const isRepeating = repeatingBrowseId === phrase.id;

              return (
                <div
                  key={phrase.id}
                  onClick={() => handleToggleBrowseRepeat(phrase)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleToggleBrowseRepeat(phrase);
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 18px',
                    borderBottom: idx < activeSet.phrases.length - 1 ? '1px solid var(--border)' : 'none',
                    background: isRepeating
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
                      onTogglePhraseComplete(phrase.id);
                    }}
                    title={isDone ? 'Practiced (click to unmark)' : 'Mark phrase practiced'}
                    aria-label={isDone ? `Unmark ${phrase.zh}` : `Mark ${phrase.zh} practiced`}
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
                    }}
                  >
                    {isDone ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                  </button>

                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          color: 'var(--text-muted)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {idx + 1}.
                      </span>
                      <span className="zh" style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text)' }}>
                        {phrase.zh}
                      </span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          padding: '1px 7px',
                          borderRadius: '999px',
                          background: 'var(--surface-muted)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {phrase.category}
                      </span>
                    </div>
                    {showPinyin && (
                      <div style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 500 }}>
                        {phrase.pinyin}
                      </div>
                    )}
                    {showEnglish && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {phrase.en}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      switchToTypeAt(phrase.id);
                    }}
                    style={{
                      ...navBtnStyle,
                      padding: '6px 10px',
                      fontSize: '0.78rem',
                      flexShrink: 0,
                    }}
                    title={`Practice typing ${phrase.zh}`}
                  >
                    <Keyboard size={13} /> Type
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleBrowseRepeat(phrase);
                    }}
                    title={isRepeating ? 'Stop repeating' : 'Repeat phrase sound'}
                    aria-label={isRepeating ? `Stop repeating ${phrase.zh}` : `Repeat ${phrase.zh}`}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: isRepeating ? '1px solid var(--accent)' : '1px solid var(--border)',
                      background: isRepeating ? 'var(--accent)' : 'var(--surface)',
                      color: isRepeating ? '#fff' : 'var(--text)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {isRepeating ? <Square size={12} /> : <Volume2 size={16} />}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Type Practice View */}
      {viewMode === 'type' && currentPhrase && (
        <>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              Phrase <strong style={{ color: 'var(--text)' }}>{currentIndex + 1}</strong> of {items.length}
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsPausedManually(false);
                  setAutoLoop((v) => !v);
                }}
                style={pillStyle(autoLoop)}
                title="Continuously repeat phrase while you type"
              >
                <Repeat size={13} /> Auto-loop
              </button>
              <button
                type="button"
                onClick={() => setHidePhrase((v) => !v)}
                style={pillStyle(hidePhrase)}
                title="Dictation mode: hide Chinese characters"
              >
                {hidePhrase ? <EyeOff size={13} /> : <Eye size={13} />}
                {hidePhrase ? 'Hidden' : 'Dictation'}
              </button>
              <button type="button" onClick={() => goToIndex(currentIndex - 1)} style={navBtnStyle}>
                <ChevronLeft size={16} /> Prev
              </button>
              <button type="button" onClick={handleShuffle} style={navBtnStyle}>
                <Shuffle size={14} /> Shuffle
              </button>
              <button type="button" onClick={() => goToIndex(currentIndex + 1)} style={navBtnStyle}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <section
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              gap: '16px',
              padding: '24px 0',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '999px',
                background: 'var(--surface-muted)',
                border: '1px solid var(--border)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              Everyday Phrase · {currentPhrase.category}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '18px',
                flexWrap: 'wrap',
              }}
            >
              <div
                className="zh"
                style={{
                  fontSize: 'clamp(2.1rem, 5vw, 3.2rem)',
                  fontWeight: 600,
                  lineHeight: 1.35,
                  letterSpacing: '0.04em',
                  filter: hidePhrase && !isComplete ? 'blur(9px)' : 'none',
                  userSelect: hidePhrase && !isComplete ? 'none' : 'text',
                  transition: 'filter 0.2s ease',
                }}
              >
                {Array.from(currentPhrase.zh).map((char, idx) => {
                  const typedChar = Array.from(typedText.replace(/\s+/g, ''))[idx];
                  let color = 'var(--text)';
                  let background = 'transparent';
                  let borderBottom = '2px solid transparent';

                  if (typedChar !== undefined) {
                    if (typedChar.toLowerCase() === char.toLowerCase()) {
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
                        padding: '0 2px',
                        transition: 'color 0.1s ease, background-color 0.1s ease',
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>

              <SpeakerButton
                isSpeaking={isSpeaking}
                onClick={handleSpeakTypePhrase}
                size="lg"
                title="Hear phrase pronunciation (Alt + S)"
              />
            </div>

            <div style={{ minHeight: '48px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {showPinyin && (
                <div style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 500 }}>
                  {currentPhrase.pinyin}
                </div>
              )}
              {showEnglish && (
                <div style={{ fontSize: '0.96rem', color: 'var(--text-muted)' }}>
                  {currentPhrase.en}
                </div>
              )}
            </div>
          </section>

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
              <span>Tip: Press Alt + S anytime to hear the phrase.</span>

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
        </>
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

function segmentBtnStyle(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 11px',
    borderRadius: '6px',
    border: 'none',
    background: active ? 'var(--surface)' : 'transparent',
    color: active ? 'var(--text)' : 'var(--text-muted)',
    fontWeight: 600,
    fontSize: '0.8rem',
    cursor: 'pointer',
    boxShadow: active ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
  };
}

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
