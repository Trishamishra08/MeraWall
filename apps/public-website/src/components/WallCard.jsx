import { MapPin, Maximize2, Signpost } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, WALL_TYPES } from '@merawall/shared';
import { mediaUrl } from '@merawall/client';
import { Card, StatusBadge } from '@merawall/ui';

export const WallBadge = ({ wall }) => <StatusBadge tone={wall.available ? 'success' : 'info'}>{wall.available ? 'Available' : 'Booked'}</StatusBadge>;

export function WallCard({ wall }) {
  return (
    <Card as={Link} to={`/walls/${wall.wallId}`} className="group flex h-full flex-col overflow-hidden">
      <div className="relative overflow-hidden">
        <img src={mediaUrl(wall.photos[0]?.url)} alt={`${WALL_TYPES[wall.wallType]} in ${wall.city}`} loading="lazy" className="aspect-[3/2] w-full bg-cream-deep object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute left-1.5 top-1.5"><WallBadge wall={wall} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5 md:p-3">
        <h3 className="text-[13px] font-semibold md:text-sm">{WALL_TYPES[wall.wallType]}</h3>
        <p className="flex items-center gap-1 text-[10px] text-brand md:text-xs"><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{wall.city}, {wall.state}</span></p>
        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 border-t border-cream-line pt-1.5 text-[10px] text-ink-soft md:text-xs">
          <span className="flex items-center gap-1"><Maximize2 size={11} aria-hidden="true" />{wall.size.lengthFt} × {wall.size.heightFt} ft</span>
          <span className="flex items-center gap-1"><Signpost size={11} aria-hidden="true" />{FACINGS[wall.facing]}</span>
        </div>
        <p className="text-[10px] text-ink-soft md:text-xs">{AD_MEDIUMS[wall.adMedium]}</p>
      </div>
    </Card>
  );
}

export const WallGrid = ({ walls }) => (
  <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{walls.map((w) => <li key={w.wallId}><WallCard wall={w} /></li>)}</ul>
);
