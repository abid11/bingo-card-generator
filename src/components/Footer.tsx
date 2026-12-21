interface FooterProps {
  onNavigate: (path: string) => void;
}

const FOOTER_LINKS = [
  { label: 'Privacy', path: '/privacy' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
  { label: 'Blog', path: '/blog' },
] as const;

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="font-display text-base font-extrabold tracking-tight text-slate-900"
          >
            Bingo Card Generator
          </a>
          <p className="mt-1 text-xs text-slate-500">
            Free printable bingo cards crafted directly in your browser. No sign-up required.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.path}
              href={link.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.path);
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Bingo Card Generator</span>
          <span>Free client-side tool</span>
        </div>
      </div>
    </footer>
  );
}
