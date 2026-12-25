import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Keyboard,
  Loader2,
  PenLine,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { HSK4_WRITING_PROMPTS, HskWritingPrompt } from '../data/hsk4WritingPrompts';
import { DEEPSEEK_KEY_STORAGE, evaluateWritingWithDeepSeek, WritingFeedback } from '../utils/deepseek';
import { lookupPinyinCandidateDetails } from '../utils/pinyinIme';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';

const PUNCTUATION_MAP: Record<string, string> = {
  ',': '，',
  '.': '。',
  '?': '？',
  '!': '！',
  ';': '；',
  ':': '：',
};

interface WritingPracticeProps {
  completedPromptIds: Set<number>;
  onTogglePromptComplete: (promptId: number) => void;
  onMarkPromptComplete: (promptId: number) => void;
  selectedVoiceURI: string;
  speechRate: number;
}

function countChineseChars(text: string): number {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

export const WritingPractice: React.FC<WritingPracticeProps> = ({
  completedPromptIds,
  onTogglePromptComplete,
  onMarkPromptComplete,
  selectedVoiceURI,
  speechRate,
}) => {
  const [selectedPromptId, setSelectedPromptId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [feedbackByPrompt, setFeedbackByPrompt] = useState<Record<number, WritingFeedback>>({});

  // DeepSeek API Key (kept strictly in browser localStorage)
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(DEEPSEEK_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [showKeyInput, setShowKeyInput] = useState<boolean>(() => !apiKey);
  const [revealKey, setRevealKey] = useState(false);

  // Editor & IME state
  const [imeEnabled, setImeEnabled] = useState(true);
  const [pinyinBuffer, setPinyinBuffer] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  // Evaluation & audio state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [speakingTag, setSpeakingTag] = useState<'prompt' | 'draft' | 'improved' | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const selectedPrompt: HskWritingPrompt | undefined = useMemo(
    () => HSK4_WRITING_PROMPTS.find((p) => p.id === selectedPromptId),
    [selectedPromptId]
  );

  const candidates = useMemo(
    () => (imeEnabled ? lookupPinyinCandidateDetails(pinyinBuffer) : []),
    [imeEnabled, pinyinBuffer]
  );

  const saveApiKey = (nextKey: string) => {
    setApiKey(nextKey);
    try {
      if (nextKey.trim()) {
        localStorage.setItem(DEEPSEEK_KEY_STORAGE, nextKey.trim());
      } else {
        localStorage.removeItem(DEEPSEEK_KEY_STORAGE);
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleSpeak = (text: string, tag: 'prompt' | 'draft' | 'improved') => {
    if (!text.trim()) return;
    if (speakingTag === tag) {
      stopMandarinSpeech();
      setSpeakingTag(null);
      return;
    }
    speakMandarin({
      text,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setSpeakingTag(tag),
      onEnd: () => setSpeakingTag(null),
      onError: () => setSpeakingTag(null),
    });
  };

  const currentDraft = selectedPrompt ? drafts[selectedPrompt.id] ?? '' : '';
  const currentFeedback = selectedPrompt ? feedbackByPrompt[selectedPrompt.id] : undefined;
  const charCount = useMemo(() => countChineseChars(currentDraft), [currentDraft]);

  const updateDraft = (nextText: string) => {
    if (!selectedPrompt) return;
    setDrafts((prev) => ({ ...prev, [selectedPrompt.id]: nextText }));
  };

  const commitCandidate = (text: string, trailingPunct = '') => {
    updateDraft(currentDraft + text + trailingPunct);
    setPinyinBuffer('');
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isComposing || e.nativeEvent.isComposing) return;

    if (!imeEnabled) return;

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
      if (e.key === 'Enter') {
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
      updateDraft(currentDraft + PUNCTUATION_MAP[e.key]);
    }
  };

  const handleVerify = async () => {
    if (!selectedPrompt) return;
    setErrorMsg(null);
    if (!apiKey.trim()) {
      setShowKeyInput(true);
      setErrorMsg('Enter your DeepSeek API key above to verify your writing.');
      return;
    }
    setIsLoading(true);
    try {
      const result = await evaluateWritingWithDeepSeek(apiKey, selectedPrompt, currentDraft);
      setFeedbackByPrompt((prev) => ({ ...prev, [selectedPrompt.id]: result }));
      onMarkPromptComplete(selectedPrompt.id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reach DeepSeek API.');
    } finally {
      setIsLoading(false);
    }
  };

  // Topic List Grid View
  if (!selectedPrompt) {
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
              New HSK 4 Writing Subjects
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Pick a subject, write in Chinese, and verify your grammar &amp; vocabulary with
              DeepSeek AI.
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
            <span style={{ color: 'var(--correct)' }}>{completedPromptIds.size}</span> /{' '}
            {HSK4_WRITING_PROMPTS.length} topics completed
          </div>
        </div>

        <div className="stories-grid">
          {HSK4_WRITING_PROMPTS.map((prompt) => {
            const isDone = completedPromptIds.has(prompt.id);
            return (
              <div
                key={prompt.id}
                onClick={() => {
                  setSelectedPromptId(prompt.id);
                  setErrorMsg(null);
                  setPinyinBuffer('');
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPromptId(prompt.id);
                  }
                }}
                style={{
                  background: isDone ? 'var(--correct-bg)' : 'var(--surface)',
                  border: isDone ? '1.5px solid var(--correct)' : '1.5px solid var(--border)',
                  borderRadius: '16px',
                  padding: '20px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '14px',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: 'var(--accent)',
                        marginBottom: '6px',
                      }}
                    >
                      <PenLine size={13} />
                      Topic {prompt.id} · ~{prompt.recommendedChars} chars
                    </div>
                    <div className="zh" style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--text)' }}>
                      {prompt.titleZh}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {prompt.titleEn}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePromptComplete(prompt.id);
                    }}
                    title={isDone ? 'Marked complete (click to unmark)' : 'Mark topic complete'}
                    aria-label={isDone ? `Unmark ${prompt.titleEn}` : `Mark ${prompt.titleEn} complete`}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: '4px',
                      cursor: 'pointer',
                      color: isDone ? 'var(--correct)' : 'var(--border-strong)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>
                </div>

                <div
                  className="zh"
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                    lineHeight: 1.5,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {prompt.promptZh}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {prompt.targetWords.map((tw) => (
                    <span
                      key={tw.zh}
                      className="zh"
                      style={{
                        fontSize: '0.75rem',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: 'var(--surface-muted)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {tw.zh}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: isDone ? 'var(--correct)' : 'var(--accent)',
                    paddingTop: '4px',
                  }}
                >
                  <span>{isDone ? 'Completed' : 'Write Essay'}</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            );
          })}
        </div>
      </main>
    );
  }

  const isDone = completedPromptIds.has(selectedPrompt.id);
  const hasNext = selectedPrompt.id < HSK4_WRITING_PROMPTS.length;

  return (
    <main className="practice-main" style={{ justifyContent: 'flex-start' }}>
      {/* Top Navigation & DeepSeek Key Toggle */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              stopMandarinSpeech();
              setSpeakingTag(null);
              setSelectedPromptId(null);
            }}
            style={btnStyle(false)}
          >
            <ArrowLeft size={15} /> All Topics
          </button>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Topic <strong style={{ color: 'var(--text)' }}>{selectedPrompt.id}</strong> of{' '}
            {HSK4_WRITING_PROMPTS.length}
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setShowKeyInput((v) => !v)}
            style={btnStyle(showKeyInput || !apiKey.trim())}
          >
            <KeyRound size={14} />
            {apiKey.trim() ? 'DeepSeek Key Saved' : 'Set DeepSeek Key'}
          </button>

          <button
            type="button"
            onClick={() => onTogglePromptComplete(selectedPrompt.id)}
            style={{
              ...btnStyle(false),
              borderColor: isDone ? 'var(--correct)' : 'var(--border)',
              background: isDone ? 'var(--correct-bg)' : 'var(--surface)',
              color: isDone ? 'var(--correct)' : 'var(--text)',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={14} />
            {isDone ? 'Completed' : 'Mark Complete'}
          </button>

          {hasNext && (
            <button
              type="button"
              onClick={() => {
                stopMandarinSpeech();
                setSpeakingTag(null);
                setErrorMsg(null);
                setPinyinBuffer('');
                setSelectedPromptId(selectedPrompt.id + 1);
              }}
              style={btnStyle(false)}
            >
              Next Topic <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* DeepSeek API Key Panel */}
      {showKeyInput && (
        <section
          style={{
            background: 'var(--surface)',
            border: '1.5px solid var(--border)',
            borderRadius: '14px',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              DeepSeek API Key
            </span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Stored locally in your browser (`localStorage`) and sent only to api.deepseek.com.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <input
              type={revealKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => saveApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
              style={{
                flex: 1,
                minWidth: '200px',
                padding: '10px 12px',
                borderRadius: '10px',
                border: '1px solid var(--border-strong)',
                background: 'var(--surface-muted)',
                color: 'var(--text)',
                fontSize: '16px',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setRevealKey((v) => !v)}
              style={btnStyle(false)}
              title={revealKey ? 'Hide API key' : 'Show API key'}
            >
              {revealKey ? <EyeOff size={14} /> : <Eye size={14} />}
              {revealKey ? 'Hide' : 'Show'}
            </button>
            {apiKey && (
              <button
                type="button"
                onClick={() => saveApiKey('')}
                style={btnStyle(false)}
                title="Remove saved API key"
              >
                <Trash2 size={14} /> Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowKeyInput(false)}
              style={{
                ...btnStyle(true),
                fontWeight: 600,
              }}
            >
              Done
            </button>
          </div>
        </section>
      )}

      {/* Subject Prompt Card */}
      <section className="story-passage-card">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <h2 className="zh" style={{ margin: 0, fontSize: 'clamp(1.25rem, 2.8vw, 1.6rem)', fontWeight: 700 }}>
              {selectedPrompt.titleZh}
            </h2>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {selectedPrompt.titleEn}
            </div>
          </div>
          <SpeakerButton
            isSpeaking={speakingTag === 'prompt'}
            onClick={() => handleSpeak(selectedPrompt.promptZh, 'prompt')}
            size="md"
            title="Listen to the prompt in Mandarin"
          />
        </div>

        <p className="zh" style={{ margin: 0, fontSize: '1.08rem', lineHeight: 1.7 }}>
          {selectedPrompt.promptZh}
        </p>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          {selectedPrompt.promptEn}
        </p>

        {/* Suggested HSK 4 Target Words */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Try using:
          </span>
          {selectedPrompt.targetWords.map((tw) => {
            const used = currentDraft.includes(tw.zh);
            return (
              <button
                key={tw.zh}
                type="button"
                onClick={() => handleSpeak(tw.zh, 'prompt')}
                title={`${tw.pinyin} — ${tw.en} (click to hear)`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: used ? '1px solid var(--correct)' : '1px solid var(--border)',
                  background: used ? 'var(--correct-bg)' : 'var(--surface-muted)',
                  color: used ? 'var(--correct)' : 'var(--text)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                }}
              >
                <span className="zh" style={{ fontWeight: 600 }}>
                  {used ? '✓ ' : ''}
                  {tw.zh}
                </span>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{tw.pinyin}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Chinese Writing Area + Pinyin IME */}
      <section style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {imeEnabled && pinyinBuffer && (
          <div
            style={{
              background: 'var(--surface)',
              border: '1.5px solid var(--border-strong)',
              borderRadius: '14px',
              padding: '10px 14px',
              boxShadow: '0 8px 28px rgba(0, 0, 0, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '4px', fontSize: '0.82rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--accent)' }}>{pinyinBuffer}</span>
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
                    className="ime-candidate-btn"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitCandidate(cand.zh);
                    }}
                    style={{
                      border: idx === 0 ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                      background: idx === 0 ? 'var(--accent-soft)' : 'var(--surface-muted)',
                    }}
                  >
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: idx === 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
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
                  No match yet — keep typing pinyin
                </span>
              )}
            </div>
          </div>
        )}

        <textarea
          ref={textareaRef}
          lang="zh-CN"
          rows={5}
          value={currentDraft}
          onChange={(e) => updateDraft(e.target.value)}
          onCompositionStart={() => {
            setIsComposing(true);
            setPinyinBuffer('');
          }}
          onCompositionEnd={() => setIsComposing(false)}
          onKeyDown={handleTextareaKeyDown}
          placeholder="type your Chinese paragraph here..."
          className="zh writing-textarea"
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <strong style={{ color: charCount >= selectedPrompt.recommendedChars ? 'var(--correct)' : 'var(--text)' }}>
                {charCount}
              </strong>{' '}
              / {selectedPrompt.recommendedChars}+ Chinese characters
            </span>

            <button
              type="button"
              onClick={() => {
                setImeEnabled((v) => !v);
                setPinyinBuffer('');
                textareaRef.current?.focus();
              }}
              style={btnStyle(imeEnabled)}
            >
              <Keyboard size={14} />
              {imeEnabled ? '拼音 IME' : 'OS IME'}
            </button>

            {currentDraft.trim() && (
              <>
                <SpeakerButton
                  isSpeaking={speakingTag === 'draft'}
                  onClick={() => handleSpeak(currentDraft, 'draft')}
                  size="md"
                  title="Listen to your Chinese writing"
                />
                <button
                  type="button"
                  onClick={() => {
                    updateDraft('');
                    setPinyinBuffer('');
                    textareaRef.current?.focus();
                  }}
                  style={btnStyle(false)}
                  title="Clear draft"
                >
                  <RotateCcw size={14} /> Clear
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            disabled={isLoading || !currentDraft.trim()}
            onClick={handleVerify}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: isLoading || !currentDraft.trim() ? 'var(--border-strong)' : 'var(--accent)',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: isLoading || !currentDraft.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="spin" /> Verifying with DeepSeek...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Verify &amp; Get Feedback
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'var(--wrong-bg)',
              border: '1px solid var(--wrong)',
              color: 'var(--wrong)',
              fontSize: '0.88rem',
              fontWeight: 500,
            }}
          >
            {errorMsg}
          </div>
        )}
      </section>

      {/* DeepSeek AI Feedback Card */}
      {currentFeedback && (
        <section
          className="story-passage-card"
          style={{
            borderColor: 'var(--accent)',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={20} color="var(--accent)" />
              <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
                DeepSeek Examiner Feedback
              </h3>
            </div>
            {currentFeedback.score > 0 && (
              <span
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  background: currentFeedback.score >= 80 ? 'var(--correct-bg)' : 'var(--accent-soft)',
                  color: currentFeedback.score >= 80 ? 'var(--correct)' : 'var(--accent)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                }}
              >
                {currentFeedback.score} / 100 · {currentFeedback.levelAssessment}
              </span>
            )}
          </div>

          <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
            {currentFeedback.summary}
          </p>

          {currentFeedback.strengths.length > 0 && (
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--correct)', marginBottom: '6px' }}>
                Strengths
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                {currentFeedback.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {currentFeedback.corrections.length > 0 && (
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)', marginBottom: '8px' }}>
                Grammar &amp; Word Corrections
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {currentFeedback.corrections.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'var(--surface-muted)',
                      border: '1px solid var(--border)',
                      fontSize: '0.88rem',
                    }}
                  >
                    <div className="zh" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--wrong)', textDecoration: 'line-through' }}>
                        {c.original}
                      </span>
                      <span>→</span>
                      <strong style={{ color: 'var(--correct)' }}>{c.corrected}</strong>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                      {c.explanation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentFeedback.improvedVersion && (
            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--correct-bg)',
                border: '1px solid var(--correct)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--correct)' }}>
                  Natural HSK 4 Version
                </span>
                <SpeakerButton
                  isSpeaking={speakingTag === 'improved'}
                  onClick={() => handleSpeak(currentFeedback.improvedVersion, 'improved')}
                  size="md"
                  title="Listen to the polished HSK 4 version"
                />
              </div>
              <div className="zh" style={{ fontSize: '1.05rem', lineHeight: 1.75 }}>
                {currentFeedback.improvedVersion}
              </div>
            </div>
          )}

          {currentFeedback.nextTip && (
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              <strong>Tip:</strong> {currentFeedback.nextTip}
            </div>
          )}
        </section>
      )}
    </main>
  );
};

function btnStyle(active: boolean): React.CSSProperties {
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
