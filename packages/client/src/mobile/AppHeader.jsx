import { useEffect, useRef } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../Logo.jsx';
import { useSession } from '../session.jsx';
import { BellLink } from './BellLink.jsx';

const iconButton = 'relative flex size-9 items-center justify-center rounded-full';

/** Home header of an app. `links`: the side menu, [{ to, icon, label }]. `action`: the button beside the bell, { to, icon, label }. `children` takes the place of the logo. */
export function AppHeader({ name, links, action: { to: actionTo, icon: ActionIcon, label: actionLabel }, children }) {
  const { user, signOut } = useSession();
  const menu = useRef(null);
  // The native dialog handles focus and Escape; close it if the screen changes.
  useEffect(() => () => menu.current?.close(), []);

  return (
    <header className="flex items-center justify-between px-2 py-1">
      <button type="button" className={iconButton} aria-label="Open menu" onClick={() => menu.current.showModal()}><Menu size={21} /></button>
      {children ? <div className="min-w-0 flex-1 px-1">{children}</div> : <Logo width="76" height="38" className="ml-9 w-[76px]" />}
      <div className="flex">
        <Link to={actionTo} className={iconButton} aria-label={actionLabel}><ActionIcon size={19} /></Link>
        <BellLink />
      </div>

      <dialog ref={menu} aria-label="Menu" onClick={(e) => e.target === menu.current && menu.current.close()} className="menu-in m-0 h-dvh max-h-none w-[76%] max-w-[310px] overflow-hidden rounded-r-3xl bg-cream p-0 text-ink shadow-2xl backdrop:bg-black/50">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between bg-brand-deep py-4 pl-5 pr-3 text-white">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium leading-snug">{name}</p>
              <p className="mt-0.5 text-xs tracking-wide opacity-80">+91 {user.mobile}</p>
            </div>
            <button type="button" className={iconButton} aria-label="Close menu" onClick={() => menu.current.close()}><X size={22} /></button>
          </div>
          <nav aria-label="Menu" className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
            {links.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="flex min-h-12 items-center gap-3.5 rounded-xl px-3 text-sm tracking-[0.01em] hover:bg-brand-tint"><Icon size={19} strokeWidth={1.7} className="text-brand" aria-hidden="true" />{label}</Link>
            ))}
          </nav>
          <div className="border-t border-cream-line px-5 pb-[calc(40px+env(safe-area-inset-bottom))] pt-4">
            <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-brand/40 text-sm text-brand-deep hover:bg-brand-tint"><LogOut size={18} strokeWidth={1.7} aria-hidden="true" />Sign out</button>
          </div>
        </div>
      </dialog>
    </header>
  );
}
