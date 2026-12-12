import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, RotateCcw, Sparkles } from 'lucide-react';
import { VocabSet } from '../utils/vocabMatching';
import { WordDrillPractice } from './WordDrillPractice';

const INDEX_STORAGE_KEY = 'hsk4_set_word_index_v1';

function loadSetWordIndex(setNumber: number): number {
  try {
    const raw = localStorage.getItem(INDEX_STORAGE_KEY);
    if (!raw) return 0;
    const saved = JSON.parse(raw) as Record<string, number>;
    const index = saved[String(setNumber)];
    return typeof index === 'number' && index >= 0 ? index : 0;
  } catch {
    return 0;
  }
}

function saveSetWordIndex(setNumber: number, index: number): void {
  try {
    const raw = localStorage.getItem(INDEX_STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    saved[String(setNumber)] = index;
    localStorage.setItem(INDEX_STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // ignore storage errors
  }
}

interface VocabSetPracticeProps {
  set: VocabSet;
  completedWordIds: Set<number>;
  hasNextSet: boolean;
  isSetCompleted: boolean;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  selectedVoiceURI: string;
  speechRate: number;
  onBackToSets: () => void;
  onMarkSetComplete: (setNumber: number) => void;
  onToggleWordComplete: (wordId: number) => void;
  onMarkWordComplete: (wordId: number) => void;
  onGoToNextSet: () => void;
  onActiveWordChange: (wordId: number | null) => void;
  jumpToWordId: number | null;
  onJumpHandled: () => void;
}

export const VocabSetPractice: React.FC<VocabSetPracticeProps> = ({
  set,
  completedWordIds,
  hasNextSet,
  isSetCompleted,
  autoPlay,
  onToggleAutoPlay,
  selectedVoiceURI,
  speechRate,
  onBackToSets,
  onMarkSetComplete,
  onToggleWordComplete,
  onMarkWordComplete,
  onGoToNextSet,
  onActiveWordChange,
  jumpToWordId,
  onJumpHandled,
}) => {
  const [wordIndex, setWordIndex] = useState(() => loadSetWordIndex(set.setNumber));
  const [finishedSet, setFinishedSet] = useState(false);

  useEffect(() => {
    const savedIndex = loadSetWordIndex(set.setNumber);
    setWordIndex(savedIndex < set.words.length ? savedIndex : 0);
    setFinishedSet(false);
  }, [set.setNumber, set.words.length]);

  useEffect(() => {
    saveSetWordIndex(set.setNumber, wordIndex);
  }, [set.setNumber, wordIndex]);

  const currentWord = set.words[wordIndex] ?? set.words[0];

  useEffect(() => {
    onActiveWordChange(currentWord?.id ?? null);
  }, [currentWord, onActiveWordChange]);

  useEffect(() => {
    if (jumpToWordId === null) return;
    const idx = set.words.findIndex((word) => word.id === jumpToWordId);
    if (idx >= 0) {
      setWordIndex(idx);
      setFinishedSet(false);
    }
    onJumpHandled();
  }, [jumpToWordId, set.words, onJumpHandled]);

  useEffect(() => {
    return () => onActiveWordChange(null);
  }, [onActiveWordChange]);

  const goToNextWord = useCallback(() => {
    if (wordIndex + 1 >= set.words.length) {
      onMarkSetComplete(set.setNumber);
      setFinishedSet(true);
      return;
    }
    setWordIndex((idx) => idx + 1);
  }, [wordIndex, set.words.length, set.setNumber, onMarkSetComplete]);

  if (finishedSet || !currentWord) {
    return (
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 16px',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            background: 'var(--surface)',
            border: '1.5px solid var(--correct)',
            borderRadius: '20px',
            padding: '36px 28px',
            textAlign: 'center',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.05)',
          }}
        >
          <Sparkles size={34} color="var(--correct)" style={{ marginBottom: '12px' }} />
          <h2 style={{ margin: '0 0 8px', fontSize: '1.4rem', fontWeight: 700 }}>
            Set {set.setNumber} Complete!
          </h2>
          <p style={{ margin: '0 0 24px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            You finished all {set.words.length} words in Set {set.setNumber} (Words{' '}
            {set.startIndex}–{set.endIndex}).{' '}
            {isSetCompleted ? 'It has been marked complete.' : 'Nice work!'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={onBackToSets}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid var(--border-strong)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              All Sets
            </button>
            <button
              type="button"
              onClick={() => {
                setWordIndex(0);
                setFinishedSet(false);
              }}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: '1px solid var(--border-strong)',
                background: 'var(--surface-muted)',
                color: 'var(--text)',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <RotateCcw size={15} /> Practice Again
            </button>
            {hasNextSet && (
              <button
                type="button"
                onClick={onGoToNextSet}
                style={{
                  padding: '10px 18px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'var(--correct)',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                Next Set <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <WordDrillPractice
      word={currentWord}
      headerLabel={
        <>
          Set {set.setNumber} · Word {wordIndex + 1} of {set.words.length} · Type 5 times in a row
        </>
      }
      isWordCompleted={completedWordIds.has(currentWord.id)}
      autoPlay={autoPlay}
      onToggleAutoPlay={onToggleAutoPlay}
      selectedVoiceURI={selectedVoiceURI}
      speechRate={speechRate}
      onToggleWordComplete={onToggleWordComplete}
      onMarkWordComplete={onMarkWordComplete}
      onNextWord={goToNextWord}
      onExitDrill={onBackToSets}
    />
  );
};
