import { ArrowRight, BadgeCheck, Building2, House, MapPin, MessageCircle, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, useApi, useContent, usePicture, useText, SITE_PICTURES } from '@merawall/client';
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

/** `focus` and `height` fit the built-in photos; a chosen picture is centred. */
const SLIDES = [
  { key: 'banner', text: 'w.slide1', name: 'w.register.title', to: '/register', focus: '84%', gold: 2 },
  { key: 'howItWorks', text: 'w.slide2', to: '/how-it-works', focus: '88%', gold: 1 },
  { key: 'available', text: 'w.slide3', to: '/available-walls', focus: '62%', gold: 1 },
  { key: 'booked', text: 'w.slide4', to: '/booked-walls', focus: '82%', height: '35%', gold: 1 },
  { key: 'advertisers', text: 'w.slide5', name: 'w.advertisers.title', to: '/advertisers', focus: '88%', gold: 1 },
];

function useSlides() {
  const { banner } = useContent();
  const t = useText();
  const picture = usePicture();
  return SLIDES.map(({ text, name, ...slide }) => {
    const title = slide.key === 'banner' ? [banner.line1, banner.line2, banner.highlight] : [t(`${text}.line1`), t(`${text}.line2`)];
    return {
      ...slide, ...(picture.chosen(slide.key) && { focus: '50%', height: undefined }), image: picture(slide.key, SITE_PICTURES), title, name: name ? t(name) : title.join(' '),
      label: t(`${text}.label`), text: t(`${text}.text`), button: slide.key === 'banner' ? banner.button : t(`${text}.button`),
    };
  });
}

const FEATURES = [BadgeCheck, Route, MapPin, MessageCircle];
const AUDIENCES = [{ icon: House, text: 'w.owners', to: '/register' }, { icon: Building2, text: 'w.brands', to: '/available-walls' }];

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
  const { ownerFaqs, testimonials, posts } = useContent();
  const t = useText();
  const picture = usePicture();
  const slides = useSlides();
  return (
    <>
      <Meta title="Mera Wall" description="Register your empty wall and earn from outdoor advertising, or find verified walls for your brand." />
      <h1 className="sr-only">Mera Wall: turn your empty wall into advertising space</h1>
      <HeroSlider slides={slides} />
      <Reveal as="ul" className="stagger grid grid-cols-4 border-b border-black/10 py-3 md:py-5">
        {FEATURES.map((Icon, i) => (
          <li key={i} className="flex flex-col items-center gap-1 border-black/10 px-1 text-center text-[10px] font-medium leading-tight [&:not(:first-child)]:border-l md:flex-row md:justify-center md:gap-2.5 md:text-sm"><Icon className="size-5 text-brand" strokeWidth={1.7} aria-hidden="true" />{t(`w.feature${i + 1}`)}</li>
        ))}
      </Reveal>
      <Container className="space-y-10 py-6 md:space-y-16 md:py-12">
        <Reveal as="div" className="stagger grid gap-3 md:grid-cols-2 md:gap-5">
          {AUDIENCES.map(({ icon: Icon, text, to }) => (
            <Card key={to} as={Link} to={to} className="group flex items-center gap-4 transition-transform duration-300 hover:-translate-y-1 p-4 md:p-5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-dark text-white"><Icon className="size-6" aria-hidden="true" /></span>
              <span><span className="block font-heading text-base font-semibold md:text-lg">{t(`${text}.title`)}</span><span className="block text-xs text-ink-soft md:text-[13px]">{t(`${text}.text`)}</span><span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand md:text-[13px]">{t(`${text}.button`)} <ArrowRight size={14} aria-hidden="true" /></span></span>
            </Card>
          ))}
        </Reveal>
        <WallsSection title={t('w.available.title')} list="available" to="/available-walls" />
        <Reveal className="space-y-3 md:space-y-4"><SectionTitle>{t('w.how.title')}</SectionTitle><Steps /></Reveal>
        <WallsSection title={t('w.booked.title')} list="booked" to="/booked-walls" />
        {testimonials.length > 0 && (
          <Reveal className="space-y-3 md:space-y-4">
            <SectionTitle>{t('w.home.testimonials')}</SectionTitle>
            <ul className="stagger grid gap-3 md:grid-cols-3 md:gap-5">{testimonials.slice(0, 6).map((t) => <Card as="li" key={t.name + t.text} className="p-4"><blockquote className="text-xs md:text-[13px]">{t.text}</blockquote><p className="mt-2 text-xs font-semibold text-brand-dark">{t.name}{t.place && <span className="font-normal text-ink-soft">, {t.place}</span>}</p></Card>)}</ul>
          </Reveal>
        )}
        {posts.length > 0 && (
          <Reveal className="space-y-3 md:space-y-4">
            <SectionTitle link={<Link to="/news" className="py-1">View All →</Link>}>{t('w.home.news')}</SectionTitle>
            <ul className="stagger grid gap-3 md:grid-cols-3 md:gap-5">{newestFirst(posts).slice(0, 3).map((p) => <Card as="li" key={p.id} className="p-4"><h3 className="text-[13px] font-semibold"><Link to={`/news#${p.id}`}>{p.title}</Link></h3><p className="text-[11px] text-brand">{formatDate(p.date)}</p><p className="mt-1 line-clamp-3 text-xs text-ink-soft">{p.text}</p></Card>)}</ul>
          </Reveal>
        )}
        <Reveal className="space-y-3 md:space-y-4"><SectionTitle link={<Link to="/faqs" className="py-1">All FAQs →</Link>}>{t('w.home.faqs')}</SectionTitle><Faqs items={ownerFaqs.slice(0, 3)} /></Reveal>
      </Container>
      <Reveal className="relative overflow-hidden bg-[#1c1614] px-4 py-12 text-center text-white md:py-20">
        <img src={picture('closing', SITE_PICTURES)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[75%_60%] md:object-[50%_58%]" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative">
          <h2 className="font-heading text-xl font-semibold md:text-[32px]"><Words text={t('w.closing.title')} /></h2>
          <span className="line mx-auto mt-2 block h-[3px] w-14 rounded-full bg-[#F2B04A]" aria-hidden="true" />
          <p className="mb-5 mt-3 text-xs text-white/90 md:text-sm">{t('w.closing.text')}</p>
          <Link to="/register" className={buttonClass('outline', 'border-white')}>{t('w.closing.button')}</Link>
        </div>
      </Reveal>
    </>
  );
}
