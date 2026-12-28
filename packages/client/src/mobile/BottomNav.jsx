import { Link } from 'react-router-dom';

const LABEL = 'text-[10px] leading-none tracking-tight';

function Item({ to, icon: Icon, label, active }) {
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-0.5 ${LABEL} ${active ? 'font-semibold text-brand-dark' : 'font-medium text-nav-off'}`}>
      <span className={`flex size-8 items-center justify-center rounded-full ${active ? 'bg-nav-on' : ''}`}><Icon size={19} strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" /></span>
      {label}
    </Link>
  );
}

const Raised = ({ to, icon: Icon, label, active }) => (
  <Link to={to} aria-current={active ? 'page' : undefined} className={`relative flex flex-col items-center justify-end pb-[7px] ${active ? 'font-semibold text-brand-dark' : 'font-medium text-nav-off'} ${LABEL}`}>
    <span className="absolute -top-3.5 flex size-[46px] items-center justify-center rounded-full border-4 border-nav bg-brand-dark text-white shadow-card"><Icon size={21} aria-hidden="true" /></span>
    {label}
  </Link>
);

/** Five items, the main action raised in the middle unless `flat`: [{ to, icon, label, active }]. */
export function BottomNav({ items, flat }) {
  return (
    <nav aria-label="Main" className={`fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-cream-line bg-nav pb-safe ${flat ? 'rounded-t-2xl' : ''} shadow-bar print:hidden`}>
      <div className="grid h-[58px] grid-cols-5">{items.map((item, i) => (i === 2 && !flat ? <Raised key={item.to} {...item} /> : <Item key={item.to} {...item} />))}</div>
    </nav>
  );
}
