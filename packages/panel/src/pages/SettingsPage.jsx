import { useState } from 'react';
import { settingsSchema } from '@merawall/shared';
import { send, useApi, useForm } from '@merawall/client';
import { Button, TextInput } from '@merawall/ui';
import { Check, Loaded, Page, Panel, Problem } from '../ui/parts.jsx';

function SettingsForm({ initial }) {
  const f = useForm(initial, settingsSchema);
  const [saved, setSaved] = useState(false);
  const change = (patch) => { setSaved(false); f.set(patch); };
  const number = (key) => ({ ...f.bind(key), onChange: (e) => change({ [key]: e.target.value }), inputMode: 'numeric' });
  const check = (key) => ({ checked: f.values[key], onChange: (v) => change({ [key]: v }) });
  return (
    <form noValidate className="max-w-xl space-y-4" onSubmit={f.submit(async (v) => { await send('/settings', v, 'PUT'); setSaved(true); })}>
      <Panel title="Pricing"><TextInput label="Margin added to the owner's rent (%)" {...number('markupPercent')} hint="Used to suggest a price. Staff can change each price." /></Panel>
      <Panel title="Bookings">
        <div className="space-y-3"><TextInput label="Shortest booking (months)" {...number('minBookingMonths')} />
          <Check label="Advertiser must pay before the advertisement goes up" {...check('paymentBeforePosting')} />
          <Check label="Accept new booking requests" hint="Switch off to pause requests from the Advertiser App." {...check('bookingOpen')} /></div>
      </Panel>
      <Panel title="Wall registration"><Check label="Accept new walls" hint="Switch off to pause registration on the website and in the Owner App." {...check('registrationOpen')} /></Panel>
      <Problem>{f.error}</Problem>
      <Button type="submit" loading={f.busy}>Save settings</Button>
      <p role="status" className="text-xs font-medium text-[#2C5A12]">{saved && 'Settings saved'}</p>
    </form>
  );
}

export function SettingsPage() {
  const settings = useApi('~/settings');
  return <Page title="Settings" text="These apply to every branch."><Loaded from={settings}>{(d) => <SettingsForm initial={d} />}</Loaded></Page>;
}
