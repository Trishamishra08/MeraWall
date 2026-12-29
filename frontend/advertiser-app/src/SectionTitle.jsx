import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

/** Section title on the left, "View All" on the right when `to` is given. */
export const SectionTitle = ({ children, to }) => (
  <div className="flex items-center justify-between gap-3">
    <h2 className="text-base font-semibold tracking-tight">{children}</h2>
    {to && <Link to={to} aria-label={`View all: ${children}`} className="flex min-h-8 shrink-0 items-center gap-1 text-xs font-medium text-brand">View All <ArrowRight size={14} aria-hidden="true" /></Link>}
  </div>
);
