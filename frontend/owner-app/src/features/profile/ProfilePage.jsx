import { useState } from 'react';
import { Camera, LogOut, MapPin, Trash2 } from 'lucide-react';
import { fieldErrors, updateOwnerSchema } from '@merawall/shared';
import { Button, Card, Field, TextInput, buttonClass } from '@merawall/ui';
import { LocationSheet, PageHeader, api, mediaUrl, toPhotoData, useAction, useSession } from '@merawall/client';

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
  const [form, setForm] = useState({ name: owner.name, whatsapp: owner.whatsapp, city: owner.city, location: owner.location ?? null });
  const [choosing, setChoosing] = useState(false);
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
          <Field label="Location" error={errors.city}>
            {(aria) => (
              <button {...aria} type="button" aria-haspopup="dialog" onClick={() => setChoosing(true)} className="flex min-h-10 w-full items-center gap-2 rounded-xl border border-cream-line bg-white px-3 py-2 text-left text-[16px]">
                <MapPin size={18} className="shrink-0 text-brand" aria-hidden="true" />
                <span className={`min-w-0 flex-1 truncate ${form.city ? '' : 'text-[13px] text-ink-soft'}`}>{form.city || 'Choose your location'}</span>
                <span className="shrink-0 text-xs font-semibold text-brand">{form.city ? 'Change' : 'Open map'}</span>
              </button>
            )}
          </Field>
          <p role="status" className="text-xs font-medium empty:hidden">{message}</p>
          <Button type="submit" className="w-full" loading={busy}>Save</Button>
        </Card>
        <Button variant="outline" className="w-full" onClick={signOut}><LogOut size={18} aria-hidden="true" /> Sign out</Button>
        {choosing && <LocationSheet city={form.city} location={form.location} onClose={() => setChoosing(false)} onDone={(place) => { setForm({ ...form, ...place }); setMessage('Press Save to keep the new location'); setChoosing(false); }} />}
      </div>
    </>
  );
}
