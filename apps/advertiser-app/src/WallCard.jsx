import { Heart, MapPin, Maximize2, Signpost } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, WALL_TYPES } from '@merawall/shared';
import { mediaUrl, send, useAction } from '@merawall/client';
import { Card } from '@merawall/ui';

/** `onSaved(saved)` runs after the server has stored the change. */
export function SaveButton({ wall, onSaved, className = '' }) {
  const { busy, run } = useAction();
  const toggle = async () => { const r = await run(() => send(`/walls/${wall.wallId}/save`, { saved: !wall.saved })); if (r) onSaved(r.saved); };
  return (
    <button type="button" disabled={busy} onClick={toggle} aria-pressed={wall.saved} aria-label={`Save wall ${wall.wallId}`} className={`flex size-8 items-center justify-center rounded-full bg-white text-brand shadow disabled:opacity-60 ${className}`}>
      <Heart size={16} fill={wall.saved ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

function WallCard({ wall, onSaved }) {
  return (
    <Card as="li" className="relative overflow-hidden">
      <Link to={`/walls/${wall.wallId}`} className="block">
        <img src={mediaUrl(wall.photos[0]?.url)} alt={`${WALL_TYPES[wall.wallType]} in ${wall.city}`} loading="lazy" className="aspect-[3/2] w-full bg-cream-deep object-cover" />
        <div className="space-y-1 px-2.5 py-2">
          <h3 className="truncate text-[13px] font-semibold">{WALL_TYPES[wall.wallType]}</h3>
          <p className="flex items-center gap-1 text-[10px] font-medium text-brand"><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{wall.city}, {wall.state}</span></p>
          <div className="flex items-center justify-between gap-1 border-t border-cream-line pt-1.5 text-[10px] text-ink-soft">
            <span className="flex items-center gap-1"><Maximize2 size={10} aria-hidden="true" />{wall.size.lengthFt} × {wall.size.heightFt} ft</span>
            <span className="flex items-center gap-1"><Signpost size={10} aria-hidden="true" />{FACINGS[wall.facing]}</span>
          </div>
          <p className="text-[10px] text-ink-soft">{AD_MEDIUMS[wall.adMedium]}</p>
        </div>
      </Link>
      <SaveButton wall={wall} onSaved={onSaved} className="absolute right-1.5 top-1.5" />
    </Card>
  );
}

/** `from`: the useApi result the walls came from, so a saved heart shows at once. */
export const WallGrid = ({ walls, from }) => (
  <ul className="grid grid-cols-2 gap-2.5">
    {walls.map((w) => <WallCard key={w.wallId} wall={w} onSaved={(saved) => from.setData(from.data.map((x) => (x.wallId === w.wallId ? { ...x, saved } : x)))} />)}
  </ul>
);
