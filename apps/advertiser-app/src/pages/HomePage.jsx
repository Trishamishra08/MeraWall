import { ArrowRight, CalendarCheck, CircleHelp, Clock, Heart, Megaphone, Search, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BOOKING_STATUS as B } from '@merawall/shared';
import { AppHeader, hoardingPhoto, useApi, useSession } from '@merawall/client';
import { Card, ErrorState, SectionHeading, Spinner } from '@merawall/ui';
import { BookingCard } from '../BookingCard.jsx';
import { WallGrid } from '../WallCard.jsx';

const MENU = [
  { to: '/walls', icon: Search, label: 'Find Walls' },
  { to: '/bookings', icon: CalendarCheck, label: 'My Bookings' },
  { to: '/saved', icon: Heart, label: 'Saved Walls' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/support', icon: CircleHelp, label: 'Support and FAQs' },
];

const Banner = () => (
  <Link to="/walls" className="relative block aspect-[2/1] overflow-hidden bg-[#FDEBC9]">
    <img src={hoardingPhoto} alt="" className="size-full object-cover object-[50%_22%]" />
    <div className="absolute inset-y-0 left-4 flex flex-col items-start justify-center gap-2.5">
      <h2 className="font-heading text-xl font-semibold leading-tight">Put Your Brand<br />on the <span className="font-bold text-[#7A1230]">Right Wall</span></h2>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1230] px-3.5 py-2 text-[11px] font-semibold leading-none text-white">Find Walls <ArrowRight size={13} aria-hidden="true" /></span>
    </div>
  </Link>
);

function Overview({ bookings }) {
  const count = (...statuses) => bookings.filter((b) => statuses.includes(b.status)).length;
  const tiles = [
    { show: 'open', icon: Clock, label: 'Requests', value: count(B.REQUESTED, B.QUOTED) },
    { show: 'booked', icon: CalendarCheck, label: 'Confirmed', value: count(B.CONFIRMED) },
    { show: 'live', icon: Megaphone, label: 'Ads Live', value: count(B.ACTIVE) },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {tiles.map(({ show, icon: Icon, label, value }) => (
        <Card key={show} as={Link} to={`/bookings?show=${show}`} className="flex items-center justify-center gap-2 px-1 py-2">
          <Icon size={18} strokeWidth={1.8} className="text-brand" aria-hidden="true" />
          <span><span className="block text-[15px] font-semibold leading-tight">{String(value).padStart(2, '0')}</span><span className="block text-[9.5px] leading-tight text-ink-soft">{label}</span></span>
        </Card>
      ))}
    </div>
  );
}

export function HomePage() {
  const { user } = useSession();
  const walls = useApi('~/walls');
  const bookings = useApi('~/bookings');
  const quoted = bookings.data?.find((b) => b.status === B.QUOTED);
  const cities = Object.entries(Object.groupBy(walls.data ?? [], (w) => w.city)).sort((a, b) => b[1].length - a[1].length).slice(0, 6);
  return (
    <>
      <AppHeader name={user.company || 'Advertiser'} links={MENU} search={{ to: '/walls', label: 'Search walls' }} />
      <Banner />
      <div className="space-y-4 px-3 pt-3">
        {!user.company && <Link to="/profile" className="flex items-center justify-between gap-3 rounded-xl border border-[#F0DDB8] bg-[#FFF8EA] px-3 py-2.5 text-xs font-medium">Complete your company profile to book walls<ArrowRight size={15} className="shrink-0 text-brand" aria-hidden="true" /></Link>}
        {quoted && <Link to={`/bookings/${quoted.bookingId}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#F0DDB8] bg-[#FFF8EA] px-3 py-2.5 text-xs font-medium">The price for {quoted.wall.wallId} is ready. Check and accept it.<ArrowRight size={15} className="shrink-0 text-brand" aria-hidden="true" /></Link>}
        <section className="space-y-2">
          <SectionHeading link={<Link to="/bookings" className="py-1">View All →</Link>}>Your Campaigns</SectionHeading>
          {bookings.loading && <Spinner />}
          {bookings.error && <ErrorState message={bookings.error.message} onRetry={bookings.reload} />}
          {bookings.data && <Overview bookings={bookings.data} />}
          {bookings.data?.slice(0, 2).map((b) => <BookingCard key={b.bookingId} booking={b} />)}
        </section>
        {cities.length > 0 && (
          <section className="space-y-2">
            <SectionHeading>Walls by City</SectionHeading>
            <ul className="grid grid-cols-3 gap-2">{cities.map(([city, list]) => <li key={city}><Card as={Link} to={`/walls?city=${encodeURIComponent(city)}`} className="block px-2 py-2 text-center"><span className="block truncate text-xs font-semibold">{city}</span><span className="text-[10px] text-ink-soft">{list.length} {list.length === 1 ? 'wall' : 'walls'}</span></Card></li>)}</ul>
          </section>
        )}
        <section className="space-y-2">
          <SectionHeading link={<Link to="/walls" className="py-1">View All →</Link>}>Available Walls</SectionHeading>
          {walls.loading && <Spinner />}
          {walls.error && <ErrorState message={walls.error.message} onRetry={walls.reload} />}
          {walls.data && <WallGrid walls={walls.data.slice(0, 4)} from={walls} />}
          {walls.data?.length === 0 && <p className="py-4 text-center text-xs text-ink-soft">No walls are available right now.</p>}
        </section>
      </div>
    </>
  );
}
