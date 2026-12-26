import { Phone } from 'lucide-react';
import { useContent, whatsappLink } from '@merawall/client';
import { Card, WhatsAppIcon } from '@merawall/ui';
import { EnquiryForm } from '../components/EnquiryForm.jsx';
import { Page } from '../layout/Page.jsx';

export function ContactPage() {
  const { support } = useContent();
  const ways = [
    { icon: <Phone size={20} aria-hidden="true" />, label: 'Call us', value: support.phone, href: `tel:+91${support.phone}` },
    { icon: <WhatsAppIcon size={22} />, label: 'WhatsApp', value: support.whatsapp, href: whatsappLink(support.whatsapp, 'Hello Mera Wall') },
  ];
  return (
    <Page title="Contact Us" text="Questions about a wall, a request or an advertisement? We are happy to help.">
      <div className="grid gap-5 md:grid-cols-[1fr_1.6fr] md:gap-8">
        <div className="space-y-3">{ways.map((w) => <Card key={w.label} as="a" href={w.href} {...(w.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })} className="flex items-center gap-3 p-4"><span className="flex size-11 items-center justify-center rounded-full bg-brand-tint text-brand">{w.icon}</span><span><span className="block text-xs text-ink-soft">{w.label}</span><span className="block text-[15px] font-semibold">{w.value}</span></span></Card>)}</div>
        <EnquiryForm type="CONTACT" title="Send a message" />
      </div>
    </Page>
  );
}
