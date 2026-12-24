import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { HskVocabWord } from '../types/hsk';
import { getHundredSentencesForWord } from '../data/wordSentenceBank';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';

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
  const [activeReadIndex, setActiveReadIndex] = useState<number | null>(null);
  const [isReadingAll, setIsReadingAll] = useState(false);

  const cancelReadRef = useRef(false);
  const playSessionRef = useRef(0);
  const readTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const allSentences = useMemo(() => getHundredSentencesForWord(word), [word]);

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

  // Reset reader when word changes
  useEffect(() => {
    playSessionRef.current += 1;
    cancelReadRef.current = true;
    clearReadTimers();
    stopMandarinSpeech();
    setIsReadingAll(false);
    setActiveReadIndex(null);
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

  return (
    <section
      style={{
        width: '100%',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}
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
          borderBottom: isExpanded ? '1px solid var(--border)' : 'none',
        }}
      >
        <button
          type="button"
          onClick={() => setIsExpanded((v) => !v)}
          style={{
            border: 'none',
            background: 'transparent',
            padding: 0,
            cursor: 'pointer',
            color: 'var(--text)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '0.94rem',
          }}
        >
          {isExpanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          <span>
            Sentences for <span className="zh">{word.simplified}</span>
          </span>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {allSentences.length}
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
        </div>
      </div>

      {/* Sentences List */}
      {isExpanded && (
        <div
          style={{
            maxHeight: '440px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {allSentences.map((s, idx) => {
            const isActive = activeReadIndex === idx;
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
                  background: isActive ? 'var(--accent-soft)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.14s ease',
                }}
              >
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' }}>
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
