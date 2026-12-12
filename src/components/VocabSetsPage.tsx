import React from 'react';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { VocabSet } from '../utils/vocabMatching';

interface VocabSetsPageProps {
  sets: VocabSet[];
  completedSetNumbers: Set<number>;
  onSelectSet: (setNumber: number) => void;
  onToggleSetComplete: (setNumber: number) => void;
}

export const VocabSetsPage: React.FC<VocabSetsPageProps> = ({
  sets,
  completedSetNumbers,
  onSelectSet,
  onToggleSetComplete,
}) => {
  return (
    <main style={{ flex: 1, padding: '24px 0 40px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
            New HSK 4 Vocabulary Sets
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            20 words per set · Click any set to practice Chinese ↔ English, or mark sets complete.
          </p>
        </div>

        <div
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <span style={{ color: 'var(--correct)' }}>{completedSetNumbers.size}</span> /{' '}
          {sets.length} sets completed
        </div>
      </div>

      <div className="sets-grid-vocab">
        {sets.map((set) => {
          const isDone = completedSetNumbers.has(set.setNumber);
          const preview = set.words
            .slice(0, 4)
            .map((w) => w.simplified)
            .join(' · ');

          return (
            <div
              key={set.setNumber}
              onClick={() => onSelectSet(set.setNumber)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectSet(set.setNumber);
                }
              }}
              style={{
                background: isDone ? 'var(--correct-bg)' : 'var(--surface)',
                border: isDone ? '1.5px solid var(--correct)' : '1.5px solid var(--border)',
                borderRadius: '14px',
                padding: '16px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                transition: 'transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>
                    Set {set.setNumber}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Words {set.startIndex}–{set.endIndex} ({set.words.length})
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSetComplete(set.setNumber);
                  }}
                  title={isDone ? 'Marked complete (click to unmark)' : 'Mark set as complete'}
                  aria-label={isDone ? `Unmark Set ${set.setNumber}` : `Mark Set ${set.setNumber} complete`}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: '4px',
                    cursor: 'pointer',
                    color: isDone ? 'var(--correct)' : 'var(--border-strong)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isDone ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </button>
              </div>

              <div
                className="zh"
                style={{
                  fontSize: '0.92rem',
                  color: 'var(--text-muted)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {preview}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: isDone ? 'var(--correct)' : 'var(--accent)',
                }}
              >
                <span>{isDone ? 'Completed' : 'Practice'}</span>
                <ArrowRight size={14} />
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};
