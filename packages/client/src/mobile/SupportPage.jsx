import { ChevronDown, Phone } from 'lucide-react';
import { Card, SectionHeading, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { useContent } from '../content.jsx';
import { whatsappLink } from '../lib/format.js';
import { PageHeader } from './PageHeader.jsx';

export function SupportPage({ text }) {
  const { support, faqs } = useContent();
  return (
    <>
      <PageHeader title="Support" back="/" />
      <div className="space-y-4 px-4 pt-3">
        <Card className="space-y-3 p-3">
          <p className="text-xs text-ink-soft">{text}</p>
          <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help.')} target="_blank" rel="noreferrer" className={buttonClass('primary', 'w-full')}><WhatsAppIcon /> Chat on WhatsApp</a>
          <a href={`tel:+91${support.phone}`} className={buttonClass('outline', 'w-full')}><Phone size={19} aria-hidden="true" /> Call {support.phone}</a>
        </Card>
        {faqs.length > 0 && (
          <section className="space-y-3">
            <SectionHeading>FAQs</SectionHeading>
            {faqs.map((f) => (
              <Card as="details" key={f.q} className="group px-4">
                <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 py-3 text-[13px] font-semibold">{f.q}<ChevronDown size={18} className="shrink-0 text-brand group-open:rotate-180" aria-hidden="true" /></summary>
                <p className="pb-4 text-xs text-ink-soft">{f.a}</p>
              </Card>
            ))}
          </section>
        )}
      </div>
    </>
  );
}
