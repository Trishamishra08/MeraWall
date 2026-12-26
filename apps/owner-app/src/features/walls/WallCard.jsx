import { ChevronRight, MapPin, Maximize2, Signpost, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FACINGS, LEAD_STATUS_META, WALL_TYPES } from '@merawall/shared';
import { Card, StatusBadge } from '@merawall/ui';
import { formatPlace, formatSize, mediaUrl } from '@merawall/client';

export function Fact({ icon: Icon, children }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <Icon size={13} className="shrink-0 text-brand-deep" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  );
}

export function LeadBadge({ status }) {
  const { tone, label } = LEAD_STATUS_META[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

export function WallCard({ wall }) {
  return (
    <Card as={Link} to={`/walls/${wall.leadId}`} className="block p-3">
      <div className="relative">
        <img src={mediaUrl(wall.cover)} alt={`Front of wall ${wall.leadId}`} loading="lazy" className="h-24 w-full rounded-xl bg-cream-deep object-cover" />
        <span className="absolute right-2 top-2"><LeadBadge status={wall.status} /></span>
      </div>
      <div className="flex items-center gap-1 px-1 pt-2.5">
        <div className="min-w-0 flex-1">
          <h2 className="mb-1 text-[13px] font-bold">{wall.leadId}</h2>
          <div className="grid grid-cols-[1.25fr_1fr] gap-x-2 gap-y-1.5 text-[11px]">
            <Fact icon={MapPin}>{formatPlace(wall.address)}</Fact>
            <Fact icon={Store}>{WALL_TYPES[wall.wallType]}</Fact>
            <Fact icon={Maximize2}>{formatSize(wall.size)}</Fact>
            <Fact icon={Signpost}>{FACINGS[wall.facing]}</Fact>
          </div>
        </div>
        <ChevronRight size={20} className="shrink-0 text-brand" aria-hidden="true" />
      </div>
    </Card>
  );
}
