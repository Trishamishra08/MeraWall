import { useEffect } from 'react';
import { BadgeCheck, MapPin, Paintbrush } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { links, useContent } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';
import { EnquiryForm } from '../components/EnquiryForm.jsx';
import { Faqs } from '../components/Faqs.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

const REASONS = [
  { icon: BadgeCheck, title: 'Verified walls', text: 'Photos, location and ownership are checked before a wall is listed.' },
  { icon: MapPin, title: 'Local reach', text: 'Walls on main roads, highways and markets, city by city.' },
  { icon: Paintbrush, title: 'Banner or painting', text: 'Pick the kind of advertisement that suits your brand.' },
];

export function AdvertisersPage() {
  const { advertiserFaqs } = useContent();
  const { hash } = useLocation();
  // After the page's own scroll to top.
  useEffect(() => {
    if (hash !== '#enquiry') return undefined;
    const timer = setTimeout(() => document.getElementById('enquiry')?.scrollIntoView(), 50);
    return () => clearTimeout(timer);
  }, [hash]);
  return (
    <Page title="For Advertisers" text="Put your brand on verified walls where your customers pass every day.">
      <Reveal as="ul" className="stagger grid gap-2.5 md:grid-cols-3 md:gap-5">{REASONS.map(({ icon: Icon, title, text }) => <Card as="li" key={title} className="flex gap-3 p-4 md:flex-col md:p-6"><Icon className="size-6 shrink-0 text-brand" aria-hidden="true" /><div><h2 className="text-[13px] font-semibold md:text-base">{title}</h2><p className="mt-0.5 text-[11px] text-ink-soft md:text-sm">{text}</p></div></Card>)}</Reveal>
      <p className="flex flex-wrap justify-center gap-3"><Link to="/available-walls" className={buttonClass()}>See Available Walls</Link><a href={links.advertiserApp()} className={buttonClass('outline')}>Open Advertiser App</a></p>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div id="enquiry" className="scroll-mt-28"><EnquiryForm type="ADVERTISER" title="Tell us what you need" /></div>
        <Reveal className="space-y-3"><SectionTitle>Advertiser FAQs</SectionTitle><Faqs items={advertiserFaqs} /></Reveal>
      </div>
    </Page>
  );
}
