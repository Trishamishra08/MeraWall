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

      <dialog ref={menu} aria-label="Menu" onClick={(e) => e.target === menu.current && menu.current.close()} className="m-0 h-dvh max-h-none w-[78%] max-w-[320px] bg-cream p-0 text-ink backdrop:bg-black/50">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between bg-brand-deep p-3 text-white">
            <div>
              <p className="font-heading text-base font-semibold">{name}</p>
              <p className="text-xs opacity-80">+91 {user.mobile}</p>
            </div>
            <button type="button" className={iconButton} aria-label="Close menu" onClick={() => menu.current.close()}><X size={22} /></button>
          </div>
          <nav aria-label="Menu" className="flex-1 p-2">
            {links.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="flex min-h-10 items-center gap-3 rounded-xl px-3 font-medium hover:bg-brand-tint"><Icon size={20} className="text-brand" aria-hidden="true" />{label}</Link>
            ))}
          </nav>
          <button type="button" onClick={signOut} className="m-2 flex min-h-10 items-center gap-3 rounded-xl px-3 font-medium text-brand-deep hover:bg-brand-tint"><LogOut size={20} aria-hidden="true" />Sign out</button>
        </div>
      </dialog>
    </header>
  );
}
