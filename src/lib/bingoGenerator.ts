export type BingoMode = 'custom' | 'numbers';
export type GridSize = 3 | 4 | 5;
export type CardsPerPage = 1 | 2 | 4;

export interface BingoCell {
  value: string;
  isFree: boolean;
}

export interface BingoCard {
  id: number;
  title: string;
  gridSize: GridSize;
  showBingoHeader: boolean;
  cells: BingoCell[]; // row-major order, length ALWAYS equals gridSize * gridSize
}

export interface GenerateOptions {
  mode: BingoMode;
  gridSize: GridSize;
  includeFreeSpace: boolean;
  cardCount: number;
  cardTitle: string;
  customWords: string[];
}

export interface GenerateResult {
  cards: BingoCard[];
  error: string | null;
  warning: string | null;
}

export const BINGO_COLUMNS = ['B', 'I', 'N', 'G', 'O'] as const;

export const COLUMN_RANGES: readonly [number, number][] = [
  [1, 15],  // B
  [16, 30], // I
  [31, 45], // N
  [46, 60], // G
  [61, 75], // O
];

/**
 * Parses raw textarea input (newlines and/or commas) and removes duplicate words
 * case-insensitively while preserving the user's original capitalization.
 */
export function parseCustomWords(raw: string): {
  uniqueWords: string[];
  totalEntries: number;
  duplicateCount: number;
} {
  const tokens = raw
    .split(/[\r\n,]+/)
    .map((item) => item.trim().replace(/\s+/g, ' '))
    .filter(Boolean);

  const seen = new Set<string>();
  const uniqueWords: string[] = [];

  for (const word of tokens) {
    const key = word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueWords.push(word);
    }
  }

  return {
    uniqueWords,
    totalEntries: tokens.length,
    duplicateCount: tokens.length - uniqueWords.length,
  };
}

export function getFreeSpaceEnabled(gridSize: GridSize, includeFreeSpace: boolean): boolean {
  return gridSize !== 4 && includeFreeSpace;
}

export function getCenterIndex(gridSize: GridSize): number | null {
  if (gridSize % 2 === 0) return null;
  return Math.floor((gridSize * gridSize) / 2); // 4 for 3x3, 12 for 5x5
}

export function getRequiredWordCount(gridSize: GridSize, includeFreeSpace: boolean): number {
  const total = gridSize * gridSize;
  return getFreeSpaceEnabled(gridSize, includeFreeSpace) ? total - 1 : total;
}

/**
 * Fisher–Yates shuffle sampling `count` unique items WITHOUT replacement.
 */
function sampleWithoutReplacement<T>(pool: readonly T[], count: number): T[] {
  if (count > pool.length) {
    throw new Error(`Cannot sample ${count} unique items from pool of length ${pool.length}.`);
  }
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function rangeArray(start: number, end: number): number[] {
  const out: number[] = [];
  for (let n = start; n <= end; n++) {
    out.push(n);
  }
  return out;
}

/**
 * Transposes a 5-column matrix (each column length 5) into a 25-cell row-major grid.
 */
function transposeColumnsToRowMajor(columns: BingoCell[][]): BingoCell[] {
  const grid: BingoCell[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      grid.push(columns[col][row]);
    }
  }
  return grid;
}

/**
 * Builds a single 5x5 classic Numbers card column by column (B, I, N, G, O),
 * sampling strictly WITHOUT replacement within each column's range, then transposes
 * columns into row-major order. FREE sits strictly at center index 12 (col 2, row 2) when ON.
 */
function buildClassic5x5NumberCells(freeEnabled: boolean): BingoCell[] {
  const columns: BingoCell[][] = COLUMN_RANGES.map(([min, max], colIndex) => {
    const pool = rangeArray(min, max);
    const isCenterCol = colIndex === 2;

    if (isCenterCol && freeEnabled) {
      // Sample 4 unique values from 31–45 and insert FREE at exact row 2
      const sampled = sampleWithoutReplacement(pool, 4);
      return [
        { value: String(sampled[0]), isFree: false },
        { value: String(sampled[1]), isFree: false },
        { value: 'FREE', isFree: true },
        { value: String(sampled[2]), isFree: false },
        { value: String(sampled[3]), isFree: false },
      ];
    }

    // All other columns (or N column when FREE is OFF): 5 unique values
    return sampleWithoutReplacement(pool, 5).map((n) => ({
      value: String(n),
      isFree: false,
    }));
  });

  return transposeColumnsToRowMajor(columns);
}

/**
 * Builds a single row-major grid by sampling `needed` unique values without replacement
 * and inserting FREE at the exact center index (4 for 3x3, 12 for 5x5) without dropping
 * or shifting any other cell beyond the intended center slot.
 */
function buildFlatGridCells(
  gridSize: GridSize,
  freeEnabled: boolean,
  sourceValues: readonly string[]
): BingoCell[] {
  const totalCells = gridSize * gridSize;
  const centerIdx = freeEnabled ? getCenterIndex(gridSize) : null;
  const needed = centerIdx !== null ? totalCells - 1 : totalCells;
  const sampled = sampleWithoutReplacement(sourceValues, needed);

  const cells: BingoCell[] = [];
  let cursor = 0;

  for (let idx = 0; idx < totalCells; idx++) {
    if (centerIdx !== null && idx === centerIdx) {
      cells.push({ value: 'FREE', isFree: true });
    } else {
      cells.push({ value: sampled[cursor++], isFree: false });
    }
  }

  return cells;
}

function buildSingleCardCells(
  mode: BingoMode,
  gridSize: GridSize,
  freeEnabled: boolean,
  customWords: string[]
): BingoCell[] {
  if (mode === 'numbers' && gridSize === 5) {
    return buildClassic5x5NumberCells(freeEnabled);
  }

  if (mode === 'numbers') {
    const numbersPool = rangeArray(1, 75).map((n) => String(n));
    return buildFlatGridCells(gridSize, freeEnabled, numbersPool);
  }

  return buildFlatGridCells(gridSize, freeEnabled, customWords);
}

/**
 * Defensive invariant validator guaranteeing a generated card is structurally
 * and mathematically valid before entering application state.
 */
export function isValidBingoCard(
  card: BingoCard,
  mode: BingoMode,
  includeFreeSpace: boolean
): boolean {
  const { gridSize, cells } = card;
  const expectedLength = gridSize * gridSize;
  if (!Array.isArray(cells) || cells.length !== expectedLength) {
    return false;
  }

  const freeEnabled = getFreeSpaceEnabled(gridSize, includeFreeSpace);
  const expectedCenter = freeEnabled ? getCenterIndex(gridSize) : null;
  const seenNonFree = new Set<string>();

  for (let idx = 0; idx < expectedLength; idx++) {
    const cell = cells[idx];
    if (!cell || typeof cell.value !== 'string') return false;
    const trimmed = cell.value.trim();
    if (!trimmed) return false;

    if (expectedCenter !== null && idx === expectedCenter) {
      if (!cell.isFree || trimmed !== 'FREE') return false;
      continue;
    }

    // No unexpected FREE cells anywhere else
    if (cell.isFree) return false;

    const dedupeKey = mode === 'numbers' ? trimmed : trimmed.toLowerCase();
    if (seenNonFree.has(dedupeKey)) return false;
    seenNonFree.add(dedupeKey);

    if (mode === 'numbers') {
      if (!/^\d+$/.test(trimmed)) return false;
      const num = Number(trimmed);
      if (!Number.isInteger(num)) return false;

      if (gridSize === 5) {
        const col = idx % 5;
        const [min, max] = COLUMN_RANGES[col];
        if (num < min || num > max) return false;
      } else {
        if (num < 1 || num > 75) return false;
      }
    }
  }

  return true;
}

export function generateBingoCards(options: GenerateOptions): GenerateResult {
  const { mode, gridSize, includeFreeSpace, customWords } = options;
  const targetCount = Math.max(1, Math.min(50, Math.round(options.cardCount || 1)));
  const freeEnabled = getFreeSpaceEnabled(gridSize, includeFreeSpace);
  const required = getRequiredWordCount(gridSize, includeFreeSpace);
  const title = options.cardTitle.trim() || 'BINGO';

  // Ensure custom words pool is strictly deduplicated & non-blank
  const cleanCustomWords =
    mode === 'custom' ? parseCustomWords(customWords.join('\n')).uniqueWords : [];

  if (mode === 'custom' && cleanCustomWords.length < required) {
    return {
      cards: [],
      error: `Please enter at least ${required} unique words for a ${gridSize}×${gridSize} grid${
        freeEnabled ? ' with a FREE space' : ''
      } (currently ${cleanCustomWords.length}).`,
      warning: null,
    };
  }

  const seenSignatures = new Set<string>();
  const cards: BingoCard[] = [];
  const maxAttempts = targetCount * 60;
  let attempts = 0;

  while (cards.length < targetCount && attempts < maxAttempts) {
    attempts++;
    const cells = buildSingleCardCells(mode, gridSize, freeEnabled, cleanCustomWords);
    const candidate: BingoCard = {
      id: cards.length + 1,
      title,
      gridSize,
      showBingoHeader: mode === 'numbers' && gridSize === 5,
      cells,
    };

    // Defensive check: reject and regenerate entire card if any invariant fails
    if (!isValidBingoCard(candidate, mode, includeFreeSpace)) {
      continue;
    }

    // Unique-card check: reject and regenerate entire card on signature collision
    const signature = cells
      .map((c) => (c.isFree ? '__FREE__' : c.value.trim().toLowerCase()))
      .join('|');
    if (seenSignatures.has(signature)) {
      continue;
    }
    seenSignatures.add(signature);

    cards.push(candidate);
  }

  const warning =
    cards.length < targetCount
      ? `Generated ${cards.length} unique cards (maximum distinct arrangements found with the current word pool).`
      : null;

  return {
    cards,
    error: null,
    warning,
  };
}
