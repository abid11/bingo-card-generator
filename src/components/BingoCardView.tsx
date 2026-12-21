import { BINGO_COLUMNS, type BingoCard, type CardsPerPage } from '../lib/bingoGenerator';

interface BingoCardPreviewProps {
  card: BingoCard;
}

export function BingoCardPreview({ card }: BingoCardPreviewProps) {
  const { gridSize, showBingoHeader, cells, title, id } = card;

  const gridColsClass =
    gridSize === 3
      ? 'grid-cols-3'
      : gridSize === 4
      ? 'grid-cols-4'
      : 'grid-cols-5';

  const cellTextClass =
    gridSize === 3
      ? 'text-sm sm:text-base min-h-[76px] sm:min-h-[84px]'
      : gridSize === 4
      ? 'text-xs sm:text-sm min-h-[68px] sm:min-h-[74px]'
      : showBingoHeader
      ? 'text-base sm:text-lg font-mono tabular-nums min-h-[56px] sm:min-h-[62px]'
      : 'text-[11px] sm:text-xs min-h-[60px] sm:min-h-[66px]';

  return (
    <article
      aria-label={`${title} Card ${id}`}
      className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs"
    >
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-lg font-extrabold tracking-tight text-slate-900 break-words leading-tight">
          {title}
        </h3>
        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums shrink-0">
          Card #{id}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border-2 border-slate-900">
        {showBingoHeader && (
          <div className="grid grid-cols-5 bg-slate-900 text-white">
            {BINGO_COLUMNS.map((letter) => (
              <div
                key={letter}
                className="py-1.5 text-center font-display text-base font-extrabold tracking-wider border-r border-slate-700 last:border-r-0"
              >
                {letter}
              </div>
            ))}
          </div>
        )}

        <div className={`grid ${gridColsClass} bg-slate-900 gap-[1.5px]`}>
          {cells.map((cell, idx) => (
            <div
              key={`${card.id}-${idx}`}
              className={`flex items-center justify-center p-1.5 sm:p-2 text-center leading-tight break-words [overflow-wrap:anywhere] ${cellTextClass} ${
                cell.isFree
                  ? 'bg-indigo-50 font-display font-extrabold tracking-wide text-indigo-800'
                  : 'bg-white font-semibold text-slate-900'
              }`}
            >
              <span>{cell.value}</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

interface PrintableCardsSheetProps {
  cards: BingoCard[];
  cardsPerPage: CardsPerPage;
}

/**
 * Hidden on screen, shown exclusively via @media print.
 * Chunks cards into sheets of 1, 2, or 4 so every printed page respects
 * the user's selected layout and cards never split across pages.
 */
export function PrintableCardsSheet({ cards, cardsPerPage }: PrintableCardsSheetProps) {
  const sheets: BingoCard[][] = [];
  for (let i = 0; i < cards.length; i += cardsPerPage) {
    sheets.push(cards.slice(i, i + cardsPerPage));
  }

  return (
    <div className="print-only-cards" aria-hidden="true">
      {sheets.map((sheetCards, sheetIndex) => (
        <div
          key={`sheet-${sheetIndex}`}
          className={`print-sheet print-sheet-${cardsPerPage}`}
        >
          {sheetCards.map((card) => (
            <div key={`print-card-${card.id}`} className="print-card-box">
              <div className="print-card-header flex items-baseline justify-between gap-2">
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 800,
                    fontSize:
                      cardsPerPage === 1 ? '26pt' : cardsPerPage === 2 ? '18pt' : '12pt',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {card.title}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: cardsPerPage === 1 ? '12pt' : '9pt',
                    fontWeight: 600,
                  }}
                >
                  Card #{card.id}
                </span>
              </div>

              {card.showBingoHeader && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    borderTop: '2px solid #000000',
                    borderLeft: '2px solid #000000',
                    borderRight: '2px solid #000000',
                  }}
                >
                  {BINGO_COLUMNS.map((letter) => (
                    <div
                      key={letter}
                      className="print-col-head"
                      style={{
                        fontSize:
                          cardsPerPage === 1 ? '20pt' : cardsPerPage === 2 ? '14pt' : '10pt',
                      }}
                    >
                      {letter}
                    </div>
                  ))}
                </div>
              )}

              <div
                className="print-card-grid"
                style={{
                  gridTemplateColumns: `repeat(${card.gridSize}, 1fr)`,
                }}
              >
                {card.cells.map((cell, idx) => (
                  <div
                    key={`pcell-${card.id}-${idx}`}
                    className={`print-card-cell ${cell.isFree ? 'print-free-cell' : ''}`}
                  >
                    {cell.value}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
