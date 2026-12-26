import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WALL_TYPE_OPTIONS } from '@merawall/shared';
import { useApi } from '@merawall/client';
import { EmptyState, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { WallGrid } from '../components/WallCard.jsx';
import { Page } from '../layout/Page.jsx';

const selectClass = 'min-h-10 min-w-0 flex-1 rounded-xl border border-cream-line bg-white px-3 text-[16px] md:max-w-56 md:text-sm';

/** A wall suited to both counts for either kind of advertisement. */
const matches = (w, { city, wallType, adMedium }) =>
  (!city || w.city === city) && (!wallType || w.wallType === wallType) && (!adMedium || w.adMedium === adMedium || w.adMedium === 'BOTH');

function Select({ label, value, onChange, options }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function WallList({ list, empty }) {
  const { data, error, loading, reload } = useApi(`/public/walls?list=${list}`);
  const [filters, setFilters] = useState({ city: '', wallType: '', adMedium: '' });
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data.length) return <EmptyState icon={MapPin} title={empty} text="Please check again soon." />;
  const set = (key) => (value) => setFilters({ ...filters, [key]: value });
  const cities = [...new Set(data.map((w) => w.city))].sort().map((c) => ({ value: c, label: c }));
  const visible = data.filter((w) => matches(w, filters));
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Filter walls" className="flex flex-wrap gap-2">
        <Select label="All cities" value={filters.city} onChange={set('city')} options={cities} />
        <Select label="All types" value={filters.wallType} onChange={set('wallType')} options={WALL_TYPE_OPTIONS} />
        <Select label="All ads" value={filters.adMedium} onChange={set('adMedium')} options={[{ value: 'BANNER', label: 'Banner' }, { value: 'PAINTING', label: 'Painting' }]} />
      </div>
      <p role="status" className="text-[11px] text-ink-soft md:text-sm">{visible.length} {visible.length === 1 ? 'wall' : 'walls'}</p>
      {visible.length ? <WallGrid walls={visible} /> : <p className="py-10 text-center text-sm text-ink-soft">No walls match these filters.</p>}
    </div>
  );
}

export const AvailableWallsPage = () => (
  <Page title="Available Walls" text="Verified walls that are ready for your advertisement. Choose one and send an enquiry.">
    <WallList list="available" empty="No walls available right now" />
    <div className="text-center"><p className="mb-3 text-xs text-ink-soft md:text-sm">Cannot find the right wall?</p><Link to="/advertisers#enquiry" className={buttonClass('outline')}>Tell us what you need</Link></div>
  </Page>
);

export const BookedWallsPage = () => (
  <Page title="Booked Walls" text="Walls that already carry, or will soon carry, an advertisement.">
    <WallList list="booked" empty="No booked walls yet" />
  </Page>
);
