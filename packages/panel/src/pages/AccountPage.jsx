import { useState } from 'react';
import { accountSchema } from '@merawall/shared';
import { send, useForm, useSession } from '@merawall/client';
import { Button, TextInput } from '@merawall/ui';
import { Page, Panel, Problem } from '../ui/parts.jsx';

/** Every staff member changes the own details here. Role and branch are given on the Staff page. */
export function AccountPage() {
  const { user, refresh } = useSession();
  const f = useForm({ name: user.name, email: user.email, mobile: user.mobile, newPassword: '', currentPassword: '' }, accountSchema);
  const [saved, setSaved] = useState(false);
  const bind = (key) => ({ ...f.bind(key), onChange: (e) => { setSaved(false); f.set({ [key]: e.target.value }); } });
  const signInChanges = Boolean(f.values.newPassword) || f.values.email.trim().toLowerCase() !== user.email;
  return (
    <Page title="My Account" text="Your own name, sign-in email and password.">
      <form noValidate className="max-w-xl space-y-4" onSubmit={f.submit(async (v) => {
        const next = await send('/profile', v, 'PUT');
        f.set({ name: next.name, email: next.email, mobile: next.mobile, newPassword: '', currentPassword: '' });
        await refresh();
        setSaved(true);
      })}>
        <Panel title="Details"><div className="space-y-3">
          <TextInput label="Name" autoComplete="name" {...bind('name')} />
          <TextInput label="Mobile number (optional)" prefix="+91" type="tel" {...bind('mobile')} />
        </div></Panel>
        <Panel title="Sign-in"><div className="space-y-3">
          <TextInput label="Email" type="email" autoComplete="username" {...bind('email')} />
          <TextInput label="New password (optional)" type="password" autoComplete="new-password" {...bind('newPassword')} hint="At least 8 characters. Leave empty to keep the present one." />
          {signInChanges && <TextInput label="Current password" type="password" autoComplete="current-password" {...bind('currentPassword')} hint="Needed to change your email or password. Your other devices are signed out." />}
        </div></Panel>
        <Problem>{f.error}</Problem>
        <Button type="submit" loading={f.busy}>Save changes</Button>
        <p role="status" className="text-xs font-medium text-[#2C5A12]">{saved && 'Your account is saved'}</p>
      </form>
    </Page>
  );
}
