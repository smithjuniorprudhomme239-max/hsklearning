export interface StrokePoint {
  x: number; // normalized [0..1]
  y: number; // normalized [0..1]
  pressure: number; // [0.1..1]
}

export type HanziStroke = StrokePoint[];

export interface HanziCheckResult {
  passed: boolean;
  score: number;
  coverage: number;
  precision: number;
  headline: string;
  detail: string;
}

export const HANZI_FONT_FAMILY =
  "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif";

/**
 * Draws the character in a consistent centered box so the visible guide
 * and the offscreen verification mask align pixel-for-pixel.
 */
export function drawCenteredHanzi(
  ctx: CanvasRenderingContext2D,
  char: string,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = `500 ${Math.round(size * 0.74)}px ${HANZI_FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, size / 2, size * 0.52);
  ctx.restore();
}

function dilateBinaryMask(mask: Uint8Array, size: number, radius: number): Uint8Array {
  const out = new Uint8Array(size * size);
  const r2 = radius * radius;

  for (let y = 0; y < size; y++) {
    const yMin = Math.max(0, y - radius);
    const yMax = Math.min(size - 1, y + radius);
    for (let x = 0; x < size; x++) {
      if (mask[y * size + x] === 0) continue;
      const xMin = Math.max(0, x - radius);
      const xMax = Math.min(size - 1, x + radius);
      for (let ny = yMin; ny <= yMax; ny++) {
        const dy = ny - y;
        const dy2 = dy * dy;
        const rowOffset = ny * size;
        for (let nx = xMin; nx <= xMax; nx++) {
          const dx = nx - x;
          if (dx * dx + dy2 <= r2) {
            out[rowOffset + nx] = 1;
          }
        }
      }
    }
  }
  return out;
}

function extractAlphaMask(ctx: CanvasRenderingContext2D, size: number, alphaThreshold = 45): Uint8Array {
  const data = ctx.getImageData(0, 0, size, size).data;
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    mask[i] = data[i * 4 + 3] >= alphaThreshold ? 1 : 0;
  }
  return mask;
}

/**
 * Evaluates handwritten strokes against a target Chinese character using
 * offscreen mask coverage (did you write all strokes?) and precision
 * (did your strokes stay on the character's shape?).
 */
export function evaluateHanziDrawing(
  char: string,
  strokes: HanziStroke[],
  options?: { strict?: boolean }
): HanziCheckResult {
  const strict = Boolean(options?.strict);
  if (strokes.length === 0) {
    return {
      passed: false,
      score: 0,
      coverage: 0,
      precision: 0,
      headline: 'Nothing drawn yet',
      detail: `Write "${char}" on the pad with your pen, finger, or mouse first.`,
    };
  }

  const size = 120;

  const targetCanvas = document.createElement('canvas');
  targetCanvas.width = size;
  targetCanvas.height = size;
  const targetCtx = targetCanvas.getContext('2d');

  const userCanvas = document.createElement('canvas');
  userCanvas.width = size;
  userCanvas.height = size;
  const userCtx = userCanvas.getContext('2d');

  if (!targetCtx || !userCtx) {
    return {
      passed: true,
      score: 100,
      coverage: 1,
      precision: 1,
      headline: 'Saved!',
      detail: 'Canvas verification unavailable in this environment.',
    };
  }

  // 1. Render target character mask
  drawCenteredHanzi(targetCtx, char, size, '#000000');
  const targetMask = extractAlphaMask(targetCtx, size, 40);

  // 2. Render user strokes onto matching 120x120 canvas
  userCtx.strokeStyle = '#000000';
  userCtx.fillStyle = '#000000';
  userCtx.lineCap = 'round';
  userCtx.lineJoin = 'round';
  userCtx.lineWidth = 6.5;

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    if (stroke.length === 1) {
      userCtx.beginPath();
      userCtx.arc(stroke[0].x * size, stroke[0].y * size, 3.2, 0, Math.PI * 2);
      userCtx.fill();
      continue;
    }
    userCtx.beginPath();
    userCtx.moveTo(stroke[0].x * size, stroke[0].y * size);
    for (let i = 1; i < stroke.length; i++) {
      const prev = stroke[i - 1];
      const curr = stroke[i];
      const midX = ((prev.x + curr.x) / 2) * size;
      const midY = ((prev.y + curr.y) / 2) * size;
      userCtx.quadraticCurveTo(prev.x * size, prev.y * size, midX, midY);
    }
    const last = stroke[stroke.length - 1];
    userCtx.lineTo(last.x * size, last.y * size);
    userCtx.stroke();
  }

  const userMask = extractAlphaMask(userCtx, size, 40);

  let targetCount = 0;
  let userCount = 0;
  for (let i = 0; i < size * size; i++) {
    if (targetMask[i]) targetCount++;
    if (userMask[i]) userCount++;
  }

  if (userCount < 70) {
    return {
      passed: false,
      score: 10,
      coverage: 0,
      precision: 0,
      headline: 'Too little drawn',
      detail: `Write the full character "${char}" across the grid before checking.`,
    };
  }

  if (targetCount === 0) {
    return {
      passed: true,
      score: 100,
      coverage: 1,
      precision: 1,
      headline: 'Recorded!',
      detail: '',
    };
  }

  const dilatedTarget = dilateBinaryMask(targetMask, size, strict ? 6 : 7);
  const dilatedUser = dilateBinaryMask(userMask, size, strict ? 5 : 6);

  let coveredTarget = 0;
  for (let i = 0; i < size * size; i++) {
    if (targetMask[i] && dilatedUser[i]) coveredTarget++;
  }

  let inkInTargetZone = 0;
  for (let i = 0; i < size * size; i++) {
    if (userMask[i] && dilatedTarget[i]) inkInTargetZone++;
  }

  // 3x3 regional ink check helps reject wrong characters that happen to overlap in the center
  let regionPenalty = 0;
  const cell = size / 3;
  for (let ry = 0; ry < 3; ry++) {
    for (let rx = 0; rx < 3; rx++) {
      let regTarget = 0;
      let regUser = 0;
      for (let y = Math.floor(ry * cell); y < Math.floor((ry + 1) * cell); y++) {
        for (let x = Math.floor(rx * cell); x < Math.floor((rx + 1) * cell); x++) {
          const idx = y * size + x;
          if (targetMask[idx]) regTarget++;
          if (userMask[idx]) regUser++;
        }
      }
      if (regTarget > 18 && regUser === 0) regionPenalty += 0.08;
      if (regTarget === 0 && regUser > 24) regionPenalty += 0.08;
    }
  }

  const coverage = coveredTarget / targetCount;
  const precision = inkInTargetZone / userCount;
  const rawScore = (coverage * 0.58 + precision * 0.42 - (strict ? regionPenalty : regionPenalty * 0.5)) * 100;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  const minCov = strict ? 0.58 : 0.54;
  const minPrec = strict ? 0.58 : 0.52;
  const minScore = strict ? 64 : 60;
  const passed = coverage >= minCov && precision >= minPrec && score >= minScore;

  if (passed) {
    return {
      passed: true,
      score,
      coverage,
      precision,
      headline: score >= 84 ? `Excellent "${char}"! (${score}%)` : `Good "${char}"! (${score}%)`,
      detail: 'Nice proportions and stroke placement inside the grid.',
    };
  }

  if (strict) {
    return {
      passed: false,
      score,
      coverage,
      precision,
      headline: `Not quite right (${score}%)`,
      detail:
        coverage < minCov
          ? 'Missing strokes or different character shape — listen to the word and try again, or tap Reveal.'
          : 'Strokes do not match the expected character — clear and try writing the right character, or tap Reveal.',
    };
  }

  if (coverage < minCov && precision >= minPrec) {
    return {
      passed: false,
      score,
      coverage,
      precision,
      headline: `Missing part of "${char}" (${score}%)`,
      detail: 'Some strokes appear missing or too small — turn on Trace Guide if you want to check the shape.',
    };
  }

  if (precision < minPrec && coverage >= minCov) {
    return {
      passed: false,
      score,
      coverage,
      precision,
      headline: `Extra strokes or off-center (${score}%)`,
      detail: 'Try keeping your strokes aligned inside the grid lines.',
    };
  }

  return {
    passed: false,
    score,
    coverage,
    precision,
    headline: `Keep practicing "${char}" (${score}%)`,
    detail: 'Use the Trace Guide to match the character proportions, then try again from memory.',
  };
}
