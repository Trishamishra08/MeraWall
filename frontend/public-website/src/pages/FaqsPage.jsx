import { useContent, useText } from '@merawall/client';
import { Faqs } from '../components/Faqs.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { SectionTitle } from '../components/SectionTitle.jsx';
import { Page } from '../layout/Page.jsx';

export function FaqsPage() {
  const { ownerFaqs, advertiserFaqs } = useContent();
  const t = useText();
  return (
    <Page title={t('w.faqs.title')} text={t('w.faqs.text')}>
      <div className="grid gap-7 md:grid-cols-2 md:gap-10">
        <Reveal className="space-y-3"><SectionTitle>Wall Owners</SectionTitle><Faqs items={ownerFaqs} /></Reveal>
        <Reveal className="space-y-3"><SectionTitle>Advertisers</SectionTitle><Faqs items={advertiserFaqs} /></Reveal>
      </div>
    </Page>
  );
}
