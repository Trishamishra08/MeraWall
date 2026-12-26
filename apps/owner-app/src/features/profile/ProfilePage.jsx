import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { fieldErrors, updateOwnerSchema } from '@merawall/shared';
import { Button, Card, TextInput } from '@merawall/ui';
import { api, useSession, PageHeader } from '@merawall/client';

export function ProfilePage() {
  const { owner, refresh, signOut } = useSession();
  const [form, setForm] = useState({ name: owner.name, whatsapp: owner.whatsapp, city: owner.city });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (key) => ({
    value: form[key],
    error: errors[key],
    onChange: (e) => { setForm({ ...form, [key]: e.target.value }); setMessage(''); },
  });

  async function save(e) {
    e.preventDefault();
    const parsed = updateOwnerSchema.safeParse(form);
    setErrors(parsed.success ? {} : fieldErrors(parsed.error));
    if (!parsed.success) return;
    setBusy(true);
    try {
      await api('/owner/profile', { method: 'PUT', body: parsed.data });
      await refresh();
      setMessage('Profile saved');
    } catch (err) {
      setErrors(err.fields);
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Profile" />
      <div className="space-y-4 px-4 pt-3">
        <Card as="form" noValidate onSubmit={save} className="space-y-4 p-3">
          <TextInput label="Mobile number" prefix="+91" value={owner.mobile} disabled hint="This is your sign-in number" />
          <TextInput label="Full name" autoComplete="name" {...bind('name')} />
          <TextInput label="WhatsApp number" prefix="+91" type="tel" maxLength={10} {...bind('whatsapp')} />
          <TextInput label="City" autoComplete="address-level2" {...bind('city')} />
          <p role="status" className="text-xs font-medium empty:hidden">{message}</p>
          <Button type="submit" className="w-full" loading={busy}>Save</Button>
        </Card>
        <Button variant="outline" className="w-full" onClick={signOut}><LogOut size={18} aria-hidden="true" /> Sign out</Button>
      </div>
    </>
  );
}
