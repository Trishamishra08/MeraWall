import { useEffect, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo, links, useContent, useSession, useText } from '@merawall/client';
import { buttonClass } from '@merawall/ui';
import { LINKS, startsWithPhoto } from './links.js';

export function Header() {
  const { ticker } = useContent();
  const t = useText();
  const { status } = useSession();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  const clear = startsWithPhoto(pathname) && !scrolled && !open;
  const account = status === 'signedIn' ? 'My Walls' : t('w.menu.login');

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-300 ${clear ? 'text-white' : 'bg-white shadow-card'}`}>
      <p className={`overflow-hidden whitespace-nowrap px-2 text-center text-[clamp(8.5px,2.6vw,12px)] font-medium leading-7 text-white transition-colors duration-300 ${clear ? 'bg-black/35' : 'bg-brand-ticker'}`}>{ticker.join('  |  ')}</p>
      <div className={`border-b transition-colors ${clear ? 'border-white/15' : 'border-cream-line'}`}>
        <div className="flex h-[59px] items-center gap-3 px-3 md:px-6">
          <Link to="/" aria-label="Mera Wall home" className="shrink-0"><Logo onDark={clear} width="100" height="50" className="w-[100px]" /></Link>
          <nav aria-label="Main" className="hidden flex-1 justify-center gap-2.5 lg:flex xl:gap-6">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `relative whitespace-nowrap py-2 text-[11.5px] font-medium after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-[#F2B04A] after:transition-transform after:duration-300 hover:after:scale-x-100 xl:text-[13px] ${isActive ? '' : 'after:scale-x-0'}`}>{t(l.label)}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <a href={links.ownerApp()} className={`inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-xl px-2 text-xs font-semibold ${clear ? 'hover:bg-white/15' : 'text-brand-dark hover:bg-brand-tint'}`}><User size={15} aria-hidden="true" />{account}</a>
            <Link to="/register" className={buttonClass('primary', 'hidden !min-h-9 whitespace-nowrap sm:inline-flex')}>{t('w.menu.register')}</Link>
            <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)} className="flex size-10 items-center justify-center lg:hidden">{open ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
      </div>
      {open && (
        <nav id="site-menu" aria-label="Menu" className="absolute inset-x-0 top-full max-h-[80dvh] overflow-y-auto border-b border-cream-line bg-white p-3 shadow-lg lg:hidden">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `flex min-h-10 items-center rounded-lg px-3 text-[13px] font-medium ${isActive ? 'bg-brand-tint text-brand-dark' : ''}`}>{t(l.label)}</NavLink>
          ))}
          <Link to="/register" className={buttonClass('primary', 'mt-2 w-full')}>{t('w.register.title')}</Link>
        </nav>
      )}
    </header>
  );
}
