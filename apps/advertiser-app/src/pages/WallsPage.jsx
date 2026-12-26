import { useState } from 'react';
import { Heart, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { FACINGS, FACING_OPTIONS, WALL_TYPES, WALL_TYPE_OPTIONS } from '@merawall/shared';
import { PageHeader, useApi } from '@merawall/client';
import { EmptyState, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { WallGrid } from '../WallCard.jsx';

const SIZES = [{ value: 'S', label: 'Up to 200 sq ft', fits: (a) => a <= 200 }, { value: 'M', label: '200 to 500 sq ft', fits: (a) => a > 200 && a <= 500 }, { value: 'L', label: 'Above 500 sq ft', fits: (a) => a > 500 }];
const FILTERS = [
  { key: 'wallType', all: 'All types', options: WALL_TYPE_OPTIONS, fits: (w, v) => w.wallType === v },
  { key: 'adMedium', all: 'All ads', options: [{ value: 'BANNER', label: 'Banner' }, { value: 'PAINTING', label: 'Painting' }], fits: (w, v) => w.adMedium === v || w.adMedium === 'BOTH' },
  { key: 'facing', all: 'All facings', options: FACING_OPTIONS, fits: (w, v) => w.facing === v },
  { key: 'size', all: 'All sizes', options: SIZES, fits: (w, v) => SIZES.find((s) => s.value === v)?.fits(w.size.areaSqFt) },
];
const inWords = (w) => `${w.wallId} ${w.city} ${w.district} ${w.state} ${WALL_TYPES[w.wallType]} ${FACINGS[w.facing]}`.toLowerCase();

/** The filters live in the address, so going back from a wall keeps them. */
export function WallsPage() {
  const walls = useApi('~/walls');
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState('');
  const set = (key, value) => setParams((p) => { if (value) p.set(key, value); else p.delete(key); return p; }, { replace: true });
  const cities = [...new Set((walls.data ?? []).map((w) => w.city))].sort().map((c) => ({ value: c, label: c }));
  const filters = [{ key: 'city', all: 'All cities', options: cities, fits: (w, v) => w.city === v }, ...FILTERS];
  const visible = (walls.data ?? []).filter((w) => inWords(w).includes(text.trim().toLowerCase()) && filters.every((f) => !params.get(f.key) || f.fits(w, params.get(f.key))));
  return (
    <>
      <PageHeader title="Find Walls" />
      <div className="space-y-3 px-3 pt-3">
        <label className="flex items-center gap-2 rounded-xl border border-cream-line bg-white px-3 focus-within:border-brand"><Search size={16} className="text-brand" aria-hidden="true" /><input type="search" aria-label="Search walls" placeholder="City, wall ID or type" value={text} onChange={(e) => setText(e.target.value)} className="min-h-10 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[13px]" /></label>
        <div role="group" aria-label="Filter walls" className="grid grid-cols-6 gap-2">
          {filters.map((f, i) => (
            <select key={f.key} aria-label={f.all} value={params.get(f.key) ?? ''} onChange={(e) => set(f.key, e.target.value)} className={`min-h-9 min-w-0 rounded-xl border px-2 text-xs ${i < 2 ? 'col-span-3' : 'col-span-2'} ${params.get(f.key) ? 'border-brand bg-brand-tint font-semibold text-brand-dark' : 'border-cream-line bg-white'}`}>
              <option value="">{f.all}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))}
        </div>
        {walls.loading && <Spinner />}
        {walls.error && <ErrorState message={walls.error.message} onRetry={walls.reload} />}
        {walls.data && (
          <>
            <div className="flex min-h-6 items-center justify-between text-[11px] text-ink-soft"><p role="status">{visible.length} {visible.length === 1 ? 'wall' : 'walls'} available</p>{(params.size > 0 || text) && <button type="button" onClick={() => { setParams({}, { replace: true }); setText(''); }} className="font-semibold text-brand">Clear filters</button>}</div>
            {visible.length ? <WallGrid walls={visible} from={walls} /> : <p className="py-10 text-center text-xs text-ink-soft">No walls match. Try fewer filters.</p>}
          </>
        )}
      </div>
    </>
  );
}

export function SavedPage() {
  const walls = useApi('~/walls');
  const saved = walls.data?.filter((w) => w.saved);
  return (
    <>
      <PageHeader title="Saved Walls" />
      {walls.loading && <Spinner />}
      {walls.error && <ErrorState message={walls.error.message} onRetry={walls.reload} />}
      {saved?.length === 0 && <EmptyState icon={Heart} title="No saved walls" text="Tap the heart on a wall to keep it here. Walls that get booked leave this list." action={<Link to="/walls" className={buttonClass()}>Find Walls</Link>} />}
      {saved?.length > 0 && <div className="px-3 pt-3"><WallGrid walls={saved} from={walls} /></div>}
    </>
  );
}
