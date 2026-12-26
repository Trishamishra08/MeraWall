import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { enquirySchema, fieldErrors } from '@merawall/shared';
import { api } from '@merawall/client';
import { Button, Card, TextInput } from '@merawall/ui';

const BLANK = { name: '', mobile: '', company: '', city: '', message: '' };

/** One form for advertisers (`type="ADVERTISER"`, optionally about one wall) and general contact. */
export function EnquiryForm({ type, wallId = '', title, message = '' }) {
  const [form, setForm] = useState({ ...BLANK, message });
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);

  const bind = (key) => ({
    value: form[key],
    error: errors[key],
    onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); },
  });

  async function submit(e) {
    e.preventDefault();
    const parsed = enquirySchema.safeParse({ ...form, type, wallId });
    setErrors(parsed.success ? {} : fieldErrors(parsed.error));
    setFailure('');
    if (!parsed.success) return;
    setBusy(true);
    try {
      setSent((await api('/public/enquiries', { method: 'POST', body: parsed.data })).enquiryId);
    } catch (err) {
      setErrors(err.fields ?? {});
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <Card role="status" className="flex flex-col items-center p-6 text-center">
        <CheckCircle2 size={48} strokeWidth={1.5} className="text-[#3F8A1C]" aria-hidden="true" />
        <h2 className="mt-2 font-heading text-xl font-semibold">Thank you</h2>
        <p className="mt-1 text-xs text-ink-soft md:text-sm">We have your message and will call you on +91 {form.mobile}.</p>
        <p className="mt-3 text-xs">Reference <strong className="text-base text-brand">{sent}</strong></p>
      </Card>
    );
  }
  return (
    <Card as="form" noValidate onSubmit={submit} className="space-y-3 p-4 md:p-6">
      <h2 className="font-heading text-lg font-semibold text-brand-dark md:text-xl">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextInput label="Your name" autoComplete="name" {...bind('name')} />
        <TextInput label="Mobile number" prefix="+91" type="tel" maxLength={10} autoComplete="tel-national" {...bind('mobile')} />
        {type === 'ADVERTISER' && <TextInput label="Company or brand (optional)" autoComplete="organization" {...bind('company')} />}
        {type === 'ADVERTISER' && !wallId && <TextInput label="City you want (optional)" {...bind('city')} />}
      </div>
      <TextInput label="Message" multiline rows={3} {...bind('message')} />
      {failure && <p role="alert" className="text-xs font-medium text-[#A3161A]">{failure}</p>}
      <Button type="submit" className="w-full" loading={busy}>Send</Button>
    </Card>
  );
}
