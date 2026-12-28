import { CheckCircle, Clock, CurrencyInr, FileText, Headset, Path, Stack, Wallet } from '@phosphor-icons/react';
import { ChevronRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WALL_TYPES, formatRupees } from '@merawall/shared';
import { Card, ErrorState, SectionHeading, Spinner, WhatsAppIcon } from '@merawall/ui';
import { BookedWalls, Help, News, Services, Testimonials, WallBanner, hoardingPhoto as hoarding, mediaUrl, useApi, useContent, whatsappLink } from '@merawall/client';
import painting from '../../assets/banner-painting.webp';
import building from '../../assets/type-building.jpg';
import house from '../../assets/type-house.jpg';
import shop from '../../assets/type-shop.jpg';
import { LeadBadge } from '../walls/WallCard.jsx';
import { Cities, HowItWorks, KeepReady, OpenRequest, Payments } from './HomeExtras.jsx';
import { HomeTop } from './HomeTop.jsx';

const SHORTCUTS = [
  { to: '/walls', icon: Stack, label: 'My Walls' },
  { to: '/earnings', icon: CurrencyInr, label: 'Earnings' },
  { to: '/requests', icon: FileText, label: 'Requests' },
  { to: '/how-it-works', icon: Path, label: 'How It Works' },
  { to: '/support', icon: Headset, label: 'Support' },
];

const OPTIONS = [
  { to: '/walls/new?wallType=HOUSE', image: house, label: 'House' },
  { to: '/walls/new?wallType=SHOP', image: shop, label: 'Shop' },
  { to: '/walls/new?wallType=BUILDING', image: building, label: 'Building' },
  { to: '/walls/new?adMedium=BANNER', image: hoarding, label: 'Banner', position: 'object-[88%_0%] scale-[1.7] origin-[70%_18%]' },
  { to: '/walls/new?adMedium=PAINTING', image: painting, label: 'Painting', position: 'object-[90%_50%] scale-125 origin-bottom' },
];

function Overview({ summary }) {
  const tiles = [
    { to: '/walls', icon: Wallet, label: 'Total Walls', value: summary.total },
    { to: '/walls?show=REVIEW', icon: Clock, label: 'Under Review', value: summary.underReview },
    { to: '/walls?show=APPROVED', icon: CheckCircle, label: 'Approved', value: summary.approved, tint: 'text-[#3F7A2A]' },
  ];
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {tiles.map(({ to, icon: Icon, label, value, tint = 'text-brand' }) => (
          <Card key={label} as={Link} to={to} className="flex items-center justify-center gap-2 px-1 py-2">
            <Icon size={22} weight="duotone" className={tint} aria-hidden="true" />
            <span><span className="block text-[15px] font-semibold leading-tight">{String(value).padStart(2, '0')}</span><span className="block text-[9.5px] leading-tight text-ink-soft">{label}</span></span>
          </Card>
        ))}
      </div>
      <Link to="/earnings" className="mt-2 flex items-center gap-2.5 rounded-xl border border-[#F0DDB8] bg-gradient-to-r from-[#FFF8EA] to-[#FCEBC8] px-3 py-2">
        <span className="flex size-8 items-center justify-center rounded-full bg-[#F7D67E] text-[#6B4300]"><CurrencyInr size={18} weight="duotone" aria-hidden="true" /></span>
        <span className="flex-1 text-[11px] font-medium leading-tight">Estimated Monthly Rent<span className="block text-[9.5px] font-normal text-ink-soft">From your approved walls</span></span>
        <span className="text-[15px] font-semibold">{formatRupees(summary.estimatedMonthlyRent)}</span>
      </Link>
    </>
  );
}

function MiniWall({ wall }) {
  return (
    <Card as={Link} to={`/walls/${wall.leadId}`} className="block overflow-hidden">
      <div className="relative">
        <img src={mediaUrl(wall.cover)} alt={`Front of wall ${wall.leadId}`} loading="lazy" className="aspect-[3/2] w-full bg-cream-deep object-cover" />
        <span className="absolute left-1.5 top-1.5"><LeadBadge status={wall.status} /></span>
      </div>
      <div className="px-2.5 py-2">
        <div className="flex items-center justify-between gap-1">
          <h3 className="truncate text-[13px] font-semibold">{WALL_TYPES[wall.wallType]}</h3>
          <ChevronRight size={14} className="shrink-0 text-brand" aria-hidden="true" />
        </div>
        <p className="text-[10px] font-medium text-brand">{wall.leadId}</p>
        <div className="mt-1.5 flex items-center justify-between gap-1 border-t border-cream-line pt-1.5 text-[10px] text-ink-soft">
          <span className="flex min-w-0 items-center gap-1"><MapPin size={11} className="shrink-0" aria-hidden="true" /><span className="truncate">{wall.address.city}</span></span>
          <span className="shrink-0">{wall.size.lengthFt} × {wall.size.heightFt} ft</span>
        </div>
      </div>
    </Card>
  );
}

function FloatingWhatsApp() {
  const { support } = useContent();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-[480px] justify-end px-2.5">
      <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lg"><WhatsAppIcon size={20} /></a>
    </div>
  );
}

export function HomePage() {
  const summary = useApi('/owner/walls/summary');
  const walls = useApi('/owner/walls');
  return (
    <>
      <HomeTop walls={walls.data} />
      <div className="mx-3 overflow-hidden rounded-2xl shadow-card"><WallBanner to="/walls/new" /></div>
      <div className="space-y-4 px-3 pt-2.5">
        <Card as="nav" aria-label="Shortcuts" className="grid grid-cols-5 divide-x divide-dotted divide-[#D9C3AE] py-1.5">
          {SHORTCUTS.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className="flex min-h-11 flex-col items-center justify-center gap-1 text-center text-[9px] font-medium leading-tight">
              <Icon size={23} weight="duotone" className="text-brand" aria-hidden="true" />{label}
            </Link>
          ))}
        </Card>

        <section className="space-y-2">
          <SectionHeading>Your Overview</SectionHeading>
          {summary.loading && <Spinner />}
          {summary.error && <ErrorState message={summary.error.message} onRetry={summary.reload} />}
          {summary.data && <Overview summary={summary.data} />}
        </section>
        <Payments />
        <OpenRequest walls={walls.data} />

        <section className="space-y-2">
          <SectionHeading>Register by Type</SectionHeading>
          <div className="grid grid-cols-5 gap-2">
            {OPTIONS.map((o) => (
              <Link key={o.to} to={o.to} className="flex flex-col items-center gap-1 text-[10px] font-medium">
                <span className="block aspect-square w-full max-w-16 overflow-hidden rounded-full border border-[#E8D4B5] bg-cream-deep"><img src={o.image} alt="" loading="lazy" className={`size-full object-cover ${o.position ?? ''}`} /></span>
                {o.label}
              </Link>
            ))}
          </div>
        </section>

        {walls.data?.length > 0 && (
          <section className="space-y-2">
            <SectionHeading link={<Link to="/walls" className="py-1">View All →</Link>}>Recent Walls</SectionHeading>
            <div className="grid grid-cols-2 gap-2.5">{walls.data.slice(0, 4).map((w) => <MiniWall key={w.leadId} wall={w} />)}</div>
          </section>
        )}
        <HowItWorks />
        <KeepReady />
        <BookedWalls Heading={SectionHeading} />
        <Services Heading={SectionHeading} />
        <Cities />
        <Testimonials Heading={SectionHeading} />
        <News Heading={SectionHeading} />
        <Help Heading={SectionHeading} link={<Link to="/support" className="block py-1 text-center text-xs font-medium text-brand">All Questions →</Link>} text="Talk to the Mera Wall team about your walls, visits or payments." />
      </div>
      <FloatingWhatsApp />
    </>
  );
}
