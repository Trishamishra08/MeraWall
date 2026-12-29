import { useEffect } from 'react';
import { BadgeCheck, MapPin, Paintbrush } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { links, useContent, useText } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';
import { EnquiryForm } from '../components/EnquiryForm.jsx';
import { Faqs } from '../components/Faqs.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

const REASONS = [BadgeCheck, MapPin, Paintbrush];

export function AdvertisersPage() {
  const { advertiserFaqs } = useContent();
  const t = useText();
  const { hash } = useLocation();
  // After the page's own scroll to top.
  useEffect(() => {
    if (hash !== '#enquiry') return undefined;
    const timer = setTimeout(() => document.getElementById('enquiry')?.scrollIntoView(), 50);
    return () => clearTimeout(timer);
  }, [hash]);
  return (
    <Page title={t('w.advertisers.title')} text={t('w.advertisers.text')}>
      <Reveal as="ul" className="stagger grid gap-2.5 md:grid-cols-3 md:gap-5">{REASONS.map((Icon, i) => <Card as="li" key={i} className="flex gap-3 p-4 md:flex-col md:p-6"><Icon className="size-6 shrink-0 text-brand" aria-hidden="true" /><div><h2 className="text-[13px] font-semibold md:text-base">{t(`w.reason${i + 1}.title`)}</h2><p className="mt-0.5 text-[11px] text-ink-soft md:text-sm">{t(`w.reason${i + 1}.text`)}</p></div></Card>)}</Reveal>
      <p className="flex flex-wrap justify-center gap-3"><Link to="/available-walls" className={buttonClass()}>{t('w.brands.button')}</Link><a href={links.advertiserApp()} className={buttonClass('outline')}>Open Advertiser App</a></p>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div id="enquiry" className="scroll-mt-28"><EnquiryForm type="ADVERTISER" title={t('w.advertisers.form')} /></div>
        <Reveal className="space-y-3"><SectionTitle>Advertiser FAQs</SectionTitle><Faqs items={advertiserFaqs} /></Reveal>
      </div>
    </Page>
  );
}
