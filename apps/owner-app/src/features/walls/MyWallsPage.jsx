import { Layers } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { useApi, PageHeader } from '@merawall/client';
import { WallCard } from './WallCard.jsx';
import { WallSearch } from './WallSearch.jsx';
import { STATUS_FILTERS, hasStatus, matches, readFilter, toQuery } from './wallFilter.js';

export function MyWallsPage() {
  const { data: walls, error, loading, reload } = useApi('/owner/walls');
  const [params, setParams] = useSearchParams();
  const filter = readFilter(params);
  const { show } = filter;
  const setFilter = (next) => setParams(toQuery(next), { replace: true });

  // The counts follow the search, so each button says how many walls it will show.
  const found = walls?.filter((w) => matches(w, filter)) ?? [];
  const count = (value) => found.filter((w) => hasStatus(w, value)).length;
  const visible = found.filter((w) => hasStatus(w, show));

  return (
    <>
      <PageHeader title={show === 'APPROVED' ? 'Approved Walls' : 'My Walls'} />
      {walls?.length > 0 && <div className="px-4 pt-3"><WallSearch live filter={filter} walls={walls} onChange={setFilter} /></div>}
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {walls?.length === 0 && (
        <EmptyState icon={Layers} title="No walls yet" text="Register your first wall and start earning from it." action={<Link to="/walls/new" className={buttonClass()}>Register Your Wall</Link>} />
      )}
      {walls?.length > 0 && (
        <>
          <div role="group" aria-label="Filter walls" className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
            {STATUS_FILTERS.filter((f) => !['BOOKED', 'REJECTED'].includes(f.value) || count(f.value) || show === f.value).map((f) => (
              <button key={f.label} type="button" aria-pressed={show === f.value} onClick={() => setFilter({ ...filter, show: f.value })} className={`min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-medium ${show === f.value ? 'border-brand-dark bg-brand-dark text-white' : 'border-cream-line bg-cream-card'}`}>
                {f.label} ({count(f.value)})
              </button>
            ))}
          </div>
          <ul className="space-y-3 px-4">
            {visible.map((w) => <li key={w.leadId}><WallCard wall={w} /></li>)}
          </ul>
          {visible.length === 0 && <p className="px-6 py-12 text-center text-ink-soft">No walls match.</p>}
        </>
      )}
    </>
  );
}
