import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { HskStory } from '../data/hsk4Stories';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';
import { ChineseInput } from './ChineseInput';

interface StoryPracticeProps {
  story: HskStory;
  hasNextStory: boolean;
  isStoryCompleted: boolean;
  autoPlay: boolean;
  onToggleAutoPlay: () => void;
  selectedVoiceURI: string;
  speechRate: number;
  onBackToStories: () => void;
  onMarkStoryComplete: (storyId: number) => void;
  onGoToNextStory: () => void;
}

function stripTrailingPunctuation(str: string): string {
  return str.trim().replace(/[。？！，、；：“”‘’.,!?;:'"\s]+$/g, '');
}

function normalizeForCompare(str: string): string {
  return str
    .replace(/\s+/g, '')
    .replace(/,/g, '，')
    .replace(/\./g, '。')
    .replace(/\?/g, '？')
    .replace(/!/g, '！');
}

export const StoryPractice: React.FC<StoryPracticeProps> = ({
  story,
  hasNextStory,
  isStoryCompleted,
  autoPlay,
  onToggleAutoPlay,
  selectedVoiceURI,
  speechRate,
  onBackToStories,
  onMarkStoryComplete,
  onGoToNextStory,
}) => {
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [hidePassage, setHidePassage] = useState(false);
  const [finishedStory, setFinishedStory] = useState(false);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isReadingWholeStory, setIsReadingWholeStory] = useState(false);
  const [clickedSentenceIdx, setClickedSentenceIdx] = useState<number | null>(null);
  const [clickPlayTick, setClickPlayTick] = useState(0);
  const [isPausedManually, setIsPausedManually] = useState(false);
  const [loopTick, setLoopTick] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const replayTimerRef = useRef<number | null>(null);

  const currentSentence = story.sentences[sentenceIndex] ?? story.sentences[0];

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  // Reset when switching stories
  useEffect(() => {
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setIsReadingWholeStory(false);
    setClickedSentenceIdx(null);
    setIsPausedManually(false);
    setSentenceIndex(0);
    setTypedText('');
    setFinishedStory(false);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }, [story.id, clearReplayTimer]);

  const normalizedTyped = useMemo(() => normalizeForCompare(typedText), [typedText]);
  const isComplete = useMemo(() => {
    if (!currentSentence) return false;
    const target = currentSentence.zh;
    return (
      normalizedTyped === target ||
      (stripTrailingPunctuation(normalizedTyped).length > 0 &&
        stripTrailingPunctuation(normalizedTyped) === stripTrailingPunctuation(target))
    );
  }, [normalizedTyped, currentSentence]);

  const advanceSentence = useCallback(() => {
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setIsReadingWholeStory(false);
    setClickedSentenceIdx(null);
    setIsPausedManually(false);

    if (sentenceIndex + 1 >= story.sentences.length) {
      setFinishedStory(true);
      onMarkStoryComplete(story.id);
      return;
    }

    setSentenceIndex((idx) => idx + 1);
    setTypedText('');
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }, [sentenceIndex, story.sentences.length, story.id, onMarkStoryComplete, clearReplayTimer]);

  // Automatically move to the next sentence of the passage when the user finishes typing it
  useEffect(() => {
    if (!isComplete || finishedStory) return;
    const timer = window.setTimeout(() => {
      advanceSentence();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isComplete, finishedStory, advanceSentence]);

  // Read a single clicked sentence from the passage
  useEffect(() => {
    if (clickedSentenceIdx === null) return;
    const target = story.sentences[clickedSentenceIdx];
    if (!target) return;

    clearReplayTimer();
    let cancelled = false;

    speakMandarin({
      text: target.zh,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => {
        if (!cancelled) setIsSpeaking(true);
      },
      onEnd: () => {
        if (!cancelled) {
          setIsSpeaking(false);
          setClickedSentenceIdx(null);
        }
      },
      onError: () => {
        if (!cancelled) {
          setIsSpeaking(false);
          setClickedSentenceIdx(null);
        }
      },
    });

    return () => {
      cancelled = true;
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [clickedSentenceIdx, clickPlayTick, story.sentences, selectedVoiceURI, speechRate, clearReplayTimer]);

  // Read the entire story from start to finish when "Read Whole Story" is active
  useEffect(() => {
    if (!isReadingWholeStory) return;

    clearReplayTimer();
    let cancelled = false;

    const speakStep = (idx: number) => {
      if (cancelled || idx >= story.sentences.length) {
        if (!cancelled) {
          setIsReadingWholeStory(false);
          setIsSpeaking(false);
        }
        return;
      }

      speakMandarin({
        text: story.sentences[idx].zh,
        voiceURI: selectedVoiceURI,
        rate: speechRate,
        onStart: () => {
          if (!cancelled) setIsSpeaking(true);
        },
        onEnd: () => {
          if (cancelled) return;
          setIsSpeaking(false);
          window.setTimeout(() => speakStep(idx + 1), 350);
        },
        onError: () => {
          if (!cancelled) {
            setIsSpeaking(false);
            setIsReadingWholeStory(false);
          }
        },
      });
    };

    speakStep(0);

    return () => {
      cancelled = true;
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [isReadingWholeStory, story.sentences, selectedVoiceURI, speechRate, clearReplayTimer]);

  // Read the full current sentence of the passage and keep replaying until finished typing
  useEffect(() => {
    clearReplayTimer();

    if (
      !autoPlay ||
      isComplete ||
      finishedStory ||
      !currentSentence ||
      isPausedManually ||
      isReadingWholeStory ||
      clickedSentenceIdx !== null
    ) {
      if (isComplete || finishedStory) {
        stopMandarinSpeech();
        setIsSpeaking(false);
      }
      return;
    }

    let cancelled = false;

    const playLoop = () => {
      if (cancelled) return;
      speakMandarin({
        text: currentSentence.zh,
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

    const startTimer = window.setTimeout(playLoop, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      clearReplayTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [
    autoPlay,
    isComplete,
    finishedStory,
    currentSentence,
    selectedVoiceURI,
    speechRate,
    isPausedManually,
    isReadingWholeStory,
    clickedSentenceIdx,
    loopTick,
    clearReplayTimer,
  ]);

  const handleSentenceClick = useCallback(
    (sIdx: number) => {
      clearReplayTimer();
      setIsReadingWholeStory(false);
      setIsPausedManually(false);
      setClickedSentenceIdx(sIdx);
      setClickPlayTick((t) => t + 1);
    },
    [clearReplayTimer]
  );

  const handleSpeakerClick = useCallback(() => {
    if (!currentSentence) return;
    setIsReadingWholeStory(false);
    setClickedSentenceIdx(null);
    clearReplayTimer();

    if (isSpeaking) {
      stopMandarinSpeech();
      setIsSpeaking(false);
      setIsPausedManually(true);
      return;
    }

    if (autoPlay && !isComplete) {
      setIsPausedManually(false);
      setLoopTick((t) => t + 1);
      return;
    }

    speakMandarin({
      text: currentSentence.zh,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, [
    currentSentence,
    clearReplayTimer,
    isSpeaking,
    autoPlay,
    isComplete,
    selectedVoiceURI,
    speechRate,
  ]);

  if (finishedStory) {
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
            maxWidth: '500px',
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
          <h2 className="zh" style={{ margin: '0 0 4px', fontSize: '1.45rem', fontWeight: 700 }}>
            {story.titleZh}
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
            {story.titleEn} — Story Complete!
          </p>
          <p style={{ margin: '0 0 24px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            You read and typed all {story.sentences.length} sentences in this HSK 4 story. It has
            been marked complete.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={onBackToStories}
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
              All Stories
            </button>
            <button
              type="button"
              onClick={() => {
                setSentenceIndex(0);
                setTypedText('');
                setFinishedStory(false);
                window.setTimeout(() => inputRef.current?.focus(), 40);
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
            {hasNextStory && (
              <button
                type="button"
                onClick={onGoToNextStory}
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
                Next Story <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="practice-main">
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              clearReplayTimer();
              stopMandarinSpeech();
              setIsSpeaking(false);
              onBackToStories();
            }}
            style={btnStyle(false)}
          >
            <ArrowLeft size={15} /> All Stories
          </button>
          <div>
            <span className="zh" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>
              {story.titleZh}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
              · Sentence {sentenceIndex + 1} of {story.sentences.length}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              setIsPausedManually(false);
              onToggleAutoPlay();
            }}
            style={btnStyle(autoPlay)}
            title="Automatically keep reading current sentence until finished typing"
          >
            <Repeat size={14} /> Auto-loop
          </button>
          <button type="button" onClick={() => setShowPinyin((v) => !v)} style={btnStyle(showPinyin)}>
            Pinyin
          </button>
          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            style={btnStyle(showEnglish)}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setHidePassage((v) => !v)}
            style={btnStyle(hidePassage)}
            title="Dictation mode: hide Chinese text"
          >
            {hidePassage ? <EyeOff size={14} /> : <Eye size={14} />}
            {hidePassage ? 'Hidden' : 'Dictation'}
          </button>
          <button
            type="button"
            onClick={() => onMarkStoryComplete(story.id)}
            style={{
              ...btnStyle(false),
              borderColor: isStoryCompleted ? 'var(--correct)' : 'var(--border)',
              background: isStoryCompleted ? 'var(--correct-bg)' : 'var(--surface)',
              color: isStoryCompleted ? 'var(--correct)' : 'var(--text)',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={14} />
            {isStoryCompleted ? 'Story Completed' : 'Mark Complete'}
          </button>
        </div>
      </div>

      {/* Full Story Passage */}
      <section className="story-passage-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {story.titleEn}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => {
                clearReplayTimer();
                setClickedSentenceIdx(null);
                if (isReadingWholeStory) {
                  stopMandarinSpeech();
                  setIsReadingWholeStory(false);
                  setIsSpeaking(false);
                } else {
                  setIsReadingWholeStory(true);
                }
              }}
              style={{
                ...btnStyle(isReadingWholeStory),
                fontWeight: 600,
              }}
              title="Read the entire story from start to finish"
            >
              {isReadingWholeStory ? <Square size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
              {isReadingWholeStory ? 'Stop Story' : 'Read Whole Story'}
            </button>
            <SpeakerButton
              isSpeaking={isSpeaking && !isReadingWholeStory}
              onClick={handleSpeakerClick}
              size="md"
              title="Read current sentence in normal tone"
            />
          </div>
        </div>

        <div
          className="zh"
          style={{
            fontSize: 'clamp(1.25rem, 2.5vw, 1.65rem)',
            lineHeight: 1.9,
            letterSpacing: '0.02em',
          }}
        >
          {story.sentences.map((sent, sIdx) => {
            const isPast = sIdx < sentenceIndex;
            const isCurrent = sIdx === sentenceIndex;
            const isBeingClickedRead = clickedSentenceIdx === sIdx;

            if (isPast) {
              return (
                <span
                  key={sIdx}
                  onClick={() => handleSentenceClick(sIdx)}
                  title="Click to hear this sentence"
                  style={{
                    color: 'var(--correct)',
                    background: isBeingClickedRead ? 'var(--accent-soft)' : 'transparent',
                    borderRadius: '6px',
                    padding: isBeingClickedRead ? '1px 4px' : undefined,
                    marginRight: '4px',
                    cursor: 'pointer',
                  }}
                >
                  {sent.zh}
                </span>
              );
            }

            if (!isCurrent) {
              return (
                <span
                  key={sIdx}
                  onClick={() => handleSentenceClick(sIdx)}
                  title="Click to hear this sentence"
                  style={{
                    color: isBeingClickedRead ? 'var(--accent)' : 'var(--text-muted)',
                    opacity: isBeingClickedRead ? 1 : 0.55,
                    background: isBeingClickedRead ? 'var(--accent-soft)' : 'transparent',
                    borderRadius: '6px',
                    padding: isBeingClickedRead ? '1px 4px' : undefined,
                    filter: hidePassage ? 'blur(7px)' : 'none',
                    marginRight: '4px',
                    cursor: 'pointer',
                  }}
                >
                  {sent.zh}
                </span>
              );
            }

            // Current active sentence with live character-by-character feedback
            return (
              <span
                key={sIdx}
                onClick={() => handleSentenceClick(sIdx)}
                title="Click to hear this sentence"
                style={{
                  background: isBeingClickedRead ? 'var(--accent-soft)' : 'var(--surface-muted)',
                  borderRadius: '8px',
                  padding: '2px 6px',
                  marginRight: '4px',
                  cursor: 'pointer',
                  filter: hidePassage && !isComplete ? 'blur(8px)' : 'none',
                }}
              >
                {Array.from(sent.zh).map((char, cIdx) => {
                  const typedChar = Array.from(normalizedTyped)[cIdx];
                  let color = 'var(--text)';
                  let bg = 'transparent';
                  let borderBottom = '2px solid transparent';

                  if (typedChar !== undefined) {
                    if (typedChar === char) {
                      color = 'var(--correct)';
                      bg = 'var(--correct-bg)';
                    } else {
                      color = 'var(--wrong)';
                      bg = 'var(--wrong-bg)';
                      borderBottom = '2px solid var(--wrong)';
                    }
                  }

                  return (
                    <span
                      key={cIdx}
                      style={{
                        color,
                        backgroundColor: bg,
                        borderBottom,
                        borderRadius: '3px',
                      }}
                    >
                      {char}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </div>

        {/* Active sentence Pinyin & English hints */}
        {(showPinyin || showEnglish) && (
          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            {showPinyin && (
              <div style={{ fontSize: '0.98rem', color: 'var(--accent)', fontWeight: 500 }}>
                {currentSentence.pinyin}
              </div>
            )}
            {showEnglish && (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {currentSentence.en}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Bottom Chinese Input */}
      <section style={{ width: '100%' }}>
        <ChineseInput
          value={typedText}
          onChange={setTypedText}
          isComplete={isComplete}
          onEnterComplete={advanceSentence}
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
          <span>
            Type the highlighted sentence — it automatically reads and moves to the next sentence
            when finished.
          </span>

          <button
            type="button"
            onClick={advanceSentence}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              borderRadius: '999px',
              border: '1px solid var(--border)',
              background: isComplete ? 'var(--correct)' : 'var(--surface)',
              color: isComplete ? '#fff' : 'var(--text)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            {isComplete ? 'Moving next...' : 'Skip sentence'} <ChevronRight size={14} />
          </button>
        </div>
      </section>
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
