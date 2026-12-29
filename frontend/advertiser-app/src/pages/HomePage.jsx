import { Buildings, CalendarCheck, ChatsCircle, CheckCircle, ClockCountdown, CurrencyInr, FlagBanner, HouseLine, MapTrifold, Megaphone, PaintRoller, PaperPlaneTilt, Path, RoadHorizon, SealCheck, ShoppingBag, SquaresFour, Storefront, TrafficSign, Wall } from '@phosphor-icons/react';
import { ArrowRight, CalendarDays, CircleHelp, Heart, Search, SlidersHorizontal, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BOOKING_STATUS as B } from '@merawall/shared';
import { AppHeader, BookedWalls, Greeting, Help, Highlights, News, Services, Steps, Testimonials, mediaUrl, useApi, useSession } from '@merawall/client';
import { Card, ErrorState, Spinner } from '@merawall/ui';
import { BookingCard } from '../BookingCard.jsx';
import { LocationButton, useCity } from '../location.jsx';
import { SearchBar } from '../SearchBar.jsx';
import { SectionTitle } from '../SectionTitle.jsx';
import { WallRow } from '../WallCard.jsx';
import { HomeBanner } from './HomeBanner.jsx';

const MENU = [
  { to: '/walls', icon: Search, label: 'Find Walls' },
  { to: '/bookings', icon: CalendarDays, label: 'My Bookings' },
  { to: '/saved', icon: Heart, label: 'Saved Walls' },
  { to: '/profile', icon: User, label: 'Profile' },
  { to: '/support', icon: CircleHelp, label: 'Support and FAQs' },
];

const CATEGORIES = [
  { to: '/walls?wallType=HOUSE', icon: HouseLine, label: 'House', color: 'bg-[#FDE4EC] text-[#C2185B]' },
  { to: '/walls?wallType=SHOP', icon: Storefront, label: 'Shop', color: 'bg-[#E3F0FD] text-[#1565C0]' },
  { to: '/walls?wallType=BUILDING', icon: Buildings, label: 'Building', color: 'bg-[#FEF3DC] text-[#94650A]' },
  { to: '/walls?adMedium=BANNER', icon: FlagBanner, label: 'Banner', color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
  { to: '/walls?adMedium=PAINTING', icon: PaintRoller, label: 'Painting', color: 'bg-[#EEE6FD] text-[#5E22A8]' },
  { to: '/walls', icon: SquaresFour, label: 'All', color: 'bg-[#FEEBDF] text-[#C94A0C]' },
];

const ROADS = [
  { value: 'MAIN_ROAD', icon: TrafficSign, label: 'Main Road', color: 'bg-[#E3F0FD] text-[#1565C0]' },
  { value: 'HIGHWAY', icon: RoadHorizon, label: 'Highway', color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
  { value: 'MARKET', icon: ShoppingBag, label: 'Market', color: 'bg-[#FEEBDF] text-[#C94A0C]' },
];

const BOOKING_STEPS = [
  { icon: Wall, title: 'Choose a wall', text: 'Look by city, road, size and type of advertisement.' },
  { icon: PaperPlaneTilt, title: 'Ask for the price', text: 'Send your start date and number of months.' },
  { icon: CheckCircle, title: 'Accept and reserve', text: 'The wall is reserved for you as soon as you accept our price.' },
  { icon: Megaphone, title: 'Your ad goes live', text: 'You see a photo of your advertisement on the wall in your booking.' },
];

const REASONS = [
  { icon: SealCheck, label: 'Verified Walls', text: 'Our team visits and checks a wall before it is listed.', color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
  { icon: CurrencyInr, label: 'Price First', text: 'You pay only after you accept the price.', color: 'bg-[#FEF3DC] text-[#94650A]' },
  { icon: Path, label: 'Track Every Step', text: 'Follow your booking from request to live.', color: 'bg-[#E3F0FD] text-[#1565C0]' },
  { icon: ChatsCircle, label: 'WhatsApp Support', text: 'Ask our team about any wall or booking.', color: 'bg-[#EEE6FD] text-[#5E22A8]' },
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
            <span className={`flex aspect-square w-full max-w-[52px] items-center justify-center rounded-full ${color}`}><Icon size={27} weight="duotone" aria-hidden="true" /></span>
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
    { show: 'open', icon: ClockCountdown, label: 'Requests', value: count(B.REQUESTED, B.QUOTED), color: 'bg-[#FEF3DC] text-[#94650A]' },
    { show: 'booked', icon: CalendarCheck, label: 'Confirmed', value: count(B.CONFIRMED), color: 'bg-[#E2F6E9] text-[#1B7F3B]' },
    { show: 'live', icon: Megaphone, label: 'Ads Live', value: count(B.ACTIVE), color: 'bg-[#E3F0FD] text-[#1565C0]' },
  ];
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {tiles.map(({ show, icon: Icon, label, value, color }) => (
        <Card key={show} as={Link} to={`/bookings?show=${show}`} className="!rounded-2xl p-2.5">
          <span className="flex items-center justify-between"><span className={`flex size-8 items-center justify-center rounded-full ${color}`}><Icon size={18} weight="duotone" aria-hidden="true" /></span><span className="pr-1 text-lg font-semibold">{value}</span></span>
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

const Roads = ({ walls }) => (
  <ul className="grid grid-cols-3 gap-2.5">
    {ROADS.map(({ value, icon: Icon, label, color }) => {
      const count = walls.filter((w) => w.facing === value).length;
      return (
        <li key={value}>
          <Card as={Link} to={`/walls?facing=${value}`} className="flex flex-col items-center !rounded-2xl px-2 py-3 text-center">
            <span className={`flex size-11 items-center justify-center rounded-full ${color}`}><Icon size={24} weight="duotone" aria-hidden="true" /></span>
            <span className="mt-2 text-xs font-semibold">{label}</span><span className="text-[11px] text-ink-soft">{count} {count === 1 ? 'wall' : 'walls'}</span>
          </Card>
        </li>
      );
    })}
  </ul>
);

const NoWallsHere = ({ city }) => (
  <Card className="flex items-center gap-3 !rounded-2xl p-3.5"><span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><MapTrifold size={24} weight="duotone" aria-hidden="true" /></span><p className="text-xs text-ink-soft"><strong className="block text-[13px] text-ink">No free walls in {city} right now</strong>See walls in other cities below, or change the location at the top.</p></Card>
);

export function HomePage() {
  const { user } = useSession();
  const walls = useApi('~/walls');
  const bookings = useApi('~/bookings');
  const quoted = bookings.data?.find((b) => b.status === B.QUOTED);
  const [city, setCity] = useCity();
  const here = walls.data?.filter((w) => !city || w.city === city) ?? [];
  const elsewhere = city ? walls.data?.filter((w) => w.city !== city) ?? [] : [];
  const firstName = user.name?.trim().split(/\s+/)[0] || user.company || 'Advertiser';
  const cities = Object.entries(Object.groupBy(walls.data ?? [], (w) => w.city)).sort((a, b) => b[1].length - a[1].length).slice(0, 6);
  const messages = [
    { title: `Hello, ${firstName} 👋`, text: 'Find the right wall for your brand' },
    ...(here.length > 0 ? [{ title: `${here.length} ${here.length === 1 ? 'Wall' : 'Walls'} Ready to Book 📍`, text: city ? `Free right now in ${city}` : 'Free right now in all cities' }] : []),
    { title: 'Put Your Brand on the Road 📣', text: 'Choose a wall painting or a banner' },
    { title: 'Know the Price First 💰', text: 'Ask for a price and pay only after you accept it' },
  ];
  return (
    <>
      <AppHeader name={user.company || 'Advertiser'} links={MENU} action={{ to: '/saved', icon: Heart, label: 'Saved walls' }}><LocationButton city={city} onChange={setCity} walls={walls.data ?? []} /></AppHeader>
      <div className="space-y-5 px-4">
        <div>
          <Greeting messages={messages} />
          <WallSearch />
        </div>
        <HomeBanner />
        {!user.company && <Notice to="/profile">Complete your company profile to book walls</Notice>}
        {quoted && <Notice to={`/bookings/${quoted.bookingId}`}>The price for {quoted.wall.wallId} is ready. Check and accept it.</Notice>}
        <Categories />
        <section className="space-y-2.5">
          <SectionTitle to={city ? `/walls?city=${encodeURIComponent(city)}` : '/walls'}>{city ? `Walls in ${city}` : 'Available Walls'}</SectionTitle>
          {walls.loading && <Spinner />}
          {walls.error && <ErrorState message={walls.error.message} onRetry={walls.reload} />}
          {here.length > 0 && <WallRow walls={here.slice(0, 8)} from={walls} />}
          {walls.data?.length > 0 && here.length === 0 && <NoWallsHere city={city} />}
          {walls.data?.length === 0 && <p className="py-4 text-center text-xs text-ink-soft">No walls are available right now.</p>}
        </section>
        {elsewhere.length > 0 && <section className="space-y-2.5"><SectionTitle to="/walls">Walls in Other Cities</SectionTitle><WallRow walls={elsewhere.slice(0, 8)} from={walls} /></section>}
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
            <ul className="grid grid-cols-2 gap-3">{cities.map(([name, list]) => <li key={name}><CityCard city={name} walls={list} /></li>)}</ul>
          </section>
        )}
        {walls.data?.length > 0 && <section className="space-y-2.5"><SectionTitle>Walls by Road</SectionTitle><Roads walls={walls.data} /></section>}
        <section className="space-y-2.5"><SectionTitle>How Booking Works</SectionTitle><Steps steps={BOOKING_STEPS} /></section>
        <section className="space-y-2.5"><SectionTitle>Why Mera Wall</SectionTitle><Highlights items={REASONS} /></section>
        <BookedWalls Heading={SectionTitle} />
        <Services Heading={SectionTitle} />
        <Testimonials Heading={SectionTitle} />
        <News Heading={SectionTitle} />
        <Help Heading={SectionTitle} link={<Link to="/support" className="block py-1 text-center text-xs font-medium text-brand">All Questions →</Link>} text="Talk to the Mera Wall team about walls, prices or your bookings." />
      </div>
    </>
  );
}
