import { Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { links, useContent, useText, whatsappLink } from '@merawall/client';
import { WhatsAppIcon } from '@merawall/ui';
import { LINKS } from './links.js';

const BAND = { background: 'repeating-linear-gradient(90deg,#B84E5D 0 10px,#E8B86D 10px 20px,#4A1712 20px 28px,#D4A574 28px 38px,#8B2E3A 38px 46px)' };
const title = 'mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#F3C9A0]';
const link = 'inline-flex min-h-8 items-center text-xs text-white/85 hover:text-white';

export function Footer() {
  const { support, posts, policies = [] } = useContent();
  const t = useText();
  return (
    <footer className="bg-[#4A1712] text-white">
      <div className="h-2.5" style={BAND} />
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 px-3 py-7 md:grid-cols-5 md:px-6">
        <div className="col-span-2 md:col-span-1">
          <p className="mb-2 font-heading text-xl font-semibold">{t('w.footer.name')}</p>
          <p className="max-w-64 text-xs text-white/85">{t('w.footer.text')}</p>
        </div>
        <nav aria-label="Pages"><h2 className={title}>Pages</h2>{[...LINKS.slice(1), ...(posts.length ? [{ to: '/news', label: 'w.news.title' }] : [])].map((l) => <div key={l.to}><Link to={l.to} className={link}>{t(l.label)}</Link></div>)}</nav>
        <div>
          <h2 className={title}>Wall owners</h2>
          <div><Link to="/register" className={link}>{t('w.register.title')}</Link></div>
          <div><a href={links.ownerApp()} className={link}>Owner App</a></div>
          <div><a href={links.ownerApp('requests')} className={link}>Track a request</a></div>
        </div>
        <div>
          <h2 className={title}>Advertisers</h2>
          <div><Link to="/available-walls" className={link}>{t('w.available.title')}</Link></div>
          <div><a href={links.advertiserApp()} className={link}>Advertiser App</a></div>
          <div><a href={links.advertiserApp('bookings')} className={link}>My bookings</a></div>
        </div>
        <div>
          <h2 className={title}>Contact</h2>
          <div><a href={`tel:+91${support.phone}`} className={`${link} gap-2`}><Phone size={14} aria-hidden="true" />{support.phone}</a></div>
          <div><a href={whatsappLink(support.whatsapp, 'Hello Mera Wall')} target="_blank" rel="noreferrer" className={`${link} gap-2`}><WhatsAppIcon size={15} />WhatsApp</a></div>
        </div>
      </div>
      {policies.length > 0 && <nav aria-label="Policies" className="flex flex-wrap justify-center gap-x-5 border-t border-white/15 px-4 py-1.5">{policies.map((p) => <Link key={p.id} to={`/policies/${p.id}`} className={link}>{p.title}</Link>)}</nav>}
      <p className="border-t border-white/15 px-4 py-3 text-center text-[11px] text-white/75">© {new Date().getFullYear()} {t('w.footer.rights')}</p>
    </footer>
  );
}
