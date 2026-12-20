import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid,
  PenTool,
  Repeat,
  RotateCcw,
  Shuffle,
  Sparkles,
  Undo2,
} from 'lucide-react';
import hsk4VocabRaw from '../data/hsk4Vocab.json';
import { HskVocabWord } from '../types/hsk';
import { chunkVocabIntoSets } from '../utils/vocabMatching';
import { speakMandarin, stopMandarinSpeech } from '../utils/speech';
import { SpeakerButton } from './SpeakerButton';
import {
  drawCenteredHanzi,
  evaluateHanziDrawing,
  HanziCheckResult,
  HanziStroke,
  StrokePoint,
} from '../utils/hanziCanvasCheck';

const hsk4Vocab = hsk4VocabRaw as HskVocabWord[];
const hsk4Sets = chunkVocabIntoSets(hsk4Vocab, 20);

type DeckId = 'all' | `set-${number}`;
type GridStyle = 'mi' | 'tian' | 'box';
type PenSize = 'thin' | 'medium' | 'thick';
type InkColorId = 'ink' | 'red' | 'blue';

const PEN_WIDTH_BASE: Record<PenSize, number> = {
  thin: 6,
  medium: 11,
  thick: 17,
};

const INK_COLORS: Array<{ id: InkColorId; label: string; hex: string; darkHex: string }> = [
  { id: 'ink', label: 'Ink', hex: '#1c1b18', darkHex: '#f2f2f4' },
  { id: 'red', label: 'Red', hex: '#c83e37', darkHex: '#ef645d' },
  { id: 'blue', label: 'Blue', hex: '#2563eb', darkHex: '#60a5fa' },
];

function extractChineseChars(word: string): string[] {
  const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
  return chars.length > 0 ? chars : Array.from(word);
}

interface CharWritingPracticeProps {
  selectedVoiceURI: string;
  speechRate: number;
  completedWordIds: Set<number>;
  onMarkWordComplete: (wordId: number) => void;
  onToggleWordComplete: (wordId: number) => void;
  darkMode: boolean;
}

export const CharWritingPractice: React.FC<CharWritingPracticeProps> = ({
  selectedVoiceURI,
  speechRate,
  completedWordIds,
  onMarkWordComplete,
  onToggleWordComplete,
  darkMode,
}) => {
  const [deckId, setDeckId] = useState<DeckId>('set-1');
  const [deckWords, setDeckWords] = useState<HskVocabWord[]>(
    () => hsk4Sets[0]?.words ?? hsk4Vocab
  );
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  // Display & pad options
  const [showPinyin, setShowPinyin] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [showGuide, setShowGuide] = useState(true);
  const [isPeeking, setIsPeeking] = useState(false);
  const [autoLoop, setAutoLoop] = useState(true);
  const [isPausedManually, setIsPausedManually] = useState(false);
  const [loopTick, setLoopTick] = useState(0);
  const [autoNext, setAutoNext] = useState(true);
  const [penOnlyMode, setPenOnlyMode] = useState(false);
  const [gridStyle, setGridStyle] = useState<GridStyle>('mi');
  const [penSize, setPenSize] = useState<PenSize>('medium');
  const [inkColorId, setInkColorId] = useState<InkColorId>('ink');

  // Drawing & verification state
  const [strokes, setStrokes] = useState<HanziStroke[]>([]);
  const [passedCharsForWord, setPassedCharsForWord] = useState<Record<number, boolean>>({});
  const [charSnapshots, setCharSnapshots] = useState<Record<number, string>>({});
  const [checkResult, setCheckResult] = useState<HanziCheckResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [padCssSize, setPadCssSize] = useState(360);

  const padContainerRef = useRef<HTMLDivElement | null>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePointerIdRef = useRef<number | null>(null);
  const activeStrokeRef = useRef<HanziStroke>([]);
  const strokesRef = useRef<HanziStroke[]>([]);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);

  strokesRef.current = strokes;

  const currentWord = deckWords[wordIndex] ?? deckWords[0];
  const wordChars = useMemo(
    () => (currentWord ? extractChineseChars(currentWord.simplified) : []),
    [currentWord]
  );
  const activeChar = wordChars[charIndex] ?? wordChars[0] ?? '';

  const inkHex = useMemo(() => {
    const entry = INK_COLORS.find((c) => c.id === inkColorId) ?? INK_COLORS[0];
    return darkMode ? entry.darkHex : entry.hex;
  }, [darkMode, inkColorId]);

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const clearReplayTimer = useCallback(() => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAutoAdvanceTimer();
      clearReplayTimer();
      stopMandarinSpeech();
    };
  }, [clearAutoAdvanceTimer, clearReplayTimer]);

  // Observe responsive square pad container size
  useEffect(() => {
    const el = padContainerRef.current;
    if (!el) return;

    const updateSize = () => {
      const width = Math.round(el.getBoundingClientRect().width);
      if (width > 0) setPadCssSize(width);
    };
    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Draw the ghost trace guide onto the guide canvas whenever char/guide/theme/size changes
  useEffect(() => {
    const canvas = guideCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(padCssSize * dpr);
    canvas.height = Math.round(padCssSize * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, padCssSize, padCssSize);

    if ((showGuide || isPeeking) && activeChar) {
      const guideColor = darkMode ? 'rgba(242, 242, 244, 0.16)' : 'rgba(28, 27, 24, 0.14)';
      drawCenteredHanzi(ctx, activeChar, padCssSize, guideColor);
    }
  }, [activeChar, darkMode, isPeeking, padCssSize, showGuide]);

  const drawSingleStroke = useCallback(
    (ctx: CanvasRenderingContext2D, stroke: HanziStroke, size: number) => {
      if (stroke.length === 0) return;
      const baseWidth = PEN_WIDTH_BASE[penSize];
      ctx.fillStyle = inkHex;
      ctx.strokeStyle = inkHex;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.length === 1) {
        const pt = stroke[0];
        const radius = Math.max(1.5, (baseWidth * (0.65 + pt.pressure * 0.7)) / 2);
        ctx.beginPath();
        ctx.arc(pt.x * size, pt.y * size, radius, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // Draw pressure-sensitive smoothed segments
      for (let i = 1; i < stroke.length; i++) {
        const p0 = stroke[i - 1];
        const p1 = stroke[i];
        const pNext = stroke[i + 1] ?? p1;
        const avgPressure = (p0.pressure + p1.pressure) / 2;
        ctx.lineWidth = Math.max(2, baseWidth * (0.62 + avgPressure * 0.75));

        const startX = i === 1 ? p0.x * size : ((stroke[i - 2].x + p0.x) / 2) * size;
        const startY = i === 1 ? p0.y * size : ((stroke[i - 2].y + p0.y) / 2) * size;
        const endX = i === stroke.length - 1 ? p1.x * size : ((p0.x + p1.x) / 2) * size;
        const endY = i === stroke.length - 1 ? p1.y * size : ((p0.y + p1.y) / 2) * size;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(p0.x * size, p0.y * size, endX, endY);
        ctx.stroke();

        // Keep final segment connected seamlessly
        if (i === stroke.length - 1 && pNext === p1) {
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(p1.x * size, p1.y * size);
          ctx.stroke();
        }
      }
    },
    [inkHex, penSize]
  );

  // Redraw all completed strokes on inkCanvas whenever strokes, theme, color, size, or padCssSize changes
  const redrawInkCanvas = useCallback(
    (strokeList: HanziStroke[], extraStroke?: HanziStroke) => {
      const canvas = inkCanvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.round(padCssSize * dpr);
      const targetH = Math.round(padCssSize * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, padCssSize, padCssSize);

      for (const s of strokeList) {
        drawSingleStroke(ctx, s, padCssSize);
      }
      if (extraStroke && extraStroke.length > 0) {
        drawSingleStroke(ctx, extraStroke, padCssSize);
      }
    },
    [drawSingleStroke, padCssSize]
  );

  useEffect(() => {
    redrawInkCanvas(strokes);
  }, [strokes, redrawInkCanvas]);

  const toNormalizedPoint = (
    clientX: number,
    clientY: number,
    pressure: number,
    rect: DOMRect
  ): StrokePoint => {
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const normalizedPressure = pressure > 0 ? Math.min(1, Math.max(0.15, pressure)) : 0.5;
    return { x, y, pressure: normalizedPressure };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (penOnlyMode && e.pointerType === 'touch') {
      // Palm rejection: ignore finger/palm touches when Pen Only is active
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.preventDefault();
    clearAutoAdvanceTimer();
    setCheckResult(null);

    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    activePointerIdRef.current = e.pointerId;

    const rect = canvas.getBoundingClientRect();
    const firstPt = toNormalizedPoint(e.clientX, e.clientY, e.pressure, rect);
    activeStrokeRef.current = [firstPt];
    redrawInkCanvas(strokesRef.current, activeStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (penOnlyMode && e.pointerType === 'touch') return;
    e.preventDefault();

    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    // Use coalesced pointer events when supported (120Hz tablet stylus smoothness)
    const nativeEv = e.nativeEvent as PointerEvent;
    const events =
      typeof nativeEv.getCoalescedEvents === 'function' ? nativeEv.getCoalescedEvents() : [nativeEv];

    const list = activeStrokeRef.current;
    for (const ev of events) {
      const pt = toNormalizedPoint(ev.clientX, ev.clientY, ev.pressure, rect);
      const last = list[list.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 0.003) {
        list.push(pt);
      }
    }
    redrawInkCanvas(strokesRef.current, list);
  };

  const finishActiveStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    try {
      inkCanvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if capture already released
    }

    const finished = activeStrokeRef.current;
    activeStrokeRef.current = [];
    if (finished.length > 0) {
      setStrokes((prev) => [...prev, finished]);
    }
  };

  const handleUndoStroke = () => {
    clearAutoAdvanceTimer();
    setCheckResult(null);
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClearPad = () => {
    clearAutoAdvanceTimer();
    activePointerIdRef.current = null;
    activeStrokeRef.current = [];
    setStrokes([]);
    setCheckResult(null);
  };

  const switchToCharacter = useCallback(
    (nextCharIdx: number) => {
      clearAutoAdvanceTimer();
      activePointerIdRef.current = null;
      activeStrokeRef.current = [];
      setCharIndex(nextCharIdx);
      setStrokes([]);
      setCheckResult(null);
    },
    [clearAutoAdvanceTimer]
  );

  const goToWord = useCallback(
    (nextIdx: number) => {
      clearAutoAdvanceTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
      activePointerIdRef.current = null;
      activeStrokeRef.current = [];
      const wrapped = (nextIdx + deckWords.length) % deckWords.length;
      setWordIndex(wrapped);
      setCharIndex(0);
      setStrokes([]);
      setPassedCharsForWord({});
      setCharSnapshots({});
      setCheckResult(null);
      setIsPausedManually(false);
    },
    [clearAutoAdvanceTimer, deckWords.length]
  );

  const handleDeckChange = (nextDeckId: DeckId) => {
    clearAutoAdvanceTimer();
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    setDeckId(nextDeckId);
    setWordIndex(0);
    setCharIndex(0);
    setStrokes([]);
    setPassedCharsForWord({});
    setCharSnapshots({});
    setCheckResult(null);
    setIsPausedManually(false);

    if (nextDeckId === 'all') {
      setDeckWords(hsk4Vocab);
    } else {
      const setNum = Number(nextDeckId.replace('set-', ''));
      const found = hsk4Sets[setNum - 1];
      setDeckWords(found ? found.words : hsk4Vocab);
    }
  };

  const handleShuffle = () => {
    clearAutoAdvanceTimer();
    clearReplayTimer();
    stopMandarinSpeech();
    setIsSpeaking(false);
    const shuffled = [...deckWords].sort(() => Math.random() - 0.5);
    setDeckWords(shuffled);
    setWordIndex(0);
    setCharIndex(0);
    setStrokes([]);
    setPassedCharsForWord({});
    setCharSnapshots({});
    setCheckResult(null);
    setIsPausedManually(false);
  };

  const allWordCharsPassed = wordChars.every((_, idx) => passedCharsForWord[idx]);

  // Continuously read the current word aloud while the user is writing it
  useEffect(() => {
    clearReplayTimer();

    if (!currentWord || !autoLoop || isPausedManually || allWordCharsPassed) {
      if (allWordCharsPassed) {
        stopMandarinSpeech();
        setIsSpeaking(false);
      }
      return;
    }

    let cancelled = false;
    let safetyTimer: number | null = null;

    const playLoop = () => {
      if (cancelled) return;
      let ended = false;
      const scheduleNext = () => {
        if (ended || cancelled) return;
        ended = true;
        if (safetyTimer !== null) {
          window.clearTimeout(safetyTimer);
          safetyTimer = null;
        }
        setIsSpeaking(false);
        replayTimerRef.current = window.setTimeout(playLoop, 1200);
      };

      const maxDurationMs = Math.max(4000, currentWord.simplified.length * 1400);
      safetyTimer = window.setTimeout(scheduleNext, maxDurationMs);

      speakMandarin({
        text: currentWord.simplified,
        voiceURI: selectedVoiceURI,
        rate: speechRate,
        onStart: () => {
          if (!cancelled) setIsSpeaking(true);
        },
        onEnd: scheduleNext,
        onError: () => {
          if (safetyTimer !== null) {
            window.clearTimeout(safetyTimer);
            safetyTimer = null;
          }
          if (!cancelled) setIsSpeaking(false);
        },
      });
    };

    const startTimer = window.setTimeout(playLoop, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      if (safetyTimer !== null) window.clearTimeout(safetyTimer);
      clearReplayTimer();
      stopMandarinSpeech();
      setIsSpeaking(false);
    };
  }, [
    autoLoop,
    isPausedManually,
    allWordCharsPassed,
    currentWord,
    selectedVoiceURI,
    speechRate,
    loopTick,
    clearReplayTimer,
  ]);

  const handleSpeakWord = () => {
    if (!currentWord) return;
    clearReplayTimer();
    if (isSpeaking) {
      stopMandarinSpeech();
      setIsSpeaking(false);
      if (autoLoop) setIsPausedManually(true);
      return;
    }
    if (autoLoop) {
      setIsPausedManually(false);
      setLoopTick((t) => t + 1);
      return;
    }
    speakMandarin({
      text: currentWord.simplified,
      voiceURI: selectedVoiceURI,
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleCheckDrawing = () => {
    if (!currentWord || !activeChar) return;
    clearAutoAdvanceTimer();

    const result = evaluateHanziDrawing(activeChar, strokes);
    setCheckResult(result);

    if (!result.passed) return;

    // Save crisp thumbnail of the user's written character
    const canvas = inkCanvasRef.current;
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        setCharSnapshots((prev) => ({ ...prev, [charIndex]: dataUrl }));
      } catch {
        // ignore canvas export errors
      }
    }

    const updatedPassedMap = { ...passedCharsForWord, [charIndex]: true };
    setPassedCharsForWord(updatedPassedMap);

    const allCharsDone = wordChars.every((_, idx) => updatedPassedMap[idx]);
    if (allCharsDone) {
      onMarkWordComplete(currentWord.id);
      if (autoNext) {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          goToWord(wordIndex + 1);
        }, 1200);
      }
    } else if (autoNext) {
      const nextPendingIdx = wordChars.findIndex((_, idx) => !updatedPassedMap[idx]);
      if (nextPendingIdx >= 0) {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          switchToCharacter(nextPendingIdx);
        }, 900);
      }
    }
  };

  if (!currentWord) return null;

  const isWordLearned = completedWordIds.has(currentWord.id);

  return (
    <main className="practice-main" style={{ gap: '18px', paddingTop: '20px' }}>
      {/* Top Bar: Deck Selector & Navigation */}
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
          <select
            aria-label="Character practice word deck"
            value={deckId}
            onChange={(e) => handleDeckChange(e.target.value as DeckId)}
            style={selectStyle}
          >
            {hsk4Sets.map((s) => (
              <option key={s.setNumber} value={`set-${s.setNumber}`}>
                Set {s.setNumber} (Words {s.startIndex}–{s.endIndex})
              </option>
            ))}
            <option value="all">All HSK 4 Words ({hsk4Vocab.length})</option>
          </select>

          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Word <strong style={{ color: 'var(--text)' }}>{wordIndex + 1}</strong> / {deckWords.length} ·{' '}
            <strong style={{ color: 'var(--correct)' }}>{completedWordIds.size}</strong> written
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
          <button type="button" onClick={() => setShowPinyin((v) => !v)} style={pillStyle(showPinyin)}>
            {showPinyin ? <Eye size={14} /> : <EyeOff size={14} />}
            Pinyin
          </button>
          <button type="button" onClick={() => setShowEnglish((v) => !v)} style={pillStyle(showEnglish)}>
            English
          </button>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            style={pillStyle(showGuide)}
            title="Show or hide the ghost character trace guide inside the pad"
          >
            Trace Guide
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPausedManually(false);
              setAutoLoop((v) => !v);
            }}
            style={pillStyle(autoLoop)}
            title="Continuously read the word aloud while you write it"
          >
            <Repeat size={14} />
            Auto-loop
          </button>
          <button
            type="button"
            onClick={() => setAutoNext((v) => !v)}
            style={pillStyle(autoNext)}
            title="Automatically advance to the next character/word after a pass"
          >
            <Check size={14} />
            Auto-next
          </button>

          <button type="button" onClick={() => goToWord(wordIndex - 1)} style={navBtnStyle}>
            <ChevronLeft size={15} /> Prev
          </button>
          <button type="button" onClick={handleShuffle} style={navBtnStyle} title="Shuffle deck">
            <Shuffle size={14} /> Shuffle
          </button>
          <button type="button" onClick={() => goToWord(wordIndex + 1)} style={navBtnStyle}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Main Word Header + Tablet Pencil Writing Card */}
      <section
        className="story-passage-card"
        style={{
          alignItems: 'center',
          gap: '18px',
          padding: '22px clamp(14px, 3vw, 30px)',
          borderColor: checkResult?.passed ? 'var(--correct)' : 'var(--border)',
        }}
      >
        {/* Word on Top */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div className="zh" style={{ fontSize: 'clamp(2.1rem, 4.5vw, 2.8rem)', fontWeight: 700, lineHeight: 1.15 }}>
              {currentWord.simplified}
            </div>
            <SpeakerButton
              isSpeaking={isSpeaking}
              onClick={handleSpeakWord}
              size="md"
              title="Hear word pronunciation"
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {showPinyin && (
                <span style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--accent)' }}>
                  {currentWord.pinyin}
                </span>
              )}
              {showEnglish && (
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {currentWord.meanings.join('; ')}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleWordComplete(currentWord.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 13px',
              borderRadius: '999px',
              border: `1.5px solid ${isWordLearned ? 'var(--correct)' : 'var(--border-strong)'}`,
              background: isWordLearned ? 'var(--correct-bg)' : 'var(--surface)',
              color: isWordLearned ? 'var(--correct)' : 'var(--text-muted)',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <CheckCircle2 size={15} />
            {isWordLearned ? 'Learned' : 'Mark Learned'}
          </button>
        </div>

        {/* Character Tabs for Multi-Character Words */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          {wordChars.map((ch, idx) => {
            const isActive = idx === charIndex;
            const isCharDone = Boolean(passedCharsForWord[idx]);
            const snap = charSnapshots[idx];
            return (
              <button
                key={`${ch}-${idx}`}
                type="button"
                onClick={() => switchToCharacter(idx)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '12px',
                  border: isActive
                    ? '2px solid var(--accent)'
                    : isCharDone
                      ? '1.5px solid var(--correct)'
                      : '1.5px solid var(--border)',
                  background: isActive
                    ? 'var(--accent-soft)'
                    : isCharDone
                      ? 'var(--correct-bg)'
                      : 'var(--surface-muted)',
                  color: 'var(--text)',
                  cursor: 'pointer',
                }}
              >
                <span className="zh" style={{ fontSize: '1.45rem', fontWeight: 700, lineHeight: 1 }}>
                  {ch}
                </span>
                {snap && (
                  <img
                    src={snap}
                    alt={`Written ${ch}`}
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '5px',
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                    }}
                  />
                )}
                {isCharDone && <Check size={15} color="var(--correct)" strokeWidth={3} />}
              </button>
            );
          })}
        </div>

        {/* Pad Settings Bar (Tablet Pencil, Ink, Pen Width, Grid) */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => setPenOnlyMode((v) => !v)}
            aria-pressed={penOnlyMode}
            style={pillStyle(penOnlyMode)}
            title="Palm rejection for tablets: ignore finger/palm touch and accept stylus pencil only"
          >
            <PenTool size={14} />
            {penOnlyMode ? 'Pen Only (Palm Rejection)' : 'Pen + Touch'}
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px',
              borderRadius: '8px',
              background: 'var(--surface-muted)',
              border: '1px solid var(--border)',
            }}
          >
            {(['thin', 'medium', 'thick'] as PenSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setPenSize(sz)}
                style={{
                  padding: '4px 9px',
                  borderRadius: '6px',
                  border: 'none',
                  background: penSize === sz ? 'var(--surface)' : 'transparent',
                  color: penSize === sz ? 'var(--text)' : 'var(--text-muted)',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {sz}
              </button>
            ))}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '0 4px' }}>
            {INK_COLORS.map((c) => {
              const swatch = darkMode ? c.darkHex : c.hex;
              const selected = inkColorId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-label={`${c.label} ink`}
                  onClick={() => setInkColorId(c.id)}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '999px',
                    border: selected ? '2.5px solid var(--accent)' : '1.5px solid var(--border-strong)',
                    background: swatch,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              setGridStyle((g) => (g === 'mi' ? 'tian' : g === 'tian' ? 'box' : 'mi'))
            }
            style={navBtnStyle}
            title="Cycle calligraphy grid style (米字格 / 田字格 / Plain)"
          >
            <Grid size={14} />
            {gridStyle === 'mi' ? '米 Grid' : gridStyle === 'tian' ? '田 Grid' : 'Plain'}
          </button>

          {!showGuide && (
            <button
              type="button"
              onPointerDown={() => setIsPeeking(true)}
              onPointerUp={() => setIsPeeking(false)}
              onPointerLeave={() => setIsPeeking(false)}
              onPointerCancel={() => setIsPeeking(false)}
              style={navBtnStyle}
              title="Hold to peek at the character"
            >
              <Eye size={14} /> Hold to Peek
            </button>
          )}
        </div>

        {/* Tablet Writing Pad (Grid SVG + Guide Canvas + Pointer Ink Canvas) */}
        <div
          ref={padContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '400px',
            aspectRatio: '1 / 1',
            borderRadius: '18px',
            border: `2px solid ${
              checkResult?.passed
                ? 'var(--correct)'
                : checkResult && !checkResult.passed
                  ? 'var(--wrong)'
                  : 'var(--border-strong)'
            }`,
            background: 'var(--surface)',
            boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
        >
          {/* Calligraphy Grid Layer */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            {gridStyle !== 'box' && (
              <>
                <line
                  x1="50"
                  y1="0"
                  x2="50"
                  y2="100"
                  stroke="var(--border)"
                  strokeWidth="0.6"
                  strokeDasharray="2.5 2.5"
                />
                <line
                  x1="0"
                  y1="50"
                  x2="100"
                  y2="50"
                  stroke="var(--border)"
                  strokeWidth="0.6"
                  strokeDasharray="2.5 2.5"
                />
              </>
            )}
            {gridStyle === 'mi' && (
              <>
                <line
                  x1="0"
                  y1="0"
                  x2="100"
                  y2="100"
                  stroke="var(--border)"
                  strokeWidth="0.5"
                  strokeDasharray="2 3"
                />
                <line
                  x1="100"
                  y1="0"
                  x2="0"
                  y2="100"
                  stroke="var(--border)"
                  strokeWidth="0.5"
                  strokeDasharray="2 3"
                />
              </>
            )}
          </svg>

          {/* Ghost Character Trace Guide Layer */}
          <canvas
            ref={guideCanvasRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          />

          {/* Interactive Tablet Pen / Touch Ink Canvas */}
          <canvas
            ref={inkCanvasRef}
            aria-label={`Writing pad for character ${activeChar}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishActiveStroke}
            onPointerCancel={finishActiveStroke}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              cursor: 'crosshair',
              touchAction: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          />

          {strokes.length === 0 && (
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            >
              Write “{activeChar}” here with your tablet pencil
            </div>
          )}
        </div>

        {/* Pad Action Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px' }}>
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={handleUndoStroke}
            style={{
              ...navBtnStyle,
              padding: '9px 15px',
              opacity: strokes.length === 0 ? 0.5 : 1,
              cursor: strokes.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            <Undo2 size={15} /> Undo
          </button>

          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={handleClearPad}
            style={{
              ...navBtnStyle,
              padding: '9px 15px',
              opacity: strokes.length === 0 ? 0.5 : 1,
              cursor: strokes.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            <RotateCcw size={15} /> Clear
          </button>

          <button
            type="button"
            onClick={handleCheckDrawing}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '10px 20px',
              borderRadius: '999px',
              border: 'none',
              background: 'var(--accent)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.92rem',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(200, 62, 55, 0.25)',
            }}
          >
            <Sparkles size={16} /> Check “{activeChar}”
          </button>

          {wordChars.length > 1 && charIndex < wordChars.length - 1 && (
            <button
              type="button"
              onClick={() => switchToCharacter(charIndex + 1)}
              style={{
                ...navBtnStyle,
                padding: '9px 15px',
              }}
            >
              Next Char <ChevronRight size={15} />
            </button>
          )}
        </div>

        {/* Check Result Banner */}
        {checkResult && (
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              padding: '12px 15px',
              borderRadius: '12px',
              border: `1.5px solid ${checkResult.passed ? 'var(--correct)' : 'var(--wrong)'}`,
              background: checkResult.passed ? 'var(--correct-bg)' : 'var(--wrong-bg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {checkResult.passed && <CheckCircle2 size={18} color="var(--correct)" />}
              <strong style={{ color: checkResult.passed ? 'var(--correct)' : 'var(--wrong)', fontSize: '0.94rem' }}>
                {checkResult.headline}
              </strong>
              {allWordCharsPassed && autoNext && (
                <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--correct)', fontWeight: 600 }}>
                  Moving to next word…
                </span>
              )}
            </div>
            {checkResult.detail && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text)' }}>{checkResult.detail}</div>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

function pillStyle(active: boolean): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 11px',
    borderRadius: '8px',
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
    background: active ? 'var(--accent-soft)' : 'var(--surface)',
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    fontSize: '0.8rem',
    fontWeight: 500,
    cursor: 'pointer',
  };
}

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '0.82rem',
  fontWeight: 500,
  cursor: 'pointer',
};

const navBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: '6px 11px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'var(--surface)',
  color: 'var(--text)',
  fontSize: '0.82rem',
  fontWeight: 500,
  cursor: 'pointer',
};
