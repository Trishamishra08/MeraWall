import { Phone } from 'lucide-react';
import { Card, SectionHeading, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { PolicyLinks } from '../PolicyLinks.jsx';
import { useContent, useText } from '../content.jsx';
import { whatsappLink } from '../lib/format.js';
import { Faqs } from './HomeSections.jsx';
import { PageHeader } from './PageHeader.jsx';

/** `text`: the key of the line at the top. */
export function SupportPage({ text }) {
  const t = useText();
  const { support, faqs } = useContent();
  return (
    <>
      <PageHeader title="Support" back="/" />
      <div className="space-y-4 px-4 pt-3">
        <Card className="space-y-3 p-3">
          <p className="text-xs text-ink-soft">{t(text)}</p>
          <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help.')} target="_blank" rel="noreferrer" className={buttonClass('primary', 'w-full')}><WhatsAppIcon /> Chat on WhatsApp</a>
          <a href={`tel:+91${support.phone}`} className={buttonClass('outline', 'w-full')}><Phone size={19} aria-hidden="true" /> Call {support.phone}</a>
        </Card>
        {faqs.length > 0 && (
          <section className="space-y-3">
            <SectionHeading>FAQs</SectionHeading>
            <Faqs items={faqs} />
          </section>
        )}
        <PolicyLinks />
      </div>
    </>
  );
}
