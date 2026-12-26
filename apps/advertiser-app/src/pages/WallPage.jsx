import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, PHOTO_SLOTS, WALL_TYPES } from '@merawall/shared';
import { PageHeader, formatSize, mediaUrl, useApi } from '@merawall/client';
import { Card, ErrorState, Spinner, StatusBadge, buttonClass } from '@merawall/ui';
import { SaveButton } from '../WallCard.jsx';

const labelOf = (slot) => PHOTO_SLOTS.find((s) => s.key === slot)?.label;

function Wall({ wall }) {
  const [active, setActive] = useState(0);
  const name = `${WALL_TYPES[wall.wallType]} in ${wall.city}`;
  const rows = [
    ['Wall ID', wall.wallId], ['Size', formatSize(wall.size)], ['Advertising area', `${wall.size.areaSqFt} sq ft`], ['Facing', FACINGS[wall.facing]], ['Suitable for', AD_MEDIUMS[wall.adMedium]],
  ];
  return (
    <div className="space-y-3 px-3 pt-3">
      <img src={mediaUrl(wall.photos[active]?.url)} alt={`${name}: ${labelOf(wall.photos[active]?.slot)}`} className="aspect-[3/2] w-full rounded-xl bg-cream-deep object-cover" />
      <div className="grid grid-cols-3 gap-2">
        {wall.photos.map((p, i) => <button key={p.slot} type="button" aria-label={`Show ${labelOf(p.slot)}`} aria-pressed={i === active} onClick={() => setActive(i)} className={`overflow-hidden rounded-lg border-2 ${i === active ? 'border-brand' : 'border-transparent'}`}><img src={mediaUrl(p.url)} alt="" className="aspect-[3/2] w-full object-cover" /></button>)}
      </div>
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="font-heading text-lg font-semibold text-brand-dark">{name}</h2><p className="flex items-center gap-1 text-[11px] text-ink-soft"><MapPin size={12} aria-hidden="true" />{wall.district === wall.city ? '' : `${wall.district}, `}{wall.state}</p></div>
        <StatusBadge tone={wall.available ? 'success' : 'info'}>{wall.available ? 'Available' : 'Booked'}</StatusBadge>
      </div>
      <Card as="dl" className="divide-y divide-cream-line px-3">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}</Card>
      {wall.available
        ? <><p className="text-center text-[11px] text-ink-soft">Tell us your dates and we send you the price. You pay only after you accept it.</p><Link to={`/walls/${wall.wallId}/book`} className={buttonClass('primary', 'w-full')}>Request Price</Link></>
        : <Link to="/walls" className={buttonClass('outline', 'w-full')}>See other walls</Link>}
    </div>
  );
}

export function WallPage() {
  const { wallId } = useParams();
  const wall = useApi(`~/walls/${encodeURIComponent(wallId)}`);
  return (
    <>
      <PageHeader title={wallId} back="/walls" action={wall.data && <SaveButton wall={wall.data} onSaved={(saved) => wall.setData({ ...wall.data, saved })} className="mr-1" />} />
      {wall.loading && <Spinner />}
      {wall.error && <ErrorState message={wall.error.message} onRetry={wall.error.status === 404 ? undefined : wall.reload} />}
      {wall.data && <Wall wall={wall.data} />}
    </>
  );
}
