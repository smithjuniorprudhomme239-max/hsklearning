import React, { useMemo, useState } from 'react';
import { Keyboard, RotateCcw } from 'lucide-react';
import { lookupPinyinCandidateDetails } from '../utils/pinyinIme';

interface ChineseInputProps {
  value: string;
  onChange: (nextValue: string) => void;
  isComplete: boolean;
  onEnterComplete: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

const PUNCTUATION_MAP: Record<string, string> = {
  ',': '，',
  '.': '。',
  '?': '？',
  '!': '！',
  ';': '；',
  ':': '：',
};

export const ChineseInput: React.FC<ChineseInputProps> = ({
  value,
  onChange,
  isComplete,
  onEnterComplete,
  inputRef,
}) => {
  const [imeEnabled, setImeEnabled] = useState(true);
  const [pinyinBuffer, setPinyinBuffer] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  const candidates = useMemo(
    () => (imeEnabled ? lookupPinyinCandidateDetails(pinyinBuffer) : []),
    [imeEnabled, pinyinBuffer]
  );

  const commitCandidate = (text: string, trailingPunct = '') => {
    onChange(value + text + trailingPunct);
    setPinyinBuffer('');
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Never intercept when native OS Chinese IME is actively composing
    if (isComposing || e.nativeEvent.isComposing) return;

    if (e.key === 'Enter') {
      if (pinyinBuffer) {
        e.preventDefault();
        commitCandidate(candidates[0]?.zh ?? pinyinBuffer);
        return;
      }
      if (isComplete) {
        e.preventDefault();
        onEnterComplete();
      }
      return;
    }

    if (!imeEnabled) return;

    // Single lowercase a-z letter -> append to pinyin buffer
    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      setPinyinBuffer((prev) => prev + e.key.toLowerCase());
      return;
    }

    if (pinyinBuffer) {
      if (e.key === 'Backspace') {
        e.preventDefault();
        setPinyinBuffer((prev) => prev.slice(0, -1));
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setPinyinBuffer('');
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        commitCandidate(candidates[0]?.zh ?? pinyinBuffer);
        return;
      }
      if (/^[1-7]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (candidates[idx]) {
          e.preventDefault();
          commitCandidate(candidates[idx].zh);
          return;
        }
      }
      if (PUNCTUATION_MAP[e.key]) {
        e.preventDefault();
        commitCandidate(candidates[0]?.zh ?? pinyinBuffer, PUNCTUATION_MAP[e.key]);
        return;
      }
    } else if (PUNCTUATION_MAP[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      onChange(value + PUNCTUATION_MAP[e.key]);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* HSK-style Pinyin Candidate Bar */}
      {imeEnabled && pinyinBuffer && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            left: 0,
            right: 0,
            background: 'var(--surface)',
            border: '1.5px solid var(--border-strong)',
            borderRadius: '14px',
            padding: '10px 14px',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.08)',
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '4px',
              fontSize: '0.82rem',
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--accent)', letterSpacing: '0.03em' }}>
              {pinyinBuffer}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
              Space or 1–7 to select · Esc to cancel
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {candidates.length > 0 ? (
              candidates.map((cand, idx) => (
                <button
                  key={`${cand.zh}-${idx}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitCandidate(cand.zh);
                  }}
                  className="ime-candidate-btn"
                  style={{
                    border: idx === 0 ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                    background: idx === 0 ? 'var(--accent-soft)' : 'var(--surface-muted)',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: idx === 0 ? 'var(--accent)' : 'var(--text-muted)',
                    }}
                  >
                    {idx + 1}.
                  </span>
                  <span className="zh" style={{ fontWeight: 500 }}>
                    {cand.zh}
                  </span>
                  {cand.meaning && (
                    <span
                      style={{
                        fontSize: '0.76rem',
                        fontWeight: 400,
                        color: 'var(--text-muted)',
                      }}
                    >
                      {cand.meaning}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                No match yet — keep typing pinyin or press Space
              </span>
            )}
          </div>
        </div>
      )}

      {/* Main "type here in chinese" Input Box */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <input
          ref={inputRef}
          type="text"
          lang="zh-CN"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onCompositionStart={() => {
            setIsComposing(true);
            setPinyinBuffer('');
          }}
          onCompositionEnd={() => setIsComposing(false)}
          onKeyDown={handleKeyDown}
          placeholder="type here in chinese"
          autoFocus
          className="zh chinese-input-field"
          style={{
            border: isComplete
              ? '2px solid var(--correct)'
              : '1.5px solid var(--border-strong)',
            background: isComplete ? 'var(--correct-bg)' : 'var(--surface)',
          }}
        />

        <div
          style={{
            position: 'absolute',
            right: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setImeEnabled((v) => !v);
              setPinyinBuffer('');
              inputRef.current?.focus();
            }}
            title={
              imeEnabled
                ? 'Built-in HSK Pinyin IME is ON (click to use OS keyboard only)'
                : 'Using OS keyboard directly (click to enable built-in HSK Pinyin IME)'
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 10px',
              borderRadius: '8px',
              border: imeEnabled ? '1px solid var(--accent)' : '1px solid var(--border)',
              background: imeEnabled ? 'var(--accent-soft)' : 'var(--surface-muted)',
              color: imeEnabled ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Keyboard size={14} />
            {imeEnabled ? '拼音 IME' : 'OS IME'}
          </button>

          {(value || pinyinBuffer) && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setPinyinBuffer('');
                inputRef.current?.focus();
              }}
              title="Clear input"
              aria-label="Clear input"
              style={{
                border: 'none',
                background: 'var(--surface-muted)',
                color: 'var(--text-muted)',
                borderRadius: '8px',
                width: 32,
                height: 32,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
