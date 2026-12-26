import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo, links, useContent, useSession } from '@merawall/client';
import { buttonClass } from '@merawall/ui';
import { LINKS } from './links.js';

export function Header() {
  const { ticker } = useContent();
  const { status } = useSession();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  const account = status === 'signedIn' ? 'My Walls' : 'Owner Login';

  return (
    <header className="sticky top-0 z-40 bg-white">
      <p className="overflow-hidden whitespace-nowrap bg-brand-ticker px-2 py-1.5 text-center text-[clamp(8.5px,2.6vw,12px)] font-medium text-white">{ticker.join('  |  ')}</p>
      <div className="border-b border-cream-line">
        <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-3 py-1.5 xl:px-0">
          <Link to="/" aria-label="Mera Wall home" className="shrink-0"><Logo width="84" height="42" className="w-[84px] lg:w-[104px]" /></Link>
          <nav aria-label="Main" className="hidden flex-1 justify-center gap-5 lg:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `border-b-2 py-2 text-[13px] font-medium ${isActive ? 'border-brand-dark text-brand-dark' : 'border-transparent hover:text-brand'}`}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <a href={links.ownerApp()} className="inline-flex min-h-9 items-center gap-1 rounded-xl px-2 text-xs font-semibold text-brand-dark hover:bg-brand-tint"><User size={15} aria-hidden="true" />{account}</a>
            <Link to="/register" className={buttonClass('primary', 'hidden !min-h-9 whitespace-nowrap sm:inline-flex')}>Register Wall</Link>
            <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)} className="flex size-10 items-center justify-center lg:hidden">{open ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
      </div>
      {open && (
        <nav id="site-menu" aria-label="Menu" className="absolute inset-x-0 top-full max-h-[80dvh] overflow-y-auto border-b border-cream-line bg-white p-3 shadow-lg lg:hidden">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `flex min-h-10 items-center rounded-lg px-3 text-[13px] font-medium ${isActive ? 'bg-brand-tint text-brand-dark' : ''}`}>{l.label}</NavLink>
          ))}
          <Link to="/register" className={buttonClass('primary', 'mt-2 w-full')}>Register Your Wall</Link>
        </nav>
      )}
    </header>
  );
}
