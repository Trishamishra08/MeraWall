import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { formatDate, useContent } from '@merawall/client';
import { Card } from '@merawall/ui';
import { Page } from '../layout/Page.jsx';

export const newestFirst = (posts) => [...posts].sort((a, b) => b.date.localeCompare(a.date));

export function NewsPage() {
  const { posts } = useContent();
  const { hash } = useLocation();
  // After the page's own scroll to top.
  useEffect(() => {
    const timer = setTimeout(() => hash && document.getElementById(hash.slice(1))?.scrollIntoView(), 50);
    return () => clearTimeout(timer);
  }, [hash, posts]);
  return (
    <Page title="News" text="Updates from Mera Wall.">
      {posts.length === 0 && <p className="py-8 text-center text-sm text-ink-soft">No news yet.</p>}
      <div className="mx-auto max-w-3xl space-y-4">
        {newestFirst(posts).map((p) => <Card as="article" key={p.id} id={p.id} className="scroll-mt-28 p-4 md:p-6"><h2 className="font-heading text-lg font-semibold text-brand-dark">{p.title}</h2><p className="mb-2 text-[11px] text-brand">{formatDate(p.date)}</p><p className="whitespace-pre-line text-xs md:text-sm">{p.text}</p></Card>)}
      </div>
    </Page>
  );
}
