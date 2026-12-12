import React, { useMemo, useState } from 'react';
import { Search, X, Volume2, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { HskVocabWord } from '../types/hsk';

interface VocabDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  words: HskVocabWord[];
  title?: string;
  hint?: string;
  activeWordId?: number | null;
  completedWordIds: Set<number>;
  onToggleWordComplete: (wordId: number) => void;
  onSpeakWord: (text: string) => void;
  onPracticeWord: (word: HskVocabWord) => void;
}

export const VocabDrawer: React.FC<VocabDrawerProps> = ({
  isOpen,
  onClose,
  words,
  title,
  hint,
  activeWordId,
  completedWordIds,
  onToggleWordComplete,
  onSpeakWord,
  onPracticeWord,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) =>
        String(w.id) === q ||
        w.simplified.includes(q) ||
        w.pinyin.toLowerCase().includes(q) ||
        w.meanings.some((m) => m.toLowerCase().includes(q))
    );
  }, [query, words]);

  if (!isOpen) return null;

  return (
    <>
      <div className="vocab-drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside aria-label="New HSK 4 Vocabulary Side Menu" className="vocab-drawer">
      <div
        style={{
          padding: '16px 18px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>
            {title ?? `New HSK 4 (${words.length} words)`}
          </h2>
          <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--correct)' }}>{completedWordIds.size}</strong> /{' '}
            {words.length} completed · {hint ?? 'Stays open while practicing'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close vocabulary list"
          style={{
            border: 'none',
            background: 'var(--surface-muted)',
            borderRadius: '8px',
            width: 32,
            height: 32,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text)',
            flexShrink: 0,
          }}
        >
          <X size={18} />
        </button>
      </div>

      <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--border)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'var(--surface-muted)',
            borderRadius: '10px',
            padding: '8px 12px',
            border: '1px solid var(--border)',
          }}
        >
          <Search size={15} color="var(--text-muted)" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search #, Hanzi, pinyin, or English..."
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              width: '100%',
              fontSize: '16px',
              color: 'var(--text)',
            }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 14px 24px' }}>
        {filtered.map((item) => {
          const isActive = activeWordId === item.id;
          const isDone = completedWordIds.has(item.id);

          return (
            <div
              key={item.id}
              onClick={() => onPracticeWord(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onPracticeWord(item);
                }
              }}
              role="button"
              tabIndex={0}
              title={`Practice ${item.simplified}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '10px 8px',
                marginBottom: '4px',
                borderRadius: '10px',
                cursor: 'pointer',
                border: isActive
                  ? '1.5px solid var(--accent)'
                  : '1px solid transparent',
                background: isActive
                  ? 'var(--accent-soft)'
                  : isDone
                    ? 'var(--correct-bg)'
                    : 'transparent',
                borderBottom: isActive ? undefined : '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWordComplete(item.id);
                }}
                title={isDone ? 'Marked complete (click to unmark)' : 'Mark word complete'}
                aria-label={isDone ? `Unmark ${item.simplified}` : `Mark ${item.simplified} complete`}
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
                {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
              </button>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 7px' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {item.id}.
                  </span>
                  <span className="zh" style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                    {item.simplified}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{item.pinyin}</span>
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-muted)',
                    marginTop: '2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {item.meanings.join('; ')}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeakWord(item.simplified);
                  }}
                  title="Listen"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--surface)',
                    borderRadius: '7px',
                    width: 32,
                    height: 32,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text)',
                  }}
                >
                  <Volume2 size={14} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPracticeWord(item);
                  }}
                  title="Practice this word 5 times"
                  style={{
                    border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                    background: isActive ? 'var(--accent)' : 'var(--surface-muted)',
                    color: isActive ? '#fff' : 'var(--text)',
                    borderRadius: '7px',
                    padding: '5px 9px',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    cursor: 'pointer',
                  }}
                >
                  Practice <ArrowRight size={12} />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '32px' }}>
            No matching HSK 4 words found.
          </p>
        )}
      </div>
      </aside>
    </>
  );
};
