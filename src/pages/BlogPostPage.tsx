import { ArrowLeft, ArrowRight } from 'lucide-react';
import { BLOG_POSTS, type BlogPost } from '../data/blogPosts';
import { AdPlaceholder } from '../components/AdPlaceholder';

interface BlogPostPageProps {
  post: BlogPost;
  onNavigate: (path: string) => void;
}

export function BlogPostPage({ post, onNavigate }: BlogPostPageProps) {
  const related = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="no-print mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <a
        href="/blog"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/blog');
        }}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All articles</span>
      </a>

      <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-10">
        <div className="text-xs font-medium text-slate-500">
          <span>{post.category}</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">
            ·
          </span>
          <span>{post.readTime}</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">
            ·
          </span>
          <span>{post.publishedDate}</span>
        </div>

        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight text-balance">
          {post.title}
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">
          {post.excerpt}
        </p>

        <div className="mt-8 space-y-8 border-t border-slate-100 pt-8">
          {post.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-base leading-relaxed text-slate-700"
                >
                  {para}
                </p>
              ))}
              {section.tips && (
                <ul className="space-y-2.5 pl-5 list-disc text-[15px] leading-relaxed text-slate-700">
                  {section.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Internal CTA link to generator */}
        <div className="mt-10 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">
              Ready to print your own cards?
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Open our free printable bingo card generator to create up to 50 unique sheets in
              seconds.
            </p>
          </div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 whitespace-nowrap shrink-0"
          >
            <span>Open Generator</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </article>

      <AdPlaceholder />

      <section aria-labelledby="more-guides-heading" className="mt-8">
        <h2
          id="more-guides-heading"
          className="font-display text-2xl font-bold text-slate-900 mb-5"
        >
          More bingo guides
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {related.map((item) => (
            <a
              key={item.slug}
              href={`/blog/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/blog/${item.slug}`);
              }}
              className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-indigo-300 transition-colors"
            >
              <div className="text-xs text-slate-500">{item.category}</div>
              <div className="mt-1.5 font-display text-base font-bold text-slate-900 leading-snug">
                {item.title}
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
