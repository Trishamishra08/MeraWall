import { ArrowRight, Building2, CalendarCheck, CircleHelp, Clock, Flag, Heart, House, LayoutGrid, Megaphone, PaintRoller, Search, SlidersHorizontal, Store, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BOOKING_STATUS as B } from '@merawall/shared';
import { AppHeader, mediaUrl, useApi, useSession } from '@merawall/client';
import { Card, ErrorState, Spinner } from '@merawall/ui';
import { BookingCard } from '../BookingCard.jsx';
import { SearchBar } from '../SearchBar.jsx';
import { SectionTitle } from '../SectionTitle.jsx';
import { WallRow } from '../WallCard.jsx';
import { HomeBanner } from './HomeBanner.jsx';

const MENU = [
  { to: '/walls', icon: Search, label: 'Find Walls' },
  { to: '/bookings', icon: CalendarCheck, label: 'My Bookings' },
  { to: '/saved', icon: Heart, label: 'Saved Walls' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/support', icon: CircleHelp, label: 'Support and FAQs' },
];

const CATEGORIES = [
  { to: '/walls?wallType=HOUSE', icon: House, label: 'House', color: 'bg-[#FDE4EC] text-[#C2185B]' },
  { to: '/walls?wallType=SHOP', icon: Store, label: 'Shop', color: 'bg-[#E3F0FD] text-[#1565C0]' },
  { to: '/walls?wallType=BUILDING', icon: Building2, label: 'Building', color: 'bg-[#FEF3DC] text-[#94650A]' },
  { to: '/walls?adMedium=BANNER', icon: Flag, label: 'Banner', color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
  { to: '/walls?adMedium=PAINTING', icon: PaintRoller, label: 'Painting', color: 'bg-[#EEE6FD] text-[#5E22A8]' },
  { to: '/walls', icon: LayoutGrid, label: 'All', color: 'bg-[#FEEBDF] text-[#C94A0C]' },
];

function WallSearch() {
  const navigate = useNavigate();
  const search = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q').trim();
    navigate(q ? `/walls?q=${encodeURIComponent(q)}` : '/walls');
  };
  return (
    <form role="search" onSubmit={search}>
      <SearchBar name="q" placeholder="Search city, wall type or ID">
        <Link to="/walls" aria-label="Filter walls" className="flex size-9 shrink-0 items-center justify-center rounded-full"><SlidersHorizontal size={18} aria-hidden="true" /></Link>
      </SearchBar>
    </form>
  );
}

const Categories = () => (
  <nav aria-label="Kinds of walls">
    <ul className="grid grid-cols-6 gap-1">
      {CATEGORIES.map(({ to, icon: Icon, label, color }) => (
        <li key={label}>
          <Link to={to} className="flex flex-col items-center gap-1.5 text-[11px]">
            <span className={`flex aspect-square w-full max-w-[52px] items-center justify-center rounded-full ${color}`}><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

const Notice = ({ to, children }) => (
  <Link to={to} className="flex items-center justify-between gap-3 rounded-2xl bg-brand-tint px-4 py-3 text-xs font-medium">{children}<ArrowRight size={16} className="shrink-0 text-brand" aria-hidden="true" /></Link>
);

function Overview({ bookings }) {
  const count = (...statuses) => bookings.filter((b) => statuses.includes(b.status)).length;
  const tiles = [
    { show: 'open', icon: Clock, label: 'Requests', value: count(B.REQUESTED, B.QUOTED), color: 'bg-[#FEF3DC] text-[#94650A]' },
    { show: 'booked', icon: CalendarCheck, label: 'Confirmed', value: count(B.CONFIRMED), color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
    { show: 'live', icon: Megaphone, label: 'Ads Live', value: count(B.ACTIVE), color: 'bg-[#E3F0FD] text-[#1565C0]' },
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {tiles.map(({ show, icon: Icon, label, value, color }) => (
        <Card key={show} as={Link} to={`/bookings?show=${show}`} className="!rounded-2xl p-2.5">
          <span className="flex items-center justify-between"><span className={`flex size-8 items-center justify-center rounded-full ${color}`}><Icon size={16} aria-hidden="true" /></span><span className="pr-1 text-lg font-semibold">{value}</span></span>
          <span className="mt-1.5 block text-[11px] text-ink-soft">{label}</span>
        </Card>
      ))}
    </div>
  );
}

const CityCard = ({ city, walls }) => (
  <Link to={`/walls?city=${encodeURIComponent(city)}`} className="relative block overflow-hidden rounded-2xl bg-cream-deep">
    <img src={mediaUrl(walls[0].photos[0]?.url)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2.5 pt-8 text-white"><span className="block truncate text-[13px] font-semibold">{city}</span><span className="block text-[11px]">{walls.length} {walls.length === 1 ? 'wall' : 'walls'}</span></span>
  </Link>
);

export function HomePage() {
  const { user } = useSession();
  const walls = useApi('~/walls');
  const bookings = useApi('~/bookings');
  const quoted = bookings.data?.find((b) => b.status === B.QUOTED);
  const cities = Object.entries(Object.groupBy(walls.data ?? [], (w) => w.city)).sort((a, b) => b[1].length - a[1].length).slice(0, 6);
  return (
    <>
      <AppHeader name={user.company || 'Advertiser'} links={MENU} action={{ to: '/saved', icon: Heart, label: 'Saved walls' }} />
      <div className="space-y-5 px-4 pt-1.5">
        <WallSearch />
        <HomeBanner />
        {!user.company && <Notice to="/profile">Complete your company profile to book walls</Notice>}
        {quoted && <Notice to={`/bookings/${quoted.bookingId}`}>The price for {quoted.wall.wallId} is ready. Check and accept it.</Notice>}
        <Categories />
        <section className="space-y-2.5">
          <SectionTitle to="/walls">Available Walls</SectionTitle>
          {walls.loading && <Spinner />}
          {walls.error && <ErrorState message={walls.error.message} onRetry={walls.reload} />}
          {walls.data?.length > 0 && <WallRow walls={walls.data.slice(0, 8)} from={walls} />}
          {walls.data?.length === 0 && <p className="py-4 text-center text-xs text-ink-soft">No walls are available right now.</p>}
        </section>
        <section className="space-y-2.5">
          <SectionTitle to="/bookings">Your Campaigns</SectionTitle>
          {bookings.loading && <Spinner />}
          {bookings.error && <ErrorState message={bookings.error.message} onRetry={bookings.reload} />}
          {bookings.data && <Overview bookings={bookings.data} />}
          {bookings.data?.slice(0, 2).map((b) => <BookingCard key={b.bookingId} booking={b} />)}
        </section>
        {cities.length > 0 && (
          <section className="space-y-2.5">
            <SectionTitle>Walls by City</SectionTitle>
            <ul className="grid grid-cols-2 gap-3">{cities.map(([city, list]) => <li key={city}><CityCard city={city} walls={list} /></li>)}</ul>
          </section>
        )}
      </div>
    </>
  );
}
