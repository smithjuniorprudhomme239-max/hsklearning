import React, { useEffect, useState } from 'react';
import { AudioLines, CheckCircle2, ChevronRight, Ear, Eye, EyeOff, RotateCcw, Volume2 } from 'lucide-react';
import {
  MANDARIN_TONES,
  SANDHI_RULES,
  SOUND_CONTRASTS,
  TONE_QUIZ_ITEMS,
} from '../data/toneLessons';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';

interface TonePronunciationPracticeProps {
  selectedVoiceURI: string;
}

type ToneTab = 'tones' | 'sandhi' | 'sounds' | 'quiz';

const TONE_OPTIONS: Array<{ tone: 1 | 2 | 3 | 4; label: string; mark: string; contour: string }> = [
  { tone: 1, label: '1st Tone', mark: 'ˉ', contour: 'High Flat (55)' },
  { tone: 2, label: '2nd Tone', mark: 'ˊ', contour: 'Rising (35)' },
  { tone: 3, label: '3rd Tone', mark: 'ˇ', contour: 'Dipping (214)' },
  { tone: 4, label: '4th Tone', mark: 'ˋ', contour: 'Falling (51)' },
];

export const TonePronunciationPractice: React.FC<TonePronunciationPracticeProps> = ({
  selectedVoiceURI,
}) => {
  const [activeTab, setActiveTab] = useState<ToneTab>('tones');
  const [rate, setRate] = useState<number>(1.0);
  const [activeAudioText, setActiveAudioText] = useState<string | null>(null);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedGuess, setSelectedGuess] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [hideCharInQuiz, setHideCharInQuiz] = useState(true);

  const currentQuiz = TONE_QUIZ_ITEMS[quizIndex] ?? TONE_QUIZ_ITEMS[0];

  useEffect(() => {
    return () => {
      stopMandarinSpeech();
    };
  }, []);

  const playSound = (text: string) => {
    setActiveAudioText(text);
    speakMandarin({
      text,
      voiceURI: selectedVoiceURI,
      rate,
      onStart: () => setActiveAudioText(text),
      onEnd: () => setActiveAudioText(null),
      onError: () => setActiveAudioText(null),
    });
  };

  const handleQuizGuess = (tone: 1 | 2 | 3 | 4) => {
    if (selectedGuess !== null) return;
    setSelectedGuess(tone);
    setQuizAnswered((n) => n + 1);
    if (tone === currentQuiz.correctTone) {
      setQuizScore((s) => s + 1);
    }
  };

  const nextQuizQuestion = () => {
    const nextIdx = (quizIndex + 1) % TONE_QUIZ_ITEMS.length;
    setQuizIndex(nextIdx);
    setSelectedGuess(null);
    playSound(TONE_QUIZ_ITEMS[nextIdx].zh);
  };

  return (
    <main style={{ flex: 1, padding: '20px 0 40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header & Sub-tabs */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AudioLines size={20} color="var(--accent)" />
            Mandarin Tones &amp; Pronunciation
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Tap any character or HSK 4 word to hear its pitch contour, study tone changes, and test your ear.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setRate((r) => (r === 1.0 ? 0.7 : 1.0))}
            style={tabBtnStyle(rate !== 1.0)}
            title="Toggle between normal speed and slow clarity speed"
          >
            Speed: {rate === 1.0 ? '1.0x Normal' : '0.7x Slow'}
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        <button type="button" onClick={() => setActiveTab('tones')} style={tabBtnStyle(activeTab === 'tones')}>
          4 Tones + Neutral
        </button>
        <button type="button" onClick={() => setActiveTab('sandhi')} style={tabBtnStyle(activeTab === 'sandhi')}>
          Tone Rules (Sandhi)
        </button>
        <button type="button" onClick={() => setActiveTab('sounds')} style={tabBtnStyle(activeTab === 'sounds')}>
          Tricky Sounds &amp; Pairs
        </button>
        <button type="button" onClick={() => setActiveTab('quiz')} style={tabBtnStyle(activeTab === 'quiz')}>
          <Ear size={14} /> Tone Quiz
        </button>
      </div>

      {/* TAB 1: 4 TONES + NEUTRAL */}
      {activeTab === 'tones' && (
        <div className="stories-grid">
          {MANDARIN_TONES.map((tone) => (
            <section
              key={tone.toneNumber}
              style={{
                background: 'var(--surface)',
                border: '1.5px solid var(--border)',
                borderRadius: '16px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent)' }}>
                    {tone.nameZh}
                  </div>
                  <h2 style={{ margin: '2px 0 0', fontSize: '1.05rem', fontWeight: 700 }}>
                    {tone.nameEn}
                  </h2>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {tone.pitchLabel}
                  </div>
                </div>

                {/* SVG Pitch Contour */}
                <svg
                  width="92"
                  height="56"
                  viewBox="0 0 100 60"
                  aria-label={`${tone.nameEn} pitch contour`}
                  style={{
                    background: 'var(--surface-muted)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)',
                    flexShrink: 0,
                  }}
                >
                  <line x1="8" y1="12" x2="92" y2="12" stroke="var(--border)" strokeDasharray="3 3" />
                  <line x1="8" y1="32" x2="92" y2="32" stroke="var(--border)" strokeDasharray="3 3" />
                  <line x1="8" y1="52" x2="92" y2="52" stroke="var(--border)" strokeDasharray="3 3" />
                  <polyline
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={tone.toneNumber === 0 ? '4 6' : undefined}
                    points={tone.svgPoints}
                  />
                </svg>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.55 }}>{tone.description}</p>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                  background: 'var(--surface-muted)',
                  padding: '8px 10px',
                  borderRadius: '8px',
                }}
              >
                <strong>Tip:</strong> {tone.tip}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                {tone.examples.map((ex) => {
                  const playing = activeAudioText === ex.zh;
                  return (
                    <button
                      key={ex.zh}
                      type="button"
                      onClick={() => playSound(ex.zh)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 10px',
                        borderRadius: '10px',
                        border: playing ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                        background: playing ? 'var(--accent-soft)' : 'var(--surface-muted)',
                        color: 'var(--text)',
                        cursor: 'pointer',
                        fontSize: '0.84rem',
                      }}
                    >
                      <Volume2 size={13} color={playing ? 'var(--accent)' : 'var(--text-muted)'} />
                      <span className="zh" style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {ex.zh}
                      </span>
                      <span style={{ color: 'var(--accent)', fontWeight: 500 }}>{ex.pinyin}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                        {ex.meaning}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* TAB 2: TONE RULES & SANDHI */}
      {activeTab === 'sandhi' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {SANDHI_RULES.map((rule) => (
            <section
              key={rule.id}
              className="story-passage-card"
              style={{ gap: '12px' }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>{rule.title}</h2>
                <span
                  style={{
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                  }}
                >
                  {rule.ruleSummary}
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                {rule.explanation}
              </p>

              <div className="sets-grid-vocab">
                {rule.examples.map((ex) => {
                  const playing = activeAudioText === ex.zh;
                  return (
                    <button
                      key={ex.zh}
                      type="button"
                      onClick={() => playSound(ex.zh)}
                      style={{
                        textAlign: 'left',
                        padding: '12px',
                        borderRadius: '12px',
                        border: playing ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                        background: playing ? 'var(--accent-soft)' : 'var(--surface-muted)',
                        color: 'var(--text)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span className="zh" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                          {ex.zh}
                        </span>
                        <Volume2 size={15} color={playing ? 'var(--accent)' : 'var(--text-muted)'} />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Written: <span style={{ textDecoration: 'line-through' }}>{ex.writtenPinyin}</span>
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--accent)', fontWeight: 600 }}>
                        Spoken: {ex.spokenPinyin}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{ex.meaning}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* TAB 3: TRICKY SOUNDS & MINIMAL PAIRS */}
      {activeTab === 'sounds' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {SOUND_CONTRASTS.map((group) => (
            <section key={group.id} className="story-passage-card" style={{ gap: '12px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>{group.title}</h2>
                <div style={{ fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600, marginTop: '3px' }}>
                  {group.focus}
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                {group.tip}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {group.pairs.map((pair, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                      gap: '10px',
                    }}
                  >
                    {[pair.left, pair.right].map((item) => {
                      const playing = activeAudioText === item.zh;
                      return (
                        <button
                          key={item.zh}
                          type="button"
                          onClick={() => playSound(item.zh)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            border: playing ? '1.5px solid var(--accent)' : '1px solid var(--border)',
                            background: playing ? 'var(--accent-soft)' : 'var(--surface-muted)',
                            color: 'var(--text)',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                              <span className="zh" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                                {item.zh}
                              </span>
                              <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem' }}>
                                {item.pinyin}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                              {item.meaning}
                            </div>
                          </div>
                          <Volume2 size={16} color={playing ? 'var(--accent)' : 'var(--text-muted)'} />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* TAB 4: TONE LISTENING QUIZ */}
      {activeTab === 'quiz' && (
        <section className="story-passage-card" style={{ alignItems: 'center', textAlign: 'center', padding: '28px 18px' }}>
          <div
            style={{
              width: '100%',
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
              Question {quizIndex + 1} of {TONE_QUIZ_ITEMS.length} · Score:{' '}
              <strong style={{ color: 'var(--correct)' }}>{quizScore}</strong> / {quizAnswered}
            </span>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setHideCharInQuiz((v) => !v)}
                style={tabBtnStyle(hideCharInQuiz)}
              >
                {hideCharInQuiz ? <EyeOff size={14} /> : <Eye size={14} />}
                {hideCharInQuiz ? 'Ear Only' : 'Show Hanzi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizIndex(0);
                  setSelectedGuess(null);
                  setQuizScore(0);
                  setQuizAnswered(0);
                }}
                style={tabBtnStyle(false)}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Listen and choose which Mandarin tone you hear:
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <span
                className="zh"
                style={{
                  fontSize: 'clamp(2.4rem, 5vw, 3.4rem)',
                  fontWeight: 700,
                  filter: hideCharInQuiz && selectedGuess === null ? 'blur(10px)' : 'none',
                  userSelect: hideCharInQuiz && selectedGuess === null ? 'none' : 'text',
                  transition: 'filter 0.2s ease',
                }}
              >
                {currentQuiz.zh}
              </span>
              <SpeakerButton
                isSpeaking={activeAudioText === currentQuiz.zh}
                onClick={() => playSound(currentQuiz.zh)}
                size="lg"
                title="Play syllable"
              />
            </div>
          </div>

          <div
            style={{
              width: '100%',
              maxWidth: '580px',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px',
              marginTop: '10px',
            }}
          >
            {TONE_OPTIONS.map((opt) => {
              const isChosen = selectedGuess === opt.tone;
              const isAnswer = currentQuiz.correctTone === opt.tone;
              let border = '1.5px solid var(--border)';
              let bg = 'var(--surface-muted)';
              let color = 'var(--text)';

              if (selectedGuess !== null) {
                if (isAnswer) {
                  border = '1.5px solid var(--correct)';
                  bg = 'var(--correct-bg)';
                  color = 'var(--correct)';
                } else if (isChosen) {
                  border = '1.5px solid var(--wrong)';
                  bg = 'var(--wrong-bg)';
                  color = 'var(--wrong)';
                }
              }

              return (
                <button
                  key={opt.tone}
                  type="button"
                  onClick={() => handleQuizGuess(opt.tone)}
                  style={{
                    padding: '14px 12px',
                    borderRadius: '12px',
                    border,
                    background: bg,
                    color,
                    cursor: selectedGuess === null ? 'pointer' : 'default',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    {opt.label} ({opt.mark})
                  </span>
                  <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>{opt.contour}</span>
                </button>
              );
            })}
          </div>

          {selectedGuess !== null && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
              <div
                style={{
                  padding: '10px 16px',
                  borderRadius: '12px',
                  background:
                    selectedGuess === currentQuiz.correctTone
                      ? 'var(--correct-bg)'
                      : 'var(--wrong-bg)',
                  border:
                    selectedGuess === currentQuiz.correctTone
                      ? '1px solid var(--correct)'
                      : '1px solid var(--wrong)',
                  fontSize: '0.92rem',
                }}
              >
                {selectedGuess === currentQuiz.correctTone ? (
                  <strong style={{ color: 'var(--correct)' }}>
                    <CheckCircle2 size={15} style={{ verticalAlign: 'text-bottom', marginRight: '5px' }} />
                    Correct!
                  </strong>
                ) : (
                  <strong style={{ color: 'var(--wrong)' }}>
                    Not quite — that was {(['', '1st', '2nd', '3rd', '4th'] as const)[currentQuiz.correctTone]} tone:
                  </strong>
                )}{' '}
                <span className="zh" style={{ fontWeight: 700 }}>
                  {currentQuiz.zh}
                </span>{' '}
                (<span style={{ color: 'var(--accent)' }}>{currentQuiz.pinyin}</span>) —{' '}
                {currentQuiz.meaning}
              </div>

              <button
                type="button"
                onClick={nextQuizQuestion}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  borderRadius: '999px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Next Question <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
      )}
    </main>
  );
};

function tabBtnStyle(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '7px 13px',
    borderRadius: '9px',
    border: active ? '1.5px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-soft)' : 'var(--surface)',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
  };
}
