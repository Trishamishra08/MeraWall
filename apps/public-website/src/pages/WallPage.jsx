import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, PHOTO_SLOTS, WALL_TYPES } from '@merawall/shared';
import { links, mediaUrl, useApi } from '@merawall/client';
import { Card, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { EnquiryForm } from '../components/EnquiryForm.jsx';
import { WallBadge } from '../components/WallCard.jsx';
import { Container, Meta } from '../layout/Page.jsx';

function Wall({ wall }) {
  const [active, setActive] = useState(0);
  const name = `${WALL_TYPES[wall.wallType]} in ${wall.city}`;
  const labelOf = (slot) => PHOTO_SLOTS.find((s) => s.key === slot)?.label;
  const back = wall.available ? ['/available-walls', 'Available walls'] : ['/booked-walls', 'Booked walls'];
  const rows = [
    ['Wall ID', wall.wallId],
    ['Place', `${wall.city}, ${wall.district === wall.city ? '' : `${wall.district}, `}${wall.state}`],
    ['Size', `${wall.size.lengthFt} ft (L) × ${wall.size.heightFt} ft (H)`],
    ['Advertising area', `${wall.size.areaSqFt} sq ft`],
    ['Facing', FACINGS[wall.facing]],
    ['Suitable for', AD_MEDIUMS[wall.adMedium]],
    ...(wall.available ? [['Price', 'On enquiry']] : []),
  ];
  return (
    <>
      <Meta title={name} description={`${name}, ${wall.size.lengthFt} × ${wall.size.heightFt} ft, facing ${FACINGS[wall.facing]}.`} />
      <Link to={back[0]} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-brand md:text-sm"><ArrowLeft size={15} aria-hidden="true" />{back[1]}</Link>
      <div className="mt-1 grid gap-5 md:grid-cols-2 md:gap-8">
        <div>
          <img src={mediaUrl(wall.photos[active]?.url)} alt={`${name}: ${labelOf(wall.photos[active]?.slot)}`} className="aspect-[3/2] w-full rounded-xl bg-cream-deep object-cover" />
          <div className="mt-2 grid grid-cols-3 gap-2">
            {wall.photos.map((p, i) => (
              <button key={p.slot} type="button" aria-label={`Show ${labelOf(p.slot)}`} aria-pressed={i === active} onClick={() => setActive(i)} className={`overflow-hidden rounded-lg border-2 ${i === active ? 'border-brand' : 'border-transparent'}`}><img src={mediaUrl(p.url)} alt="" className="aspect-[3/2] w-full object-cover" /></button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2"><WallBadge wall={wall} /><h1 className="font-heading text-[22px] font-semibold text-brand-dark md:text-3xl">{name}</h1></div>
          <Card as="dl" className="divide-y divide-cream-line px-3 md:px-5">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs md:py-2.5 md:text-sm"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
          </Card>
          {wall.available
            ? (
              <>
                <a href={links.advertiserApp(`walls/${wall.wallId}/book`)} className={buttonClass('primary', 'w-full')}>Request price in the Advertiser App</a>
                <p className="text-center text-xs text-ink-soft">Or leave your number and we will call you.</p>
                <EnquiryForm type="ADVERTISER" wallId={wall.wallId} title="Enquire about this wall" message={`I am interested in wall ${wall.wallId}.`} />
              </>
            )
            : <Card className="p-4 text-center"><p className="mb-3 text-xs text-ink-soft md:text-sm">This wall is booked. See walls you can book now.</p><Link to="/available-walls" className={buttonClass()}>Available Walls</Link></Card>}
        </div>
      </div>
    </>
  );
}

export function WallPage() {
  const { wallId } = useParams();
  const { data, error, loading, reload } = useApi(`/public/walls/${encodeURIComponent(wallId)}`);
  return (
    <Container className="py-3 md:py-8">
      {loading && <Spinner />}
      {error && (
        <>
          <Meta title="Wall not listed" description="This wall is not listed." />
          <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : reload} />
          <p className="text-center"><Link to="/available-walls" className={buttonClass('outline')}>See Available Walls</Link></p>
        </>
      )}
      {data && <Wall key={data.wallId} wall={data} />}
    </Container>
  );
}
