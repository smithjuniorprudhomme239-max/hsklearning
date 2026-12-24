import React from 'react';
import { CheckCircle2, ChevronRight, Circle } from 'lucide-react';
import { SentenceSet } from '../utils/vocabMatching';

interface SentenceSetsPageProps {
  sets: SentenceSet[];
  completedSetNumbers: Set<number>;
  onSelectSet: (setNumber: number) => void;
  onToggleSetComplete: (setNumber: number) => void;
}

export const SentenceSetsPage: React.FC<SentenceSetsPageProps> = ({
  sets,
  completedSetNumbers,
  onSelectSet,
  onToggleSetComplete,
}) => {
  const pct = sets.length > 0 ? Math.round((completedSetNumbers.size / sets.length) * 100) : 0;

  return (
    <main className="collection-page">
      <div className="collection-header">
        <div>
          <h1>Sentence Sets</h1>
          <p>10 sentences per set · Practice listening and typing in Chinese.</p>
        </div>
        <div className="collection-stat">
          <strong>{completedSetNumbers.size}</strong> / {sets.length} completed
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--correct)' }} />
      </div>

      <div className="clean-list">
        {sets.map((set) => {
          const isDone = completedSetNumbers.has(set.setNumber);
          const preview = set.sentences
            .slice(0, 5)
            .map((s) => s.word)
            .join(' · ');

          return (
            <div
              key={set.setNumber}
              className={`clean-list-row${isDone ? ' done' : ''}`}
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
                className={`clean-row-check${isDone ? ' done' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSetComplete(set.setNumber);
                }}
                title={isDone ? 'Marked complete (click to unmark)' : 'Mark set as complete'}
                aria-label={
                  isDone ? `Unmark Sentence Set ${set.setNumber}` : `Mark Sentence Set ${set.setNumber} complete`
                }
              >
                {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
              </button>

              <div className="clean-row-main">
                <div className="clean-row-title-line">
                  <span className="clean-row-title">Set {set.setNumber}</span>
                  <span className="clean-row-sub">
                    Sentences {set.startIndex}–{set.endIndex}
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
};
