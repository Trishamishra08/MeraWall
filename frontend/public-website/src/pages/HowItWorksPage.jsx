import { Link } from 'react-router-dom';
import { Card, buttonClass } from '@merawall/ui';
import { Steps } from '../components/Steps.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

const ADVERTISER = [
  ['Choose a wall', 'Look through verified walls by city, type and size.'],
  ['Send an enquiry', 'Tell us about your advertisement. Our team calls you with the price and dates.'],
  ['Go live', 'Once the wall is booked, your banner or painting goes up.'],
];

export function HowItWorksPage() {
  return (
    <Page title="How It Works" text="From an empty wall to monthly earnings, step by step.">
      <Reveal className="space-y-3 md:space-y-5"><SectionTitle>For Wall Owners</SectionTitle><Steps /><p className="text-center"><Link to="/register" className={buttonClass()}>Register Your Wall</Link></p></Reveal>
      <Reveal className="space-y-3 md:space-y-5">
        <SectionTitle>For Advertisers</SectionTitle>
        <ol className="stagger grid gap-2.5 md:grid-cols-3 md:gap-5">{ADVERTISER.map(([t, d], i) => <Card as="li" key={t} className="p-4 md:p-6"><h3 className="text-[13px] font-semibold md:text-base">{i + 1}. {t}</h3><p className="mt-1 text-[11px] text-ink-soft md:text-sm">{d}</p></Card>)}</ol>
        <p className="text-center"><Link to="/available-walls" className={buttonClass('outline')}>See Available Walls</Link></p>
      </Reveal>
    </Page>
  );
}
