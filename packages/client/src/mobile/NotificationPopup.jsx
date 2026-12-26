import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { api, areaKey } from '../lib/api.js';
import { notificationLink } from './notification.js';

const CHECK_MS = 30_000;
const SHOW_MS = 5_000;

/** Pops up the newest unread update once: approved, booked, payment pending, ad posted and so on. */
export function NotificationPopup({ className = 'mx-auto max-w-[480px]' }) {
  const { pathname } = useLocation();
  const [item, setItem] = useState(null);

  useEffect(() => {
    if (pathname === '/notifications') { setItem(null); return undefined; }
    let live = true;
    const check = async () => {
      // In a hidden tab it would disappear unseen, so wait until the person is back.
      if (document.visibilityState !== 'visible') return;
      const data = await api('~/notifications').catch(() => null);
      const newest = data?.items.find((n) => !n.read);
      if (!live || !newest || localStorage.getItem(areaKey('lastPopup')) === newest.id) return;
      localStorage.setItem(areaKey('lastPopup'), newest.id);
      // The page it leads to is already open and shows the change itself.
      if (notificationLink(newest) === pathname) return;
      setItem(newest);
    };
    check();
    const timer = setInterval(check, CHECK_MS);
    window.addEventListener('merawall:updated', check);
    document.addEventListener('visibilitychange', check);
    return () => { live = false; clearInterval(timer); window.removeEventListener('merawall:updated', check); document.removeEventListener('visibilitychange', check); };
  }, [pathname]);

  useEffect(() => {
    if (!item) return undefined;
    const timer = setTimeout(() => setItem(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [item]);

  return (
    <div role="status" className={`pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-40 px-3 ${className}`}>
      {item && (
        <div className="pointer-events-auto flex items-center rounded-xl border border-cream-line bg-white shadow-[0_10px_30px_-6px_rgba(117,27,37,0.4)]">
          <Link to={notificationLink(item)} onClick={() => setItem(null)} className="flex min-w-0 flex-1 items-center gap-2.5 p-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Bell size={15} aria-hidden="true" /></span>
            <span className="min-w-0"><span className="block text-[13px] font-semibold">{item.title}</span><span className="block text-[11px] text-ink-soft">{item.body}</span></span>
          </Link>
          <button type="button" aria-label="Close alert" onClick={() => setItem(null)} className="flex size-9 shrink-0 items-center justify-center text-ink-soft"><X size={18} /></button>
        </div>
      )}
    </div>
  );
}
