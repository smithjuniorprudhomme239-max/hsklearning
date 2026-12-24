import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import {
  drawCenteredHanzi,
  evaluateHanziDrawing,
  HanziCheckResult,
  HanziStroke,
  StrokePoint,
} from '../utils/hanziCanvasCheck';

export type GridStyle = 'mi' | 'tian' | 'box';
export type PenSize = 'thin' | 'medium' | 'thick';

const PEN_WIDTH_BASE: Record<PenSize, number> = {
  thin: 6,
  medium: 11,
  thick: 17,
};

interface WholeWordPadProps {
  wordChars: string[];
  wordKey: string;
  showGuide: boolean;
  isTestMode: boolean;
  revealedInTest: boolean;
  darkMode: boolean;
  inkHex: string;
  penSize: PenSize;
  penOnlyMode: boolean;
  gridStyle: GridStyle;
  onWordAllPassed: () => void;
}

interface CharBoxProps {
  char: string;
  index: number;
  strokes: HanziStroke[];
  onAddStroke: (index: number, stroke: HanziStroke) => void;
  showGuide: boolean;
  darkMode: boolean;
  inkHex: string;
  penSize: PenSize;
  penOnlyMode: boolean;
  gridStyle: GridStyle;
  result?: HanziCheckResult | null;
  boxSize: number;
}

const CharBox: React.FC<CharBoxProps> = ({
  char,
  index,
  strokes,
  onAddStroke,
  showGuide,
  darkMode,
  inkHex,
  penSize,
  penOnlyMode,
  gridStyle,
  result,
  boxSize,
}) => {
  const guideCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const activeStrokeRef = useRef<HanziStroke>([]);
  const strokesRef = useRef<HanziStroke[]>(strokes);
  strokesRef.current = strokes;

  // Draw pale ghost trace hint
  useEffect(() => {
    const canvas = guideCanvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(boxSize * dpr);
    canvas.height = Math.round(boxSize * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, boxSize, boxSize);

    if (showGuide && char) {
      const guideColor = darkMode ? 'rgba(242, 242, 244, 0.16)' : 'rgba(28, 27, 24, 0.14)';
      drawCenteredHanzi(ctx, char, boxSize, guideColor);
    }
  }, [char, showGuide, darkMode, boxSize]);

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
        const radius = Math.max(2.4, (baseWidth * (0.8 + pt.pressure * 0.6)) / 2);
        ctx.beginPath();
        ctx.arc(pt.x * size, pt.y * size, radius, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      for (let i = 1; i < stroke.length; i++) {
        const p0 = stroke[i - 1];
        const p1 = stroke[i];
        const avgPressure = (p0.pressure + p1.pressure) / 2;
        ctx.lineWidth = Math.max(3, baseWidth * (0.78 + avgPressure * 0.62));

        const startX = i === 1 ? p0.x * size : ((stroke[i - 2].x + p0.x) / 2) * size;
        const startY = i === 1 ? p0.y * size : ((stroke[i - 2].y + p0.y) / 2) * size;
        const endX = i === stroke.length - 1 ? p1.x * size : ((p0.x + p1.x) / 2) * size;
        const endY = i === stroke.length - 1 ? p1.y * size : ((p0.y + p1.y) / 2) * size;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(p0.x * size, p0.y * size, endX, endY);
        ctx.stroke();

        if (i === stroke.length - 1) {
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(p1.x * size, p1.y * size);
          ctx.stroke();
        }
      }
    },
    [inkHex, penSize]
  );

  const redrawInk = useCallback(
    (list: HanziStroke[], extra?: HanziStroke) => {
      const canvas = inkCanvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const target = Math.round(boxSize * dpr);
      if (canvas.width !== target || canvas.height !== target) {
        canvas.width = target;
        canvas.height = target;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, boxSize, boxSize);

      for (const s of list) drawSingleStroke(ctx, s, boxSize);
      if (extra && extra.length > 0) drawSingleStroke(ctx, extra, boxSize);
    },
    [boxSize, drawSingleStroke]
  );

  useEffect(() => {
    redrawInk(strokes);
  }, [strokes, redrawInk]);

  const toNorm = (clientX: number, clientY: number, pressure: number, rect: DOMRect): StrokePoint => {
    const rawP = pressure > 0 ? Math.min(1, pressure) : 0.6;
    // Gentle sqrt curve so even very light stylus contact renders clearly
    const responsivePressure = Math.max(0.38, Math.pow(rawP, 0.55));
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      pressure: responsivePressure,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (penOnlyMode && e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unsupported on this device/browser
    }
    activePointerIdRef.current = e.pointerId;
    activeStrokeRef.current = [toNorm(e.clientX, e.clientY, e.pressure, canvas.getBoundingClientRect())];
    redrawInk(strokesRef.current, activeStrokeRef.current);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (penOnlyMode && e.pointerType === 'touch') return;
    e.preventDefault();
    const canvas = inkCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nativeEv = e.nativeEvent as PointerEvent;
    const coalesced =
      typeof nativeEv.getCoalescedEvents === 'function' ? nativeEv.getCoalescedEvents() : [];
    const events = coalesced && coalesced.length > 0 ? coalesced : [nativeEv];
    const list = activeStrokeRef.current;
    for (const ev of events) {
      const pt = toNorm(ev.clientX, ev.clientY, ev.pressure, rect);
      const last = list[list.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 0.0008) {
        list.push(pt);
      }
    }
    redrawInk(strokesRef.current, list);
  };

  const handleUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    try {
      inkCanvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = [];
    if (finished.length > 0) {
      onAddStroke(index, finished);
    }
  };

  const borderColor = result?.passed
    ? 'var(--correct)'
    : result && !result.passed
      ? 'var(--wrong)'
      : 'transparent';

  return (
    <div
      style={{
        position: 'relative',
        width: `${boxSize}px`,
        height: `${boxSize}px`,
        flexShrink: 0,
        background: 'var(--surface)',
        boxShadow: borderColor !== 'transparent' ? `inset 0 0 0 2.5px ${borderColor}` : 'none',
        borderRight: '1px solid var(--border)',
        overflow: 'hidden',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      className="whole-word-cell"
    >
      {/* Calligraphy Grid */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        {gridStyle !== 'box' && (
          <>
            <line x1="50" y1="0" x2="50" y2="100" stroke="var(--border)" strokeWidth="0.8" strokeDasharray="2.5 2.5" />
            <line x1="0" y1="50" x2="100" y2="50" stroke="var(--border)" strokeWidth="0.8" strokeDasharray="2.5 2.5" />
          </>
        )}
        {gridStyle === 'mi' && (
          <>
            <line x1="0" y1="0" x2="100" y2="100" stroke="var(--border)" strokeWidth="0.6" strokeDasharray="2.5 3" opacity="0.7" />
            <line x1="100" y1="0" x2="0" y2="100" stroke="var(--border)" strokeWidth="0.6" strokeDasharray="2.5 3" opacity="0.7" />
          </>
        )}
      </svg>

      {/* Pale ghost hint canvas */}
      <canvas
        ref={guideCanvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      />

      {/* Drawing ink canvas */}
      <canvas
        ref={inkCanvasRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onLostPointerCapture={handleUp}
        aria-label={`Write character ${index + 1}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          cursor: 'crosshair',
          touchAction: 'none',
        }}
      />

      {result && (
        <span
          style={{
            position: 'absolute',
            top: '5px',
            right: '6px',
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '1px 6px',
            borderRadius: '999px',
            background: result.passed ? 'var(--correct-bg)' : 'var(--wrong-bg)',
            color: result.passed ? 'var(--correct)' : 'var(--wrong)',
            pointerEvents: 'none',
          }}
        >
          {result.score}%
        </span>
      )}
    </div>
  );
};

export const WholeWordPad: React.FC<WholeWordPadProps> = ({
  wordChars,
  wordKey,
  showGuide,
  isTestMode,
  revealedInTest,
  darkMode,
  inkHex,
  penSize,
  penOnlyMode,
  gridStyle,
  onWordAllPassed,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState(220);
  const [strokesByChar, setStrokesByChar] = useState<HanziStroke[][]>(() =>
    wordChars.map(() => [])
  );
  const [history, setHistory] = useState<number[]>([]);
  const [results, setResults] = useState<Array<HanziCheckResult | null>>(() =>
    wordChars.map(() => null)
  );
  const [allPassedBanner, setAllPassedBanner] = useState(false);

  // Reset when word changes
  useEffect(() => {
    setStrokesByChar(wordChars.map(() => []));
    setHistory([]);
    setResults(wordChars.map(() => null));
    setAllPassedBanner(false);
  }, [wordKey, wordChars.length]);

  // Compute responsive square cell size so all characters fit comfortably inside one row
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const avail = el.getBoundingClientRect().width;
      if (avail <= 0) return;
      const count = Math.max(1, wordChars.length);
      const maxPerBox = count <= 2 ? 290 : count === 3 ? 235 : 195;
      const fitted = Math.floor((avail - 4) / count);
      setBoxSize(Math.max(105, Math.min(maxPerBox, fitted)));
    };
    update();

    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(update);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [wordChars.length]);

  const handleAddStroke = useCallback((idx: number, stroke: HanziStroke) => {
    setStrokesByChar((prev) => prev.map((arr, i) => (i === idx ? [...arr, stroke] : arr)));
    setHistory((prev) => [...prev, idx]);
    setResults((prev) => prev.map((r, i) => (i === idx ? null : r)));
    setAllPassedBanner(false);
  }, []);

  const handleUndo = () => {
    if (history.length === 0) return;
    const lastIdx = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setStrokesByChar((prev) =>
      prev.map((arr, i) => (i === lastIdx ? arr.slice(0, -1) : arr))
    );
    setResults((prev) => prev.map((r, i) => (i === lastIdx ? null : r)));
    setAllPassedBanner(false);
  };

  const handleClear = () => {
    setStrokesByChar(wordChars.map(() => []));
    setHistory([]);
    setResults(wordChars.map(() => null));
    setAllPassedBanner(false);
  };

  const handleCheckAll = () => {
    const nextResults = wordChars.map((ch, idx) =>
      evaluateHanziDrawing(ch, strokesByChar[idx] ?? [], { strict: isTestMode })
    );
    setResults(nextResults);
    const allOk = nextResults.every((r) => r.passed);
    setAllPassedBanner(allOk);
    if (allOk) {
      onWordAllPassed();
    }
  };

  const totalStrokes = strokesByChar.reduce((sum, list) => sum + list.length, 0);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '14px',
      }}
    >
      {/* Unified Whole-Word Writing Box */}
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          borderRadius: '18px',
          border: `2px solid ${
            allPassedBanner
              ? 'var(--correct)'
              : results.some((r) => r && !r.passed)
                ? 'var(--wrong)'
                : 'var(--border-strong)'
          }`,
          overflow: 'hidden',
          boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.04)',
          maxWidth: '100%',
        }}
      >
        {wordChars.map((ch, idx) => (
          <CharBox
            key={`${wordKey}-${ch}-${idx}`}
            char={ch}
            index={idx}
            strokes={strokesByChar[idx] ?? []}
            onAddStroke={handleAddStroke}
            showGuide={isTestMode ? revealedInTest || Boolean(results[idx]?.passed) : showGuide}
            darkMode={darkMode}
            inkHex={inkHex}
            penSize={penSize}
            penOnlyMode={penOnlyMode}
            gridStyle={gridStyle}
            result={results[idx]}
            boxSize={boxSize}
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
        <button
          type="button"
          disabled={totalStrokes === 0}
          onClick={handleUndo}
          className="topbar-btn"
          style={{ padding: '9px 14px', opacity: totalStrokes === 0 ? 0.5 : 1 }}
        >
          <Undo2 size={15} /> Undo
        </button>

        <button
          type="button"
          disabled={totalStrokes === 0}
          onClick={handleClear}
          className="topbar-btn"
          style={{ padding: '9px 14px', opacity: totalStrokes === 0 ? 0.5 : 1 }}
        >
          <RotateCcw size={15} /> Clear All
        </button>

        <button
          type="button"
          onClick={handleCheckAll}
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
          <Sparkles size={16} /> Check Word
        </button>
      </div>

      {allPassedBanner && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: '12px',
            border: '1.5px solid var(--correct)',
            background: 'var(--correct-bg)',
            color: 'var(--correct)',
            fontSize: '0.9rem',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={17} /> All characters look great!
        </div>
      )}
    </div>
  );
};
