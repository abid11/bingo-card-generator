import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CookieBanner } from './components/CookieBanner';
import { HomePage } from './pages/HomePage';
import { BlogIndexPage } from './pages/BlogIndexPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { BLOG_POSTS } from './data/blogPosts';

const DEFAULT_TITLE = 'Bingo Card Generator — Free Printable Bingo Cards';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned || '/';
}

export default function App({ initialPath }: { initialPath?: string } = {}) {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/'))
  );
  const generatorSectionRef = useRef<HTMLElement | null>(null);
  const pendingScrollToGenerator = useRef(false);

  const navigate = useCallback((to: string) => {
    const target = normalizePath(to);
    if (normalizePath(window.location.pathname) !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentPath(target);
    if (!pendingScrollToGenerator.current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleJumpToGenerator = useCallback(() => {
    if (currentPath === '/') {
      generatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      pendingScrollToGenerator.current = true;
      navigate('/');
    }
  }, [currentPath, navigate]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (currentPath === '/' && pendingScrollToGenerator.current) {
      pendingScrollToGenerator.current = false;
      window.requestAnimationFrame(() => {
        generatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [currentPath]);

  // Keep document.title synchronized per route while preserving exact home title
  useEffect(() => {
    if (currentPath === '/') {
      document.title = DEFAULT_TITLE;
    } else if (currentPath === '/blog') {
      document.title = 'Blog — Bingo Card Generator';
    } else if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.slice('/blog/'.length);
      const found = BLOG_POSTS.find((p) => p.slug === slug);
      document.title = found ? `${found.title} — Bingo Card Generator` : DEFAULT_TITLE;
    } else if (currentPath === '/privacy') {
      document.title = 'Privacy Policy — Bingo Card Generator';
    } else if (currentPath === '/about') {
      document.title = 'About — Bingo Card Generator';
    } else if (currentPath === '/contact') {
      document.title = 'Contact — Bingo Card Generator';
    } else {
      document.title = DEFAULT_TITLE;
    }
  }, [currentPath]);

  const renderPage = () => {
    if (currentPath === '/blog') {
      return <BlogIndexPage onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.slice('/blog/'.length);
      const post = BLOG_POSTS.find((p) => p.slug === slug);
      if (post) {
        return <BlogPostPage post={post} onNavigate={navigate} />;
      }
      return <BlogIndexPage onNavigate={navigate} />;
    }
    if (currentPath === '/privacy') {
      return <PrivacyPage onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage />;
    }
    return (
      <HomePage
        generatorSectionRef={generatorSectionRef}
        onNavigate={navigate}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onJumpToGenerator={handleJumpToGenerator}
      />

      <main className="flex-1">{renderPage()}</main>

      <Footer onNavigate={navigate} />

      <CookieBanner onOpenPrivacy={() => navigate('/privacy')} />
    </div>
  );
}
