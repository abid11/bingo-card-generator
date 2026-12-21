import { useMemo, useState } from 'react';
import {
  Shuffle,
  Printer,
  ChevronDown,
  AlertCircle,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  generateBingoCards,
  getFreeSpaceEnabled,
  getRequiredWordCount,
  isValidBingoCard,
  parseCustomWords,
  type BingoCard,
  type BingoMode,
  type CardsPerPage,
  type GridSize,
} from '../lib/bingoGenerator';
import { SAMPLE_THEMES, type SampleTheme } from '../data/themes';
import { BingoCardPreview, PrintableCardsSheet } from '../components/BingoCardView';
import { AdPlaceholder } from '../components/AdPlaceholder';

interface HomePageProps {
  generatorSectionRef: React.RefObject<HTMLElement | null>;
  onNavigate: (path: string) => void;
}

const HOW_TO_STEPS = [
  {
    number: '01',
    title: 'Choose numbers or custom words',
    body: 'Pick classic 1–75 Bingo columns for traditional play, or switch to Custom Words to paste your own vocabulary list, party terms, or load a 30+ word theme.',
  },
  {
    number: '02',
    title: 'Set grid size, free space, and count',
    body: 'Select a 3×3, 4×4, or 5×5 grid, toggle the center FREE space on odd grids, customize your card title, and choose anywhere from 1 to 50 unique cards.',
  },
  {
    number: '03',
    title: 'Print or save as PDF',
    body: 'Pick 1, 2, or 4 cards per printed page and click Print / Download PDF. Only your clean black-and-white cards appear on paper with zero page splits.',
  },
];

const HOME_FAQS = [
  {
    q: 'Are all generated bingo cards really unique?',
    a: 'Yes. Every card signature is checked against a uniqueness set during generation so no two cards share the same layout or combination. In classic 5×5 Numbers mode, columns follow exact B (1–15), I (16–30), N (31–45), G (46–60), and O (61–75) ranges.',
  },
  {
    q: 'How many words do I need for a custom bingo card?',
    a: 'A 3×3 grid needs 8 unique words with a FREE space (or 9 without). A 4×4 grid needs 16 unique words because even grids have no center cell. A 5×5 grid needs 24 unique words with a FREE space (or 25 without). Adding 30+ words creates even richer variety across cards.',
  },
  {
    q: 'Why is the FREE space disabled on 4×4 grids?',
    a: 'A 4×4 grid has 16 cells arranged in an even number of rows and columns, so there is no single middle square. Switch to 3×3 or 5×5 whenever you want a centered FREE space.',
  },
  {
    q: 'How do I save my printable bingo cards as a PDF?',
    a: 'Click the Print / Download PDF button above your preview cards. In your browser print dialog, set the destination to "Save as PDF" and confirm the layout matches your chosen 1, 2, or 4 cards per page.',
  },
  {
    q: 'Is my custom word list stored on a server?',
    a: 'No. This bingo card generator runs 100% locally in your web browser. Nothing is uploaded, no login is required, and no API key is used.',
  },
];

export function HomePage({ generatorSectionRef, onNavigate }: HomePageProps) {
  const [mode, setMode] = useState<BingoMode>('numbers');
  const [gridSize, setGridSize] = useState<GridSize>(5);
  const [includeFreeSpace, setIncludeFreeSpace] = useState(true);
  const [cardCount, setCardCount] = useState(4);
  const [cardTitle, setCardTitle] = useState('BINGO');
  const [rawWords, setRawWords] = useState(() => SAMPLE_THEMES[0].words.join('\n'));
  const [activeThemeId, setActiveThemeId] = useState<SampleTheme['id'] | null>('classroom');
  const [cardsPerPage, setCardsPerPage] = useState<CardsPerPage>(2);

  const [cards, setCards] = useState<BingoCard[]>(() => {
    const initial = generateBingoCards({
      mode: 'numbers',
      gridSize: 5,
      includeFreeSpace: true,
      cardCount: 4,
      cardTitle: 'BINGO',
      customWords: SAMPLE_THEMES[0].words,
    });
    return initial.cards;
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const wordStats = useMemo(() => parseCustomWords(rawWords), [rawWords]);
  const freeEffective = getFreeSpaceEnabled(gridSize, includeFreeSpace);
  const requiredWords = getRequiredWordCount(gridSize, includeFreeSpace);
  const hasEnoughWords = wordStats.uniqueWords.length >= requiredWords;

  const runGeneration = (overrides?: Partial<{
    mode: BingoMode;
    gridSize: GridSize;
    includeFreeSpace: boolean;
    cardCount: number;
    cardTitle: string;
    customWords: string[];
  }>) => {
    const result = generateBingoCards({
      mode: overrides?.mode ?? mode,
      gridSize: overrides?.gridSize ?? gridSize,
      includeFreeSpace: overrides?.includeFreeSpace ?? includeFreeSpace,
      cardCount: overrides?.cardCount ?? cardCount,
      cardTitle: overrides?.cardTitle ?? cardTitle,
      customWords: overrides?.customWords ?? wordStats.uniqueWords,
    });

    setErrorMsg(result.error);
    setWarningMsg(result.warning);
    if (!result.error) {
      const nextMode = overrides?.mode ?? mode;
      const nextFree = overrides?.includeFreeSpace ?? includeFreeSpace;
      const verifiedCards = result.cards.filter((card) =>
        isValidBingoCard(card, nextMode, nextFree)
      );
      if (verifiedCards.length === result.cards.length) {
        setCards(verifiedCards);
      } else {
        // Defensive fallback: regenerate whole batch if any card unexpectedly failed validation
        const retry = generateBingoCards({
          mode: nextMode,
          gridSize: overrides?.gridSize ?? gridSize,
          includeFreeSpace: nextFree,
          cardCount: overrides?.cardCount ?? cardCount,
          cardTitle: overrides?.cardTitle ?? cardTitle,
          customWords: overrides?.customWords ?? wordStats.uniqueWords,
        });
        setCards(retry.cards.filter((card) => isValidBingoCard(card, nextMode, nextFree)));
        setWarningMsg(retry.warning);
      }
    }
  };

  const handleModeChange = (nextMode: BingoMode) => {
    setMode(nextMode);
    if (nextMode === 'numbers') {
      const nextTitle = cardTitle.trim().endsWith('BINGO') ? 'BINGO' : cardTitle;
      setCardTitle(nextTitle);
      runGeneration({ mode: 'numbers', cardTitle: nextTitle });
    } else {
      runGeneration({ mode: 'custom' });
    }
  };

  const handleGridSizeChange = (nextSize: GridSize) => {
    setGridSize(nextSize);
    runGeneration({ gridSize: nextSize });
  };

  const handleFreeSpaceToggle = () => {
    if (gridSize === 4) return;
    const next = !includeFreeSpace;
    setIncludeFreeSpace(next);
    runGeneration({ includeFreeSpace: next });
  };

  const handleCardCountChange = (value: number) => {
    const clamped = Math.max(1, Math.min(50, Number.isFinite(value) ? Math.round(value) : 1));
    setCardCount(clamped);
  };

  const handleLoadTheme = (theme: SampleTheme) => {
    const nextRaw = theme.words.join('\n');
    setMode('custom');
    setActiveThemeId(theme.id);
    setRawWords(nextRaw);
    setCardTitle(theme.defaultTitle);
    runGeneration({
      mode: 'custom',
      cardTitle: theme.defaultTitle,
      customWords: theme.words,
    });
  };

  const handleScrollToGenerator = () => {
    generatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePrint = () => {
    if (cards.length === 0) return;
    window.print();
  };

  const previewGridClass =
    cards.length === 1
      ? 'grid-cols-1 max-w-xl mx-auto'
      : 'grid-cols-1 md:grid-cols-2';

  return (
    <>
      <div className="no-print">
        {/* Hero Section */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto max-w-5xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-20 lg:px-8 text-center">
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold tracking-tight text-slate-900 leading-[1.06] text-balance mx-auto max-w-4xl">
              Create printable bingo cards in seconds
            </h1>
            <p className="mt-6 text-lg sm:text-xl leading-relaxed text-slate-600 max-w-2xl mx-auto text-balance">
              Build up to 50 unique custom word or classic 1–75 number cards for classrooms,
              showers, holidays, and game nights. Free, instant, and print-ready directly from
              your browser.
            </p>
            <div className="mt-9">
              <button
                type="button"
                onClick={handleScrollToGenerator}
                className="inline-flex items-center justify-center rounded-2xl bg-indigo-700 px-8 py-4 text-base font-semibold text-white shadow-sm transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
              >
                Create my bingo cards
              </button>
            </div>
          </div>
        </section>

        {/* Core Generator Tool */}
        <section
          ref={generatorSectionRef}
          id="generator"
          aria-label="Bingo card generator tool"
          className="mx-auto max-w-6xl px-4 pt-14 pb-6 sm:px-6 lg:px-8 scroll-mt-16"
        >
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
            {/* Top Toolbar: Mode & Theme */}
            <div className="flex flex-col gap-5 border-b border-slate-100 pb-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-2">
                  Card mode
                </span>
                <div
                  role="tablist"
                  aria-label="Bingo generation mode"
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'custom'}
                    onClick={() => handleModeChange('custom')}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === 'custom'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Custom Words
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'numbers'}
                    onClick={() => handleModeChange('numbers')}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mode === 'numbers'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Numbers 1–75
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-500 mb-2">
                  Sample themes (34 words each)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {SAMPLE_THEMES.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleLoadTheme(theme)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        mode === 'custom' && activeThemeId === theme.id
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600 shrink-0" aria-hidden="true" />
                      <span>{theme.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Settings Grid */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Title + Custom Words or Numbers Explanation */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <label
                    htmlFor="card-title-input"
                    className="block text-sm font-semibold text-slate-900 mb-1.5"
                  >
                    Card title
                  </label>
                  <input
                    id="card-title-input"
                    type="text"
                    value={cardTitle}
                    onChange={(e) => setCardTitle(e.target.value)}
                    placeholder="BINGO"
                    maxLength={40}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>

                {mode === 'custom' ? (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="custom-words-textarea"
                        className="text-sm font-semibold text-slate-900"
                      >
                        Custom words
                      </label>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          hasEnoughWords ? 'text-emerald-700 font-medium' : 'text-red-700 font-semibold'
                        }`}
                      >
                        {wordStats.uniqueWords.length} unique / {requiredWords} required
                        {wordStats.duplicateCount > 0
                          ? ` (${wordStats.duplicateCount} duplicate${wordStats.duplicateCount === 1 ? '' : 's'} ignored)`
                          : ''}
                      </span>
                    </div>
                    <textarea
                      id="custom-words-textarea"
                      value={rawWords}
                      onChange={(e) => {
                        setRawWords(e.target.value);
                        setActiveThemeId(null);
                      }}
                      rows={6}
                      placeholder="Enter one word or phrase per line (commas are also accepted)..."
                      className={`w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 resize-y ${
                        hasEnoughWords
                          ? 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20'
                          : 'border-red-300 focus:border-red-600 focus:ring-red-600/20'
                      }`}
                    />
                    <p className="mt-1.5 text-xs text-slate-500">
                      Enter one entry per line or separate with commas. Duplicate entries are
                      automatically removed.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {gridSize === 5
                        ? 'Classic 75-Ball B-I-N-G-O Columns'
                        : `Unique Numbers from 1–75 (${gridSize}×${gridSize})`}
                    </h2>
                    {gridSize === 5 ? (
                      <div className="mt-3 grid grid-cols-5 gap-2 text-center">
                        {[
                          { letter: 'B', range: '1–15' },
                          { letter: 'I', range: '16–30' },
                          { letter: 'N', range: '31–45' },
                          { letter: 'G', range: '46–60' },
                          { letter: 'O', range: '61–75' },
                        ].map((col) => (
                          <div
                            key={col.letter}
                            className="rounded-lg border border-slate-200 bg-white py-2.5 px-1"
                          >
                            <div className="font-display text-lg font-extrabold text-indigo-700">
                              {col.letter}
                            </div>
                            <div className="font-mono text-[11px] text-slate-600 tabular-nums">
                              {col.range}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Each card draws {requiredWords} unique random numbers between 1 and 75
                        {freeEffective ? ' plus a center FREE space' : ''} so no two cards share
                        the same combination.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Grid Size, Free Space, Card Count, Generate Actions */}
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <span className="block text-sm font-semibold text-slate-900 mb-2">
                    Grid size
                  </span>
                  <div
                    role="group"
                    aria-label="Grid size selector"
                    className="grid grid-cols-3 gap-2"
                  >
                    {([3, 4, 5] as const).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => handleGridSizeChange(size)}
                        aria-pressed={gridSize === size}
                        className={`rounded-xl border py-2.5 px-3 text-sm font-semibold transition-colors tabular-nums cursor-pointer ${
                          gridSize === size
                            ? 'border-indigo-700 bg-indigo-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        {size}×{size}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={freeEffective}
                      aria-label="Include center FREE space"
                      disabled={gridSize === 4}
                      onClick={handleFreeSpaceToggle}
                      className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full transition-colors p-0.5 ${
                        gridSize === 4
                          ? 'bg-slate-200 cursor-not-allowed'
                          : freeEffective
                          ? 'bg-indigo-700 cursor-pointer'
                          : 'bg-slate-300 cursor-pointer'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                          freeEffective ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-900">
                        Center FREE space
                      </span>
                      <span className="block text-xs text-slate-600 mt-0.5">
                        {gridSize === 4
                          ? 'Disabled on 4×4 grids because even grids have no single center square.'
                          : freeEffective
                          ? 'Middle square is marked FREE automatically on every card.'
                          : 'Middle square is filled with a regular word or number.'}
                      </span>
                    </span>
                  </label>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="card-count-number"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Number of unique cards
                    </label>
                    <input
                      id="card-count-number"
                      type="number"
                      min={1}
                      max={50}
                      value={cardCount}
                      onChange={(e) => handleCardCountChange(Number(e.target.value))}
                      className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-center font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>
                  <input
                    id="card-count-slider"
                    aria-label="Number of unique cards slider"
                    type="range"
                    min={1}
                    max={50}
                    value={cardCount}
                    onChange={(e) => handleCardCountChange(Number(e.target.value))}
                    className="w-full accent-indigo-700 cursor-pointer"
                  />
                  <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                    <span>1 card</span>
                    <span>25</span>
                    <span>50 cards</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row pt-1">
                  <button
                    type="button"
                    onClick={() => runGeneration()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Generate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => runGeneration()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Shuffle / Regenerate</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Validation feedback */}
            {errorMsg && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!errorMsg && warningMsg && (
              <div
                role="status"
                className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{warningMsg}</span>
              </div>
            )}
          </div>

          {/* Preview & Print Controls */}
          <div className="mt-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  Preview ({cards.length} unique {cards.length === 1 ? 'card' : 'cards'})
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Every printed page hides menus and controls automatically so only your cards
                  print in crisp black-and-white.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                    Per page:
                  </span>
                  <div
                    role="group"
                    aria-label="Cards per printed page"
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-200/70 p-1"
                  >
                    {([1, 2, 4] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setCardsPerPage(count)}
                        aria-pressed={cardsPerPage === count}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          cardsPerPage === count
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={cards.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Print / Download PDF</span>
                </button>
              </div>
            </div>

            {cards.length > 0 && (
              <div className={`grid gap-6 ${previewGridClass}`}>
                {cards.map((card) => (
                  <BingoCardPreview key={`${card.id}-${card.cells.map((c) => c.value).join('-')}`} card={card} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* AdSense Placeholder Below Tool */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <AdPlaceholder />
        </div>

        {/* How-to Steps */}
        <section
          aria-labelledby="how-to-heading"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 border-t border-slate-200"
        >
          <div className="max-w-2xl">
            <h2
              id="how-to-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-slate-900 text-balance"
            >
              How to create printable bingo cards
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Generate an entire stack of unique bingo sheets ready for any group in three fast
              steps.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {HOW_TO_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="font-mono text-sm font-semibold text-indigo-700 tabular-nums">
                  {step.number}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5">
            <p className="text-sm text-slate-700">
              Looking for game ideas, classroom tips, and holiday word lists?
            </p>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/blog');
              }}
              className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 hover:underline underline-offset-4 whitespace-nowrap"
            >
              Browse our 10 Bingo Guides →
            </a>
          </div>
        </section>

        {/* Home FAQ */}
        <section
          aria-labelledby="home-faq-heading"
          className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 lg:px-8"
        >
          <h2
            id="home-faq-heading"
            className="font-display text-3xl font-extrabold tracking-tight text-slate-900 text-center"
          >
            Frequently asked questions
          </h2>

          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6">
            {HOME_FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-left text-base font-semibold text-slate-900 hover:text-indigo-800">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* Print-Only Paginated Cards */}
      <PrintableCardsSheet cards={cards} cardsPerPage={cardsPerPage} />
    </>
  );
}
