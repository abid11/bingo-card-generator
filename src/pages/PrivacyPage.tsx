interface PrivacyPageProps {
  onNavigate: (path: string) => void;
}

export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  return (
    <div className="no-print mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <article className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 21, 2026
          </p>
        </div>

        <section className="space-y-3 text-[15px] leading-relaxed text-slate-700">
          <h2 className="font-display text-xl font-bold text-slate-900">
            1. Browser-only card generation
          </h2>
          <p>
            Bingo Card Generator runs entirely in your web browser. Custom word lists, card
            titles, grid settings, and generated bingo cards are processed locally on your
            device and are never uploaded to or stored on our servers. We do not require user
            accounts, logins, or payments.
          </p>
        </section>

        <section className="space-y-3 text-[15px] leading-relaxed text-slate-700">
          <h2 className="font-display text-xl font-bold text-slate-900">
            2. Local storage and cookie consent
          </h2>
          <p>
            When you click Accept or Decline on the cookie consent banner, we store your
            preference in your browser&apos;s <span className="font-mono text-sm">localStorage</span>{' '}
            under the key <span className="font-mono text-sm">bingo_cookie_consent</span> so the
            banner does not reappear on future visits. You can clear this preference anytime in
            your browser settings.
          </p>
        </section>

        <section className="space-y-3 text-[15px] leading-relaxed text-slate-700">
          <h2 className="font-display text-xl font-bold text-slate-900">
            3. Cookies and third-party advertising (Google AdSense)
          </h2>
          <p>
            We prepare reserved spaces on this site for future third-party advertising such as
            Google AdSense. Once enabled, third-party vendors including Google may use cookies
            to serve ads based on a user&apos;s prior visits to this website or other websites.
          </p>
          <p>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            visitors based on their visit to this site and/or other sites on the internet.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              You may opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-700 underline underline-offset-2"
              >
                Google Ads Settings
              </a>
              .
            </li>
            <li>
              You can also opt out of many third-party ad vendors&apos; cookies for personalized
              advertising at{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-700 underline underline-offset-2"
              >
                aboutads.info
              </a>
              .
            </li>
            <li>
              Declining optional cookies on our banner records your preference locally, and you
              can continue using the full bingo card generator without restriction.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-[15px] leading-relaxed text-slate-700">
          <h2 className="font-display text-xl font-bold text-slate-900">
            4. Contact
          </h2>
          <p>
            If you have questions about this privacy policy, email us at{' '}
            <a
              href="mailto:m.huzaifa1abid@gmail.com"
              className="font-medium text-indigo-700 underline underline-offset-2"
            >
              m.huzaifa1abid@gmail.com
            </a>{' '}
            or visit our{' '}
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="font-medium text-indigo-700 underline underline-offset-2"
            >
              Contact page
            </a>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
