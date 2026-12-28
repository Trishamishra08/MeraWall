import { BadgeCheck, Paintbrush, RectangleHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

const ICONS = [Paintbrush, RectangleHorizontal, BadgeCheck];

export function AboutPage() {
  const { about, services } = useContent();
  return (
    <Page title="About Us" text={about.intro}>
      <div className="max-w-3xl space-y-3 text-[13px] leading-relaxed md:text-base">{about.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
      <Reveal className="space-y-3 md:space-y-5">
        <SectionTitle>Our Services</SectionTitle>
        <ul className="stagger grid gap-3 md:grid-cols-3 md:gap-5">
          {services.map((s, i) => { const Icon = ICONS[i % ICONS.length]; return <Card as="li" key={s.title} className="p-4 md:p-6"><Icon className="mb-2 size-6 text-brand" aria-hidden="true" /><h3 className="text-sm font-semibold md:text-base">{s.title}</h3><p className="mt-1 text-xs text-ink-soft md:text-sm">{s.text}</p></Card>; })}
        </ul>
      </Reveal>
      <div className="flex flex-wrap gap-2"><Link to="/register" className={buttonClass()}>Register Your Wall</Link><Link to="/available-walls" className={buttonClass('outline')}>See Available Walls</Link></div>
    </Page>
  );
}
