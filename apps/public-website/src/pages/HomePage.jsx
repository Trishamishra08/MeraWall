import { ArrowRight, BadgeCheck, Building2, House, MapPin, MessageCircle, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, useApi, useContent } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';
import { Faqs } from '../components/Faqs.jsx';
import { HeroSlider } from '../components/HeroSlider.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Steps } from '../components/Steps.jsx';
import { Words } from '../components/Words.jsx';
import { WallGrid } from '../components/WallCard.jsx';
import { Container, Meta } from '../layout/Page.jsx';
import { newestFirst } from './NewsPage.jsx';
import booked from '../assets/hero-booked.jpg';
import city from '../assets/hero-city.jpg';
import owner from '../assets/hero-owner.jpg';
import verify from '../assets/hero-verify.jpg';
import wall from '../assets/hero-wall.jpg';

/** The first slide is the banner from Website Content. */
const slidesFor = (banner) => [
  { key: 'banner', to: '/register', focus: banner.image ? '50%' : '84%', image: banner.image || owner, label: 'For Wall Owners', name: 'Register Your Wall', title: [banner.line1, banner.line2, banner.highlight], gold: 2, text: 'Register your house, shop or building wall and earn rent from advertising.', button: banner.button },
  { key: 'how', to: '/how-it-works', focus: '88%', image: verify, label: 'Step by Step', name: 'We Verify Every Wall', title: ['We Verify', 'Every Wall'], gold: 1, text: 'Our team visits, checks the photos, location and ownership, and completes an agreement with the owner.', button: 'How It Works' },
  { key: 'available', to: '/available-walls', focus: '62%', image: wall, label: 'Ready to Book', name: 'Available Walls', title: ['Available', 'Walls'], gold: 1, text: 'Verified walls that are ready for your advertisement. Choose one and send an enquiry.', button: 'See Available Walls' },
  { key: 'booked', to: '/booked-walls', focus: '82%', height: '35%', image: booked, label: 'Already Taken', name: 'Booked Walls', title: ['Booked', 'Walls'], gold: 1, text: 'Walls that already carry, or will soon carry, an advertisement.', button: 'See Booked Walls' },
  { key: 'advertisers', to: '/advertisers', focus: '88%', image: city, label: 'For Brands', name: 'Advertise With Us', title: ['Put Your Brand', 'on the Road'], gold: 1, text: 'Verified walls where your customers pass every day. Tell us what you need.', button: 'For Advertisers' },
];

const FEATURES = [
  { icon: BadgeCheck, label: 'Verified Walls' },
  { icon: Route, label: 'Track Every Step' },
  { icon: MapPin, label: 'Local Opportunities' },
  { icon: MessageCircle, label: 'WhatsApp Support' },
];

const AUDIENCES = [
  { icon: House, title: 'I have a wall', text: 'Register your house, shop or building wall and earn rent from advertising.', to: '/register', cta: 'Register Your Wall' },
  { icon: Building2, title: 'I want to advertise', text: 'Find verified walls in the city you want and ask for a price.', to: '/available-walls', cta: 'See Available Walls' },
];

function WallsSection({ title, list, to }) {
  const { data } = useApi(`/public/walls?list=${list}`);
  if (!data?.length) return null;
  return (
    <Reveal className="space-y-3 md:space-y-4">
      <SectionTitle link={<Link to={to} className="py-1">View All →</Link>}>{title}</SectionTitle>
      <WallGrid walls={data.slice(0, 4)} />
    </Reveal>
  );
}

export function HomePage() {
  const { banner, ownerFaqs, testimonials, posts } = useContent();
  return (
    <>
      <Meta title="Mera Wall" description="Register your empty wall and earn from outdoor advertising, or find verified walls for your brand." />
      <h1 className="sr-only">Mera Wall: turn your empty wall into advertising space</h1>
      <HeroSlider slides={slidesFor(banner)} />
      <Reveal as="ul" className="stagger grid grid-cols-4 border-b border-black/10 py-3 md:py-5">
        {FEATURES.map(({ icon: Icon, label }) => (
          <li key={label} className="flex flex-col items-center gap-1 border-black/10 px-1 text-center text-[10px] font-medium leading-tight [&:not(:first-child)]:border-l md:flex-row md:justify-center md:gap-2.5 md:text-sm"><Icon className="size-5 text-brand" strokeWidth={1.7} aria-hidden="true" />{label}</li>
        ))}
      </Reveal>
      <Container className="space-y-10 py-6 md:space-y-16 md:py-12">
        <Reveal as="div" className="stagger grid gap-3 md:grid-cols-2 md:gap-5">
          {AUDIENCES.map(({ icon: Icon, title, text, to, cta }) => (
            <Card key={to} as={Link} to={to} className="group flex items-center gap-4 transition-transform duration-300 hover:-translate-y-1 p-4 md:p-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white"><Icon className="size-6" aria-hidden="true" /></span>
              <span><span className="block font-heading text-base font-semibold md:text-lg">{title}</span><span className="block text-xs text-ink-soft md:text-[13px]">{text}</span><span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand md:text-[13px]">{cta} <ArrowRight size={14} aria-hidden="true" /></span></span>
            </Card>
          ))}
        </Reveal>
        <WallsSection title="Available Walls" list="available" to="/available-walls" />
        <Reveal className="space-y-3 md:space-y-4"><SectionTitle>How It Works</SectionTitle><Steps /></Reveal>
        <WallsSection title="Booked Walls" list="booked" to="/booked-walls" />
        {testimonials.length > 0 && (
          <Reveal className="space-y-3 md:space-y-4">
            <SectionTitle>What People Say</SectionTitle>
            <ul className="stagger grid gap-3 md:grid-cols-3 md:gap-5">{testimonials.slice(0, 6).map((t) => <Card as="li" key={t.name + t.text} className="p-4"><blockquote className="text-xs md:text-[13px]">{t.text}</blockquote><p className="mt-2 text-xs font-semibold text-brand-dark">{t.name}{t.place && <span className="font-normal text-ink-soft">, {t.place}</span>}</p></Card>)}</ul>
          </Reveal>
        )}
        {posts.length > 0 && (
          <Reveal className="space-y-3 md:space-y-4">
            <SectionTitle link={<Link to="/news" className="py-1">View All →</Link>}>Latest News</SectionTitle>
            <ul className="stagger grid gap-3 md:grid-cols-3 md:gap-5">{newestFirst(posts).slice(0, 3).map((p) => <Card as="li" key={p.id} className="p-4"><h3 className="text-[13px] font-semibold"><Link to={`/news#${p.id}`}>{p.title}</Link></h3><p className="text-[11px] text-brand">{formatDate(p.date)}</p><p className="mt-1 line-clamp-3 text-xs text-ink-soft">{p.text}</p></Card>)}</ul>
          </Reveal>
        )}
        <Reveal className="space-y-3 md:space-y-4"><SectionTitle link={<Link to="/faqs" className="py-1">All FAQs →</Link>}>Common Questions</SectionTitle><Faqs items={ownerFaqs.slice(0, 3)} /></Reveal>
      </Container>
      <Reveal className="relative overflow-hidden bg-[#1c1614] px-4 py-12 text-center text-white md:py-20">
        <img src={owner} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[75%_60%] md:object-[50%_58%]" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative">
          <h2 className="font-heading text-xl font-semibold md:text-[32px]"><Words text="Is your wall empty?" /></h2>
          <span className="line mx-auto mt-2 block h-[3px] w-14 rounded-full bg-[#F2B04A]" aria-hidden="true" />
          <p className="mb-5 mt-3 text-xs text-white/90 md:text-sm">Register it and follow every step from your phone.</p>
          <Link to="/register" className={buttonClass('outline', 'border-white')}>Register Your Wall</Link>
        </div>
      </Reveal>
    </>
  );
}
