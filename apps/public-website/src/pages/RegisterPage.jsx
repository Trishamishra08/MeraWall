import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { links, OtpForm, WallForm, useContent, useSession, whatsappLink } from '@merawall/client';
import { Card, ErrorState, Spinner, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { Page } from '../layout/Page.jsx';

function Done({ lead, onAnother }) {
  return (
    <Card role="status" className="mx-auto flex max-w-lg flex-col items-center p-6 text-center md:p-10">
      <CheckCircle2 size={60} strokeWidth={1.5} className="text-[#3F8A1C]" aria-hidden="true" />
      <h2 className="mt-3 font-heading text-2xl font-semibold">Wall registered</h2>
      <p className="mt-1 text-xs text-ink-soft md:text-sm">Our team will contact you soon.</p>
      <p className="my-5 rounded-xl bg-cream-deep px-10 py-3 text-xs text-ink-soft">Your Lead ID<span className="block text-2xl font-bold text-brand">{lead.leadId}</span></p>
      <a href={links.ownerApp(`walls/${lead.leadId}`)} className={buttonClass('primary', 'w-full')}>Track in Owner App</a>
      <p className="mt-2 text-[11px] text-ink-soft">Sign in there with the same mobile number, +91 {lead.contact.mobile}.</p>
      <button type="button" onClick={onAnother} className={buttonClass('ghost', 'mt-2 w-full')}>Register another wall</button>
    </Card>
  );
}

export function RegisterPage() {
  const { status, error, refresh, owner, signOut } = useSession();
  const { support } = useContent();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);

  let body;
  if (lead) body = <Done lead={lead} onAnother={() => setLead(null)} />;
  else if (status === 'loading') body = <Spinner />;
  else if (status === 'error') body = <ErrorState message={error.message} onRetry={refresh} />;
  else if (status === 'signedOut') {
    body = (
      <Card className="mx-auto max-w-md p-5 md:p-8">
        <OtpForm>
          {(sent, mobile) => (
            <>
              <h2 className="text-center font-heading text-xl font-semibold text-brand-dark">{sent ? 'Enter the OTP' : 'First, confirm your mobile number'}</h2>
              <p className="mb-5 mt-1 text-center text-xs text-ink-soft">{sent ? `We sent a 6-digit code to +91 ${mobile}.` : 'We use it to contact you and to show your request in the Owner App.'}</p>
            </>
          )}
        </OtpForm>
      </Card>
    );
  } else {
    body = (
      <div className="mx-auto max-w-2xl">
        <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
          <span>Signed in as <strong className="text-ink">+91 {owner.mobile}</strong></span>
          <button type="button" onClick={signOut} className="min-h-9 font-semibold text-brand">Use another number</button>
        </p>
        <Card>
          <WallForm
            header={(back) => <button type="button" onClick={back} className="flex min-h-10 w-fit items-center gap-1.5 px-4 pt-2 text-xs font-medium text-brand"><ArrowLeft size={15} aria-hidden="true" />Back</button>}
            onExit={() => navigate('/')}
            onDone={setLead}
          />
        </Card>
      </div>
    );
  }
  return (
    <Page title="Register Your Wall" text="Tell us about your wall, add photos and its location. You get a Lead ID straight away.">
      <div>
        {body}
        {!lead && <p className="mt-5 text-center"><a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help registering my wall.')} target="_blank" rel="noreferrer" className={buttonClass('ghost')}><WhatsAppIcon size={18} /> Need help? Chat on WhatsApp</a></p>}
      </div>
    </Page>
  );
}
