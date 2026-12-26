import { useContent } from '@merawall/client';
import { SectionHeading } from '@merawall/ui';
import { Faqs } from '../components/Faqs.jsx';
import { Page } from '../layout/Page.jsx';

export function FaqsPage() {
  const { ownerFaqs, advertiserFaqs } = useContent();
  return (
    <Page title="FAQs" text="Answers for wall owners and advertisers.">
      <div className="grid gap-7 md:grid-cols-2 md:gap-10">
        <section className="space-y-3"><SectionHeading>Wall Owners</SectionHeading><Faqs items={ownerFaqs} /></section>
        <section className="space-y-3"><SectionHeading>Advertisers</SectionHeading><Faqs items={advertiserFaqs} /></section>
      </div>
    </Page>
  );
}
