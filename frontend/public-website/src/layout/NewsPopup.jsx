import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '@merawall/client';
import { buttonClass } from '@merawall/ui';

const SEEN = 'merawall.site.newsSeen';

/** Shows a post marked as a pop-up, once per visitor. Never over the registration form. */
export function NewsPopup() {
  const { posts } = useContent();
  const { pathname } = useLocation();
  const ref = useRef(null);
  const [seen, setSeen] = useState(() => localStorage.getItem(SEEN));
  const post = pathname === '/' ? posts.find((p) => p.popup) : undefined;
  const open = post && post.id !== seen;
  useEffect(() => { if (open) ref.current.showModal(); }, [open]);
  if (!open) return null;
  const close = () => { localStorage.setItem(SEEN, post.id); setSeen(post.id); };
  return (
    <dialog ref={ref} aria-label={post.title} onClose={close} onClick={(e) => e.target === ref.current && close()} className="w-[min(92vw,440px)] rounded-2xl bg-white p-0 text-ink backdrop:bg-black/50">
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3"><h2 className="font-heading text-lg font-semibold text-brand-dark">{post.title}</h2><button type="button" aria-label="Close" onClick={close} className="-mr-2 -mt-1.5 flex size-9 shrink-0 items-center justify-center"><X size={18} /></button></div>
        <p className="line-clamp-6 whitespace-pre-line text-xs md:text-sm">{post.text}</p>
        <Link to={`/news#${post.id}`} onClick={close} className={buttonClass('primary', 'w-full')}>Read more</Link>
      </div>
    </dialog>
  );
}
