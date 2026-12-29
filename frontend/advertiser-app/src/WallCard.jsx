import { Heart, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, WALL_TYPES } from '@merawall/shared';
import { mediaUrl, send, useAction } from '@merawall/client';
import { Card } from '@merawall/ui';

/** `onSaved(saved)` runs after the server has stored the change. */
export function SaveButton({ wall, onSaved, className = '' }) {
  const { busy, run } = useAction();
  const toggle = async () => { const r = await run(() => send(`/walls/${wall.wallId}/save`, { saved: !wall.saved })); if (r) onSaved(r.saved); };
  return (
    <button type="button" disabled={busy} onClick={toggle} aria-pressed={wall.saved} aria-label={`Save wall ${wall.wallId}`} className={`flex size-8 items-center justify-center rounded-full bg-white shadow disabled:opacity-60 ${wall.saved ? 'text-[#D81B60]' : 'text-ink'} ${className}`}>
      <Heart size={16} fill={wall.saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

function WallCard({ wall, onSaved, className = '' }) {
  return (
    <Card as="li" className={`relative overflow-hidden !rounded-2xl ${className}`}>
      <Link to={`/walls/${wall.wallId}`} className="block">
        <img src={mediaUrl(wall.photos[0]?.url)} alt={`${WALL_TYPES[wall.wallType]} in ${wall.city}`} loading="lazy" className="aspect-[4/3] w-full bg-cream-deep object-cover" />
        <div className="space-y-1.5 p-3">
          <h3 className="truncate text-[13px] font-medium">{WALL_TYPES[wall.wallType]}</h3>
          <p className="flex items-center gap-1 text-[11px] text-ink-soft"><MapPin size={12} className="shrink-0" aria-hidden="true" /><span className="truncate">{wall.city}, {FACINGS[wall.facing]}</span></p>
          <p className="flex flex-wrap items-baseline gap-x-1.5"><span className="whitespace-nowrap text-sm font-semibold text-brand">{wall.size.lengthFt} × {wall.size.heightFt} ft</span><span className="whitespace-nowrap text-[10px] text-ink-soft">{wall.size.areaSqFt} sq ft</span></p>
          <p className="inline-block whitespace-nowrap rounded-md bg-[#FDE7EF] px-2 py-1 text-[10px] font-semibold leading-none text-[#B0124F]">{AD_MEDIUMS[wall.adMedium]}</p>
        </div>
      </Link>
      <SaveButton wall={wall} onSaved={onSaved} className="absolute right-2 top-2" />
    </Card>
  );
}

/** A saved heart shows at once in `from`, the useApi result the walls came from. */
const cards = (walls, from, className) => walls.map((w) => <WallCard key={w.wallId} wall={w} className={className} onSaved={(saved) => from.setData(from.data.map((x) => (x.wallId === w.wallId ? { ...x, saved } : x)))} />);

export const WallGrid = ({ walls, from }) => <ul className="grid grid-cols-2 gap-3">{cards(walls, from)}</ul>;

/** One row that scrolls sideways to the edges of the screen. */
export const WallRow = ({ walls, from }) => <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1">{cards(walls, from, 'w-[156px] shrink-0 snap-start')}</ul>;
