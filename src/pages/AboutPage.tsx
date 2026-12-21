interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="no-print mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          About Bingo Card Generator
        </h1>

        <div className="space-y-4 text-[15px] leading-relaxed text-slate-700">
          <p>
            Bingo Card Generator is a free, lightweight tool designed to help teachers, parents,
            event planners, and team hosts create clean printable bingo cards in under a minute.
          </p>
          <p>
            Too many online bingo makers lock bulk printing behind accounts, clutter printed
            pages with watermarks, or produce duplicate cards when you need 25 or 40 copies. We
            built a fast, client-side alternative that focuses on sharp typography, mathematically
            unique cards, and hassle-free printing.
          </p>
        </div>

        <section className="space-y-3 border-t border-slate-100 pt-6">
          <h2 className="font-display text-xl font-bold text-slate-900">
            What makes this tool different
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-[15px] leading-relaxed text-slate-700">
            <li>Classic 75-ball B–I–N–G–O column rules for 5×5 numbers mode.</li>
            <li>Custom word mode with live unique counts and instant 30+ word starter themes.</li>
            <li>Up to 50 unique cards per run with signature deduplication.</li>
            <li>Dedicated print stylesheet supporting 1, 2, or 4 cards per page with zero split grids.</li>
            <li>100% browser-based—no accounts, no uploads, no backend tracking of your words.</li>
          </ul>
        </section>

        <div className="pt-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Open the generator
          </a>
        </div>
      </article>
    </div>
  );
}
