import { useEffect, useRef } from 'react';
import { LogOut, Menu, X } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { PERMISSION as P, ROLE_POLICY, STAFF_ROLE_LABEL, can } from '@merawall/shared';
import { BellLink, Logo, NotificationPopup, PushPrompt, useSession } from '@merawall/client';
import { LeadRing } from './LeadRing.jsx';
import { navFor } from './nav.js';

/** The longest matching address is the current page: /leads/new is not also /leads. */
function currentLink(groups, pathname) {
  return groups.flatMap((g) => g.items).filter((i) => (i.to === '/' ? pathname === '/' : pathname === i.to || pathname.startsWith(`${i.to}/`))).sort((a, b) => b.to.length - a.to.length)[0]?.to;
}

function Nav({ groups }) {
  const current = currentLink(groups, useLocation().pathname);
  const nav = useRef(null);
  // Keep the current page in view when the list is longer than the screen.
  useEffect(() => { nav.current.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }); }, [current]);
  return (
    <nav ref={nav} aria-label="Main" className="flex-1 overflow-y-auto px-2.5 py-2 [scrollbar-width:thin]">
      {groups.map((g) => (
        <div key={g.group} className="mb-2">
          {g.group && <p className="px-2.5 pb-1 pt-2 text-[10px] font-medium text-side-label">{g.group}</p>}
          {g.items.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} aria-current={to === current ? 'page' : undefined} className={`flex min-h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] ${to === current ? 'bg-white font-semibold text-brand-dark' : 'text-white/90 hover:bg-white/10'}`}><Icon size={16} aria-hidden="true" />{label}</Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Person() {
  const { user, signOut } = useSession();
  return (
    <div className="flex items-center gap-2 border-t border-white/15 p-3 text-white">
      <Link to="/account" className="min-w-0 flex-1 rounded-lg p-1 hover:bg-white/10"><span className="block truncate text-[13px] font-semibold">{user.name}</span><span className="block text-[11px] leading-tight text-white/75">{STAFF_ROLE_LABEL[user.role]}{user.branch && <span className="block">{user.branch}</span>}</span><span className="block text-[11px] font-medium text-side-label">My Account</span></Link>
      <button type="button" onClick={signOut} aria-label="Sign out" className="flex size-9 items-center justify-center rounded-lg hover:bg-white/10"><LogOut size={17} /></button>
    </div>
  );
}

export function Shell({ title }) {
  const { user } = useSession();
  const { pathname } = useLocation();
  const menu = useRef(null);
  const groups = navFor(user.role);
  useEffect(() => { menu.current?.close(); window.scrollTo(0, 0); }, [pathname]);
  const brand = <div className="m-3 flex items-center gap-2 rounded-xl bg-white p-2"><Logo width="84" height="42" /><span className="text-[11px] font-semibold leading-tight text-brand-dark">{title}</span></div>;
  return (
    <div className="min-h-dvh bg-cream lg:pl-[232px]">
      <aside className="fixed inset-y-0 left-0 hidden w-[232px] flex-col bg-side lg:flex">{brand}<Nav groups={groups} /><Person /></aside>
      <header className="sticky top-0 z-30 flex h-12 items-center gap-2 border-b border-cream-line bg-white px-3 md:px-6">
        <button type="button" aria-label="Open menu" onClick={() => menu.current.showModal()} className="-ml-1 flex size-9 items-center justify-center lg:hidden"><Menu size={20} /></button>
        <p className="flex-1 text-[13px] font-semibold text-brand-dark">{title}</p>
        <span className="hidden text-xs text-ink-soft sm:block">{user.name}, {STAFF_ROLE_LABEL[user.role]}</span>
        <BellLink />
      </header>
      <dialog ref={menu} aria-label="Menu" onClick={(e) => e.target === menu.current && menu.current.close()} className="m-0 h-dvh max-h-none w-[264px] bg-side p-0 backdrop:bg-black/50">
        <div className="flex h-full flex-col"><div className="flex items-center justify-between">{brand}<button type="button" aria-label="Close menu" onClick={() => menu.current.close()} className="mr-2 flex size-9 items-center justify-center text-white"><X size={20} /></button></div><Nav groups={groups} /><Person /></div>
      </dialog>
      <PushPrompt className="mx-auto max-w-[1280px] px-3 pt-3 md:px-6" />
      <main><Outlet /></main>
      <NotificationPopup className="ml-auto max-w-[420px]" />
      {/* The same people who get the "New wall lead" alert. */}
      {ROLE_POLICY[user.role].panel !== 'super-admin' && can(user.role, P.LEAD_ASSIGN) && <LeadRing />}
    </div>
  );
}
