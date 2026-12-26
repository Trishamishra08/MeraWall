import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { AD_MEDIUM_OPTIONS, FACING_OPTIONS, OWNERSHIP_OPTIONS, RENT_PERIOD_OPTIONS, WALL_TYPE_OPTIONS, agreementSchema, editLeadSchema, monthlyRent, visitSchema } from '@merawall/shared';
import { currentLocation, send, useForm } from '@merawall/client';
import { Button, TextInput } from '@merawall/ui';
import { Check, PhotoInput, Problem, Select } from '../ui/parts.jsx';

const today = () => new Date().toLocaleDateString('en-CA');

export function VisitForm({ lead, onDone }) {
  const f = useForm({ photosOk: false, locationOk: false, ownershipOk: false, lengthFt: lead.size.lengthFt, heightFt: lead.size.heightFt, note: '', location: null, photos: [] }, visitSchema);
  const [gps, setGps] = useState('');
  async function locate() {
    setGps('Finding your location...');
    try {
      const { lat, lng } = await currentLocation();
      f.set({ location: { lat: Number(lat), lng: Number(lng) } });
      setGps('Location added');
    } catch (err) {
      setGps(err.message);
    }
  }
  return (
    <form noValidate className="space-y-3.5" onSubmit={f.submit(async (v) => onDone(await send(`/leads/${lead.leadId}/visit`, v)))}>
      <fieldset><legend className="text-xs font-medium">Tick what you have checked</legend>
        <Check label="The photos show this wall" checked={f.values.photosOk} onChange={(photosOk) => f.set({ photosOk })} />
        <Check label="The address and location are right" checked={f.values.locationOk} onChange={(locationOk) => f.set({ locationOk })} />
        <Check label="I have seen ownership papers" checked={f.values.ownershipOk} onChange={(ownershipOk) => f.set({ ownershipOk })} />
      </fieldset>
      <div className="grid grid-cols-2 gap-3"><TextInput label="Measured length (feet)" inputMode="decimal" {...f.bind('lengthFt')} /><TextInput label="Measured height (feet)" inputMode="decimal" {...f.bind('heightFt')} /></div>
      <PhotoInput label="Photos from the visit (1 to 3)" max={3} photos={f.values.photos} onChange={(photos) => f.set({ photos })} error={f.errors.photos} />
      <div><Button variant="outline" className="w-full" onClick={locate}><LocateFixed size={16} aria-hidden="true" />{f.values.location ? 'Update my location' : 'Add my location'}</Button><p role="status" className="mt-1 text-[11px] text-ink-soft">{gps || 'Stand near the wall. This proves the visit.'}</p></div>
      <TextInput label="Visit note" multiline rows={2} {...f.bind('note')} />
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Send report</Button>
    </form>
  );
}

export function AgreementForm({ lead, onDone }) {
  const f = useForm({ rentPerMonth: monthlyRent(lead.rent), startDate: today(), months: 12 }, agreementSchema);
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (agreement) => onDone(await send(`/leads/${lead.leadId}/status`, { status: 'AVAILABLE', agreement })))}>
      <TextInput label="Agreed rent per month" prefix="₹" inputMode="numeric" {...f.bind('rentPerMonth')} hint="Paid to the owner while an advertisement is live" />
      <div className="grid grid-cols-2 gap-3"><TextInput label="Starts on" type="date" {...f.bind('startDate')} /><TextInput label="Months" inputMode="numeric" {...f.bind('months')} /></div>
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Make wall available</Button>
    </form>
  );
}

export function EditLead({ lead, onDone }) {
  const { address: a, size, rent, contact } = lead;
  const f = useForm({
    ownerName: contact.name, whatsapp: contact.whatsapp, address: a.line, city: a.city, district: a.district, state: a.state, pincode: a.pincode, wallType: lead.wallType, adMedium: lead.adMedium,
    ownership: lead.ownership, facing: lead.facing, lengthFt: size.lengthFt, heightFt: size.heightFt, areaSqFt: size.areaSqFt, rentAmount: rent.amount, rentPeriod: rent.period,
  }, editLeadSchema);
  /** The area follows the size as long as it covers the whole wall. */
  const side = (key) => ({
    ...f.bind(key),
    onChange: (e) => {
      const next = { ...f.values, [key]: e.target.value };
      const whole = (v) => Math.round(Number(v.lengthFt) * Number(v.heightFt));
      f.set({ [key]: e.target.value, ...(Number(f.values.areaSqFt) === whole(f.values) && whole(next) ? { areaSqFt: whole(next) } : {}) });
    },
  });
  const pick = (key, label, options) => <Select label={label} options={options} value={f.values[key]} error={f.errors[key]} onChange={(e) => f.set({ [key]: e.target.value })} />;
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (v) => onDone(await send(`/leads/${lead.leadId}`, v, 'PUT')))}>
      <TextInput label="Owner name" {...f.bind('ownerName')} />
      <TextInput label="WhatsApp number" prefix="+91" maxLength={10} {...f.bind('whatsapp')} />
      <TextInput label="Address" multiline rows={2} {...f.bind('address')} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="City" {...f.bind('city')} /><TextInput label="District" {...f.bind('district')} /><TextInput label="State" {...f.bind('state')} /><TextInput label="PIN code" maxLength={6} {...f.bind('pincode')} />
        {pick('wallType', 'Wall type', WALL_TYPE_OPTIONS)}{pick('adMedium', 'Suitable for', AD_MEDIUM_OPTIONS)}{pick('ownership', 'Ownership', OWNERSHIP_OPTIONS)}{pick('facing', 'Facing', FACING_OPTIONS)}
        <TextInput label="Length (feet)" {...side('lengthFt')} /><TextInput label="Height (feet)" {...side('heightFt')} /><TextInput label="Area (sq ft)" {...f.bind('areaSqFt')} /><TextInput label="Expected rent" prefix="₹" {...f.bind('rentAmount')} />
        {pick('rentPeriod', 'Rent is', RENT_PERIOD_OPTIONS)}
      </div>
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Save changes</Button>
    </form>
  );
}
