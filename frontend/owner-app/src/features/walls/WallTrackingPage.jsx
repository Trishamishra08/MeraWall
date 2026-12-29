import { ChevronRight, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { WALL_TYPES } from '@merawall/shared';
import { Card, ErrorState, Spinner, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { PageHeader, Tracking, formatPlace, mediaUrl, useApi, useContent, whatsappLink } from '@merawall/client';
import { Fact, LeadBadge } from './WallCard.jsx';
import { StepsDone } from './StepsDone.jsx';

function Progress({ wall }) {
  const { support } = useContent();
  return (
    <div className="space-y-4 px-4 pt-3">
      <Card as={Link} to={`/walls/${wall.leadId}`} className="flex items-center gap-3 p-2.5">
        <img src={mediaUrl(wall.cover)} alt={`Front of wall ${wall.leadId}`} className="size-16 shrink-0 rounded-lg bg-cream-deep object-cover" />
        <div className="min-w-0 flex-1 text-[11px]">
          <h2 className="truncate text-[13px] font-semibold">{WALL_TYPES[wall.wallType]}</h2>
          <div className="mb-1 flex items-center justify-between gap-2"><span className="font-medium text-brand">{wall.leadId}</span><LeadBadge status={wall.status} /></div>
          <Fact icon={MapPin}>{formatPlace(wall.address)}</Fact>
        </div>
        <ChevronRight size={18} className="shrink-0 text-brand" aria-hidden="true" />
      </Card>
      {wall.rejectionReason
        ? <p className="rounded-xl bg-[#FBDCD8] p-3 text-xs text-[#8A1C16]"><strong>Reason:</strong> {wall.rejectionReason}</p>
        : <StepsDone wall={wall} />}
      <Card className="px-1 py-2"><Tracking steps={wall.timeline} /></Card>
      <a href={whatsappLink(support.whatsapp, `Hello Mera Wall, I need help with ${wall.leadId}.`)} target="_blank" rel="noreferrer" className={buttonClass('outline', 'w-full')}><WhatsAppIcon size={18} /> Contact Support</a>
    </div>
  );
}

export function WallTrackingPage() {
  const { leadId } = useParams();
  const { data, error, loading, reload } = useApi(`/owner/walls/${encodeURIComponent(leadId)}`);
  return (
    <>
      <PageHeader title="Request Tracking" back={`/walls/${leadId}`} />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : reload} />}
      {data && <Progress wall={data} />}
    </>
  );
}
