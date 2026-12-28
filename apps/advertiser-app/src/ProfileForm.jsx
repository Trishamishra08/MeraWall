import { advertiserProfileSchema } from '@merawall/shared';
import { send, useForm, useSession } from '@merawall/client';
import { Button, Card, TextInput } from '@merawall/ui';

export function ProfileForm({ button, onSaved }) {
  const { user, refresh } = useSession();
  const f = useForm({ company: user.company, name: user.name, whatsapp: user.whatsapp, city: user.city, gstin: user.gstin }, advertiserProfileSchema);
  return (
    <Card as="form" noValidate onSubmit={f.submit(async (v) => { await send('/profile', v, 'PUT'); await refresh(); onSaved?.(); })} className="space-y-4 !rounded-2xl p-4">
      <TextInput label="Mobile number" prefix="+91" value={user.mobile} disabled hint="This is your sign-in number" />
      <TextInput label="Company or brand" autoComplete="organization" {...f.bind('company')} />
      <TextInput label="Contact person" autoComplete="name" {...f.bind('name')} />
      <TextInput label="WhatsApp number" prefix="+91" type="tel" maxLength={10} {...f.bind('whatsapp')} />
      <TextInput label="City" autoComplete="address-level2" {...f.bind('city')} />
      <TextInput label="GSTIN (optional)" maxLength={15} {...f.bind('gstin')} />
      {f.error && <p role="alert" className="text-xs font-medium text-[#A3161A]">{f.error}</p>}
      <Button type="submit" className="w-full" loading={f.busy}>{button}</Button>
    </Card>
  );
}
