import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Repeat, RotateCcw } from 'lucide-react';
import { HskVocabWord } from '../types/hsk';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';
import { ChineseInput } from './ChineseInput';

const TARGET_REPS = 5;
const REPS_STORAGE_KEY = 'hsk4_word_reps_v1';

function loadReps(wordId: number): number {
  try {
    const raw = localStorage.getItem(REPS_STORAGE_KEY);
    if (!raw) return 0;
    const saved = JSON.parse(raw) as Record<string, number>;
    const reps = saved[String(wordId)];
    return typeof reps === 'number' && reps >= 0 && reps <= TARGET_REPS ? reps : 0;
  } catch {
    return 0;
  }
}

function saveReps(wordId: number, reps: number): void {
  try {
    const raw = localStorage.getItem(REPS_STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    saved[String(wordId)] = reps;
    localStorage.setItem(REPS_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // ignore storage errors
  }
}

interface WordDrillPracticeProps {
  word: HskVocabWord;
  headerLabel?: React.ReactNode;
  isWordCompleted: boolean;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  selectedVoiceURI: string;
  speechRate: number;
  onToggleWordComplete: (wordId: number) => void;
  onMarkWordComplete: (wordId: number) => void;
  onNextWord: () => void;
  onExitDrill: () => void;
}

export const WordDrillPractice: React.FC<WordDrillPracticeProps> = ({
  word,
  headerLabel,
  isWordCompleted,
  autoPlay,
  onToggleAutoPlay,
  selectedVoiceURI,
  speechRate,
  onToggleWordComplete,
  onMarkWordComplete,
  onNextWord,
  onExitDrill,
}) => {
  const [typedText, setTypedText] = useState('');
  const [repsDone, setRepsDone] = useState(() => loadReps(word.id));
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPausedManually, setIsPausedManually] = useState(false);
  const [loopTick, setLoopTick] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const replayTimerRef = useRef<number | null>(null);

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  // Restore saved reps when switching to another word
  useEffect(() => {
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setIsPausedManually(false);
    setTypedText('');
    setRepsDone(loadReps(word.id));
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [word.id, clearReplayTimer]);

  const isRepMatch = useMemo(() => {
    const clean = typedText.replace(/\s+/g, '').trim();
    return clean === word.simplified || clean === word.traditional;
  }, [typedText, word.simplified, word.traditional]);

  const isDrillFinished = repsDone >= TARGET_REPS;

  // When a rep is typed accurately, advance rep count (up to 5) and clear input for next rep
  useEffect(() => {
    if (!isRepMatch || isDrillFinished) return;
    const timer = window.setTimeout(() => {
      setRepsDone((prev) => {
        const next = Math.min(prev + 1, TARGET_REPS);
        saveReps(word.id, next);
        if (next >= TARGET_REPS) {
          onMarkWordComplete(word.id);
        }
        return next;
      });
      setTypedText('');
      inputRef.current?.focus();
    }, 260);
    return () => window.clearTimeout(timer);
  }, [isRepMatch, isDrillFinished, onMarkWordComplete, word.id]);

  // Auto-loop Mandarin audio while practicing the 5 reps
  useEffect(() => {
    clearReplayTimer();

    if (!autoPlay || isDrillFinished || isPausedManually) {
      if (isDrillFinished) {
        stopMandarinSpeech();
        setIsSpeaking(false);
      }
      return;
    }

    let cancelled = false;

    const playLoop = () => {
      if (cancelled) return;
      speakMandarin({
        text: word.simplified,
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
    isDrillFinished,
    word.simplified,
    selectedVoiceURI,
    speechRate,
    isPausedManually,
    loopTick,
    clearReplayTimer,
  ]);

  const handleSpeakerClick = useCallback(() => {
    clearReplayTimer();

    if (isSpeaking) {
      stopMandarinSpeech();
      setIsSpeaking(false);
      setIsPausedManually(true);
      return;
    }

    if (autoPlay && !isDrillFinished) {
      setIsPausedManually(false);
      setLoopTick((t) => t + 1);
      return;
    }

    speakMandarin({
      text: word.simplified,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, [
    clearReplayTimer,
    isSpeaking,
    autoPlay,
    isDrillFinished,
    word.simplified,
    selectedVoiceURI,
    speechRate,
  ]);

  return (
    <main className="practice-main">
      {/* Top Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              clearReplayTimer();
              stopMandarinSpeech();
              setIsSpeaking(false);
              onExitDrill();
            }}
            style={pillBtn(false)}
          >
            <ArrowLeft size={15} /> Back
          </button>
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {headerLabel ?? (
              <>
                Word <strong style={{ color: 'var(--text)' }}>#{word.id}</strong> · Type 5 times in
                a row
              </>
            )}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              setIsPausedManually(false);
              onToggleAutoPlay();
            }}
            style={pillBtn(autoPlay)}
          >
            <Repeat size={14} /> Auto-loop
          </button>

          <button
            type="button"
            onClick={() => onToggleWordComplete(word.id)}
            style={{
              ...pillBtn(false),
              borderColor: isWordCompleted ? 'var(--correct)' : 'var(--border)',
              background: isWordCompleted ? 'var(--correct-bg)' : 'var(--surface)',
              color: isWordCompleted ? 'var(--correct)' : 'var(--text)',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={14} />
            {isWordCompleted ? 'Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Center Word + 5x Rep Progress */}
      <section
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: '16px',
        }}
      >
        {/* 5-Repetition Indicator */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          {Array.from({ length: TARGET_REPS }).map((_, idx) => {
            const done = idx < repsDone;
            const active = idx === repsDone && !isDrillFinished;
            return (
              <div
                key={idx}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  border: done
                    ? '1.5px solid var(--correct)'
                    : active
                      ? '1.5px solid var(--accent)'
                      : '1px solid var(--border-strong)',
                  background: done
                    ? 'var(--correct)'
                    : active
                      ? 'var(--accent-soft)'
                      : 'var(--surface)',
                  color: done ? '#fff' : active ? 'var(--accent)' : 'var(--text-muted)',
                  transition: 'all 0.15s ease',
                }}
              >
                {done ? '✓' : idx + 1}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="zh" style={{ fontSize: 'clamp(2.5rem, 5vw, 3.8rem)', fontWeight: 600 }}>
            {Array.from(word.simplified).map((char, idx) => {
              const typedChar = Array.from(typedText.replace(/\s+/g, ''))[idx];
              let color = 'var(--text)';
              let bg = 'transparent';
              if (typedChar !== undefined) {
                color = typedChar === char ? 'var(--correct)' : 'var(--wrong)';
                bg = typedChar === char ? 'var(--correct-bg)' : 'var(--wrong-bg)';
              }
              return (
                <span
                  key={idx}
                  style={{ color, backgroundColor: bg, borderRadius: '6px', padding: '0 2px' }}
                >
                  {char}
                </span>
              );
            })}
          </div>
          <SpeakerButton isSpeaking={isSpeaking} onClick={handleSpeakerClick} size="lg" />
        </div>

        <div style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 500 }}>
          {word.pinyin}
        </div>
        <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '520px' }}>
          {word.meanings.join('; ')}
        </div>
      </section>

      {/* Bottom Input */}
      <section style={{ width: '100%' }}>
        <ChineseInput
          value={typedText}
          onChange={setTypedText}
          isComplete={isDrillFinished || isRepMatch}
          onEnterComplete={onNextWord}
          inputRef={inputRef}
        />

        <div
          style={{
            marginTop: '12px',
            minHeight: '32px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            {isDrillFinished
              ? 'Finished 5/5! Word marked complete.'
              : `Repetition ${repsDone + 1} of ${TARGET_REPS} — select any word from the side menu anytime.`}
          </span>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            {isDrillFinished && (
              <button
                type="button"
                onClick={() => {
                  setRepsDone(0);
                  saveReps(word.id, 0);
                  setTypedText('');
                  setIsPausedManually(false);
                  inputRef.current?.focus();
                }}
                style={pillBtn(false)}
              >
                <RotateCcw size={14} /> Practice 5 More
              </button>
            )}

            <button
              type="button"
              onClick={onNextWord}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 14px',
                borderRadius: '999px',
                border: 'none',
                background: isDrillFinished ? 'var(--correct)' : 'var(--surface-muted)',
                color: isDrillFinished ? '#fff' : 'var(--text)',
                fontWeight: 600,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              Next Word <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

function pillBtn(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 11px',
    borderRadius: '8px',
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-soft)' : 'var(--surface)',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    fontSize: '0.82rem',
    fontWeight: 500,
    cursor: 'pointer',
  };
}
