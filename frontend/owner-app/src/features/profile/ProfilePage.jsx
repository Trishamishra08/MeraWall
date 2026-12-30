import { useState } from 'react';
import { Camera, LogOut, Trash2 } from 'lucide-react';
import { fieldErrors, updateOwnerSchema } from '@merawall/shared';
import { Button, Card, TextInput, buttonClass } from '@merawall/ui';
import { PageHeader, api, mediaUrl, toPhotoData, useAction, useSession } from '@merawall/client';

/** Saved as soon as it is chosen, apart from the form below. */
function ProfilePhoto() {
  const { owner, refresh } = useSession();
  const { busy, error, run } = useAction();
  const save = (make) => run(async () => { await api('/owner/profile/photo', { method: 'PUT', body: { photo: await make() } }); await refresh(); });
  function pick(e) {
    const [file] = e.target.files;
    e.target.value = '';
    if (file) save(() => toPhotoData(file, 512));
  }
  return (
    <Card className="flex items-center gap-4 p-3">
      {owner.photo
        ? <img src={mediaUrl(owner.photo)} alt="Your profile" className="size-20 shrink-0 rounded-full border border-cream-line object-cover" />
        : <span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full bg-brand-tint font-heading text-3xl font-semibold text-brand">{(owner.name || 'W').trim()[0].toUpperCase()}</span>}
      <div className="min-w-0 space-y-1.5">
        <p className="text-[13px] font-medium">Profile photo</p>
        <div className="flex flex-wrap gap-2">
          <label aria-busy={busy} className={buttonClass('outline', `!min-h-9 !px-3 text-xs cursor-pointer focus-within:ring-2 focus-within:ring-brand ${busy ? 'pointer-events-none opacity-60' : ''}`)}>
            <input type="file" accept="image/*" disabled={busy} onChange={pick} className="sr-only" /><Camera size={15} aria-hidden="true" />{busy ? 'Saving...' : owner.photo ? 'Change photo' : 'Add photo'}
          </label>
          {owner.photo && !busy && <Button variant="ghost" className="!min-h-9 !px-2 text-xs" onClick={() => save(() => '')}><Trash2 size={14} aria-hidden="true" />Remove</Button>}
        </div>
        {error && <p role="alert" className="text-xs font-medium text-[#A3161A]">{error}</p>}
      </div>
    </Card>
  );
}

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
        <ProfilePhoto />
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
