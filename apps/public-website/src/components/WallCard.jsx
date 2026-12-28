import { MapPin, Maximize2, Signpost } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, WALL_TYPES } from '@merawall/shared';
import { mediaUrl } from '@merawall/client';
import { StatusBadge } from '@merawall/ui';

export const WallBadge = ({ wall }) => <StatusBadge tone={wall.available ? 'success' : 'info'}>{wall.available ? 'Available' : 'Booked'}</StatusBadge>;

/** The photo of the wall, with its details below. */
export function WallCard({ wall }) {
  return (
    <Link to={`/walls/${wall.wallId}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition duration-300 hover:-translate-y-1.5 hover:shadow-lg">
      <span className="relative block aspect-[4/3] overflow-hidden">
        <img src={mediaUrl(wall.photos[0]?.url)} alt={`${WALL_TYPES[wall.wallType]} in ${wall.city}`} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <span className="absolute left-2 top-2"><WallBadge wall={wall} /></span>
      </span>
      <div className="p-2.5 md:p-4">
        <h3 className="font-heading text-[13px] font-semibold leading-snug md:text-base">{WALL_TYPES[wall.wallType]}</h3>
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-soft md:text-[13px]"><MapPin size={12} className="shrink-0 text-brand" aria-hidden="true" /><span className="truncate">{wall.city}, {wall.state}</span></p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] md:text-[13px]">
          <span className="flex items-center gap-1"><Maximize2 size={12} className="text-brand" aria-hidden="true" />{wall.size.lengthFt} × {wall.size.heightFt} ft</span>
          <span className="flex items-center gap-1"><Signpost size={12} className="text-brand" aria-hidden="true" />{FACINGS[wall.facing]}</span>
        </div>
        <p className="mt-0.5 text-[11px] text-ink-soft md:text-[13px]">{AD_MEDIUMS[wall.adMedium]}</p>
      </div>
    </Link>
  );
}

export const WallGrid = ({ walls }) => (
  <ul className="stagger grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4">{walls.map((w) => <li key={w.wallId}><WallCard wall={w} /></li>)}</ul>
);
