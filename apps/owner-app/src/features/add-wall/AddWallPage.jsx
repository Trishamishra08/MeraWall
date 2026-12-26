import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { WallForm, useContent, whatsappLink, PageHeader } from '@merawall/client';
import { Card, Skyline, WhatsAppIcon, buttonClass } from '@merawall/ui';

function Success({ lead }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <CheckCircle2 size={72} strokeWidth={1.5} className="text-[#3F8A1C]" aria-hidden="true" />
        <h1 className="mt-4 font-heading text-xl font-semibold">Wall registered</h1>
        <p className="mt-2 text-ink-soft">Our team will contact you soon.</p>
        <Card className="my-6 px-10 py-4"><p className="text-xs text-ink-soft">Your Lead ID</p><p className="text-xl font-bold text-brand">{lead.leadId}</p></Card>
        <Link to={`/walls/${lead.leadId}/tracking`} replace className={buttonClass('primary', 'w-full')}>Track request</Link>
        <Link to="/" replace className={buttonClass('ghost', 'mt-2 w-full')}>Go to home</Link>
      </main>
      <Skyline className="h-16 w-full" />
    </div>
  );
}

export function AddWallPage() {
  const { support } = useContent();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  if (lead) return <Success lead={lead} />;
  const help = (
    <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help registering my wall.')} target="_blank" rel="noreferrer" aria-label="Get help on WhatsApp" className="flex size-9 items-center justify-center rounded-full bg-cream-card text-brand"><WhatsAppIcon size={26} /></a>
  );
  return (
    <WallForm
      className="min-h-dvh"
      header={(back) => <PageHeader title="Register Your Wall" onBack={back} action={help} />}
      onExit={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true }))}
      onDone={setLead}
    />
  );
}
