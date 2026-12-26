import { ArrowLeft, CalendarDays, ChevronRight, ExternalLink, KeyRound, LandPlot, MapPin, Maximize2, Megaphone, Phone, Route, Share2, Signpost, User } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, LEAD_STATUS as S, RENT_PERIODS, WALL_TYPES, formatRupees } from '@merawall/shared';
import { Card, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { BellLink, PageHeader, formatDate, formatPlace, links, mapsLink, useApi, useBack, useContent } from '@merawall/client';
import { LeadBadge } from './WallCard.jsx';
import { WallGallery } from './WallGallery.jsx';

/** Only these walls have a page on the public website that can be shared. */
const LISTED = [S.AVAILABLE, S.BOOKED, S.ACTIVE];
const SUITS = { BANNER: 'a banner', PAINTING: 'a wall painting', BOTH: 'a banner or a wall painting' };
const FACES = { MAIN_ROAD: 'a main road', HIGHWAY: 'a highway', MARKET: 'a market' };

const round = 'flex size-9 items-center justify-center rounded-full bg-white/95 text-ink shadow-md';
const heading = 'mb-1.5 text-[14px] font-semibold';

function TopButtons({ wall }) {
  const goBack = useBack('/walls');
  const share = () => {
    const url = new URL(links.website(`walls/${wall.leadId}`), window.location.href).href;
    const text = `${WALL_TYPES[wall.wallType]} in ${wall.address.city} for advertising`;
    // Closing the share menu is not an error.
    if (navigator.share) navigator.share({ title: 'Mera Wall', text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`, '_blank', 'noopener');
  };
  return (
    <div className="absolute inset-x-3 top-[max(12px,env(safe-area-inset-top))] z-10 flex justify-between">
      <button type="button" onClick={goBack} aria-label="Go back" className={round}><ArrowLeft size={19} /></button>
      <div className="flex gap-2">
        {LISTED.includes(wall.status) && <button type="button" onClick={share} aria-label="Share this wall" className={round}><Share2 size={17} /></button>}
        <span className={round}><BellLink /></span>
      </div>
    </div>
  );
}

function Details({ wall }) {
  const { support } = useContent();
  const { address: a, size } = wall;
  const facts = [
    { icon: Maximize2, value: `${size.lengthFt} × ${size.heightFt} ft`, label: 'Length × Height' },
    { icon: LandPlot, value: `${size.areaSqFt} sq ft`, label: 'Ad area' },
    { icon: Signpost, value: FACINGS[wall.facing], label: 'Facing' },
  ];
  const features = [
    { icon: Megaphone, text: AD_MEDIUMS[wall.adMedium] },
    { icon: KeyRound, text: wall.ownership === 'OWN' ? 'Own property' : 'Rented property' },
    { icon: User, text: wall.contact.name },
    { icon: CalendarDays, text: `Added ${formatDate(wall.createdAt)}` },
  ];
  return (
    <article>
      <div className="relative"><TopButtons wall={wall} /><WallGallery media={wall.media} /></div>

      <div className="relative -mt-5 space-y-4 rounded-t-3xl bg-cream px-4 pb-5 pt-4">
        <div>
          <div className="flex items-center justify-between gap-2"><LeadBadge status={wall.status} /><span className="text-xs font-medium text-ink-soft">{wall.leadId}</span></div>
          <h1 className="mt-2 text-[20px] font-semibold leading-tight">{WALL_TYPES[wall.wallType]}</h1>
          <p className="mt-1 flex items-center gap-1 text-xs text-ink-soft"><MapPin size={14} className="shrink-0 text-brand" aria-hidden="true" /><span className="first-letter:uppercase">{formatPlace(a)}</span></p>
          <p className="mt-2 text-[18px] font-semibold text-brand">{formatRupees(wall.rent.amount)} <span className="text-[11px] font-normal text-ink-soft">/ {RENT_PERIODS[wall.rent.period]}, expected rent</span></p>
        </div>

        {wall.rejectionReason && <p className="rounded-xl bg-[#FBDCD8] p-3 text-xs text-[#8A1C16]"><strong>Reason:</strong> {wall.rejectionReason}</p>}

        <dl className="grid grid-cols-3 divide-x divide-cream-line border-y border-cream-line py-3">
          {facts.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center px-1 text-center">
              <Icon size={17} className="mb-1 text-brand" aria-hidden="true" />
              <dd className="text-xs font-semibold">{value}</dd>
              <dt className="order-last text-[10px] text-ink-soft">{label}</dt>
            </div>
          ))}
        </dl>

        <section>
          <h2 className={heading}>About This Wall</h2>
          <p className="text-xs leading-relaxed text-ink-soft">This {WALL_TYPES[wall.wallType].toLowerCase()} faces {FACES[wall.facing]} and is suitable for {SUITS[wall.adMedium]}. It has {size.areaSqFt} sq ft of space for advertising.</p>
        </section>

        <section>
          <h2 className={heading}>Key Features</h2>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex min-w-0 items-center gap-2"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand"><Icon size={15} aria-hidden="true" /></span><span className="min-w-0 break-words">{text}</span></li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={heading}>Address</h2>
          <Card as="a" href={mapsLink(wall.location)} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><MapPin size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1 text-xs"><span className="block break-words">{[...new Set([a.line, a.city, a.district, a.state])].join(', ')} {a.pincode}</span><span className="mt-0.5 flex items-center gap-1 font-medium text-brand">Open in Google Maps <ExternalLink size={12} aria-hidden="true" /></span></span>
          </Card>
        </section>
      </div>

      <div className="sticky bottom-0 z-20 flex gap-2.5 border-t border-cream-line bg-cream-card px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-bar">
        <a href={`tel:+91${support.phone}`} aria-label="Call Mera Wall support" className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-dark text-brand-dark"><Phone size={18} /></a>
        <Link to={`/walls/${wall.leadId}/tracking`} className={buttonClass('primary', 'min-h-11 flex-1')}><Route size={17} aria-hidden="true" /> Track Request <ChevronRight size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}

export function WallDetailsPage() {
  const { leadId } = useParams();
  const { data, error, loading, reload } = useApi(`/owner/walls/${encodeURIComponent(leadId)}`);
  if (data) return <Details wall={data} />;
  return (
    <>
      <PageHeader title="Wall Details" back="/walls" />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : reload} />}
    </>
  );
}
