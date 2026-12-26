import { ArrowRight, BadgeCheck, Building2, House, MapPin, MessageCircle, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WallBanner, formatDate, useApi, useContent } from '@merawall/client';
import { Card, SectionHeading, buttonClass } from '@merawall/ui';
import { Faqs } from '../components/Faqs.jsx';
import { Steps } from '../components/Steps.jsx';
import { WallGrid } from '../components/WallCard.jsx';
import { Container, Meta } from '../layout/Page.jsx';
import { newestFirst } from './NewsPage.jsx';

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
    <section className="space-y-3 md:space-y-4">
      <SectionHeading large link={<Link to={to} className="py-1">View All →</Link>}>{title}</SectionHeading>
      <WallGrid walls={data.slice(0, 4)} />
    </section>
  );
}

export function HomePage() {
  const { ownerFaqs, testimonials, posts } = useContent();
  return (
    <>
      <Meta title="Mera Wall" description="Register your empty wall and earn from outdoor advertising, or find verified walls for your brand." />
      <h1 className="sr-only">Mera Wall: turn your empty wall into advertising space</h1>
      <div className="mx-auto max-w-[1240px] overflow-hidden xl:mt-4 xl:rounded-2xl"><WallBanner to="/register" compact /></div>
      <Container className="space-y-8 py-3 md:space-y-10 md:py-5">
        <Card as="ul" className="grid grid-cols-4 divide-x divide-dotted divide-[#D9C3AE] py-2 md:py-3">
          {FEATURES.map(({ icon: Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-1 px-1 text-center text-[9px] font-medium leading-tight md:flex-row md:justify-center md:gap-2.5 md:text-[13px]"><Icon className="size-5 text-brand md:size-5" strokeWidth={1.7} aria-hidden="true" />{label}</li>
          ))}
        </Card>
        <div className="grid gap-3 md:grid-cols-2 md:gap-5">
          {AUDIENCES.map(({ icon: Icon, title, text, to, cta }) => (
            <Card key={to} as={Link} to={to} className="flex items-center gap-4 bg-gradient-to-br from-white to-cream-deep p-4 md:p-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white"><Icon className="size-6" aria-hidden="true" /></span>
              <span><span className="block font-heading text-lg font-semibold md:text-xl">{title}</span><span className="block text-xs text-ink-soft md:text-[13px]">{text}</span><span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand md:text-[13px]">{cta} <ArrowRight size={14} aria-hidden="true" /></span></span>
            </Card>
          ))}
        </div>
        <WallsSection title="Available Walls" list="available" to="/available-walls" />
        <section className="space-y-3 md:space-y-4"><SectionHeading large>How It Works</SectionHeading><Steps /></section>
        <WallsSection title="Booked Walls" list="booked" to="/booked-walls" />
        {testimonials.length > 0 && (
          <section className="space-y-3 md:space-y-4">
            <SectionHeading large>What People Say</SectionHeading>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-5">{testimonials.slice(0, 6).map((t) => <Card as="li" key={t.name + t.text} className="p-4"><blockquote className="text-xs md:text-[13px]">{t.text}</blockquote><p className="mt-2 text-xs font-semibold text-brand-dark">{t.name}{t.place && <span className="font-normal text-ink-soft">, {t.place}</span>}</p></Card>)}</ul>
          </section>
        )}
        {posts.length > 0 && (
          <section className="space-y-3 md:space-y-4">
            <SectionHeading large link={<Link to="/news" className="py-1">View All →</Link>}>Latest News</SectionHeading>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-5">{newestFirst(posts).slice(0, 3).map((p) => <Card as="li" key={p.id} className="p-4"><h3 className="text-[13px] font-semibold"><Link to={`/news#${p.id}`}>{p.title}</Link></h3><p className="text-[11px] text-brand">{formatDate(p.date)}</p><p className="mt-1 line-clamp-3 text-xs text-ink-soft">{p.text}</p></Card>)}</ul>
          </section>
        )}
        <section className="mx-auto max-w-3xl space-y-3 md:space-y-4"><SectionHeading large link={<Link to="/faqs" className="py-1">All FAQs →</Link>}>Common Questions</SectionHeading><Faqs items={ownerFaqs.slice(0, 3)} /></section>
        <section className="rounded-2xl bg-brand-dark px-5 py-7 text-center text-white md:py-8">
          <h2 className="font-heading text-xl font-semibold md:text-2xl">Is your wall empty?</h2>
          <p className="mb-4 mt-1 text-xs text-white/85 md:text-sm">Register it and follow every step from your phone.</p>
          <Link to="/register" className={buttonClass('outline', 'border-white')}>Register Your Wall</Link>
        </section>
      </Container>
    </>
  );
}
