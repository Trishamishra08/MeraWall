import { Link } from 'react-router-dom';

const LABEL = 'text-[10px] leading-none tracking-tight';

function Item({ to, icon: Icon, label, active }) {
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} className={`flex min-w-0 flex-col items-center justify-center gap-0.5 ${LABEL} ${active ? 'font-semibold text-brand-dark' : 'font-medium text-[#94695F]'}`}>
      <span className={`flex size-8 items-center justify-center rounded-full ${active ? 'bg-[#F8D0C8]' : ''}`}><Icon size={19} strokeWidth={active ? 2.4 : 1.9} aria-hidden="true" /></span>
      {label}
    </Link>
  );
}

const Raised = ({ to, icon: Icon, label, active }) => (
  <Link to={to} aria-current={active ? 'page' : undefined} className={`relative flex flex-col items-center justify-end pb-[7px] ${active ? 'font-semibold text-brand-dark' : 'font-medium text-[#94695F]'} ${LABEL}`}>
    <span className="absolute -top-3.5 flex size-[46px] items-center justify-center rounded-full border-4 border-[#FFF8F5] bg-brand-dark text-white shadow-card"><Icon size={21} aria-hidden="true" /></span>
    {label}
  </Link>
);

/** Five items, the main action raised in the middle: [{ to, icon, label, active }]. */
export function BottomNav({ items }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[480px] border-t border-cream-line bg-[#FFF8F5] pb-safe shadow-bar print:hidden">
      <div className="grid h-[58px] grid-cols-5">{items.map((item, i) => (i === 2 ? <Raised key={item.to} {...item} /> : <Item key={item.to} {...item} />))}</div>
    </nav>
  );
}
