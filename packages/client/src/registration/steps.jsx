import { useState } from 'react';
import { ExternalLink, LocateFixed } from 'lucide-react';
import {
  AD_MEDIUMS, AD_MEDIUM_OPTIONS, FACINGS, FACING_OPTIONS, OWNERSHIPS, OWNERSHIP_OPTIONS, PHOTO_SLOTS, RENT_PERIOD_OPTIONS,
  WALL_TYPES, WALL_TYPE_OPTIONS,
} from '@merawall/shared';
import { Button, Card, ChoiceGroup, TextInput } from '@merawall/ui';
import { useContent } from '../content.jsx';
import { formatRent, formatSize, mapsLink } from '../lib/format.js';
import { currentLocation } from '../lib/location.js';
import { MediaPicker } from './MediaPicker.jsx';

/** Every step gets { form, errors, set(patch), files, pick(slot, file) }. */
const bind = ({ form, errors, set }, key) => ({ name: key, value: form[key], error: errors[key], onChange: (e) => set({ [key]: e.target.value }) });
const bindChoice = ({ form, errors, set }, key) => ({ name: key, value: form[key], error: errors[key], onChange: (value) => set({ [key]: value }) });

export function OwnerStep(p) {
  return (
    <>
      <TextInput label="Owner name" autoComplete="name" {...bind(p, 'ownerName')} />
      <TextInput label="WhatsApp number" prefix="+91" type="tel" maxLength={10} {...bind(p, 'whatsapp')} />
      <TextInput label="Full address of the wall" multiline rows={2} {...bind(p, 'address')} />
      <datalist id="merawall-cities">{useContent().cities.map((c) => <option key={c} value={c} />)}</datalist>
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="City" list="merawall-cities" {...bind(p, 'city')} />
        <TextInput label="District" {...bind(p, 'district')} />
        <TextInput label="State" {...bind(p, 'state')} />
        <TextInput label="PIN code" inputMode="numeric" maxLength={6} {...bind(p, 'pincode')} />
      </div>
    </>
  );
}

export function WallStep(p) {
  const { form, set } = p;
  // Area follows length × height until the owner types a smaller one.
  const resize = (key) => (e) => {
    const next = { ...form, [key]: e.target.value };
    const area = (f) => (Number(f.lengthFt) * Number(f.heightFt) || '').toString();
    const untouched = !form.areaSqFt || form.areaSqFt === area(form);
    set({ [key]: e.target.value, ...(untouched && { areaSqFt: area(next) }) });
  };
  const number = { inputMode: 'decimal' };
  return (
    <>
      <ChoiceGroup label="Wall type" options={WALL_TYPE_OPTIONS} {...bindChoice(p, 'wallType')} />
      <ChoiceGroup label="Suitable for" options={AD_MEDIUM_OPTIONS} {...bindChoice(p, 'adMedium')} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Length (feet)" {...number} {...bind(p, 'lengthFt')} onChange={resize('lengthFt')} />
        <TextInput label="Height (feet)" {...number} {...bind(p, 'heightFt')} onChange={resize('heightFt')} />
      </div>
      <TextInput label="Available advertising area (sq ft)" {...number} {...bind(p, 'areaSqFt')} hint="Reduce this if windows or doors take up space" />
      <ChoiceGroup label="Wall ownership" options={OWNERSHIP_OPTIONS} {...bindChoice(p, 'ownership')} />
      <ChoiceGroup label="Wall facing" options={FACING_OPTIONS} {...bindChoice(p, 'facing')} />
      <ChoiceGroup label="Rent is" options={RENT_PERIOD_OPTIONS} {...bindChoice(p, 'rentPeriod')} />
      <TextInput label={form.rentPeriod === 'YEARLY' ? 'Expected yearly rent' : 'Expected monthly rent'} prefix="₹" inputMode="numeric" {...bind(p, 'rentAmount')} />
    </>
  );
}

function LocationPicker({ form, errors, set }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  async function locate() {
    setBusy(true);
    setProblem('');
    try {
      set(await currentLocation());
    } catch (err) {
      setProblem(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="space-y-3 p-3">
      <h3 className="font-semibold">Wall location</h3>
      <p className="text-[11px] text-ink-soft">Stand near the wall and use GPS.</p>
      <Button variant="outline" className="w-full" loading={busy} onClick={locate}>{!busy && <LocateFixed size={18} aria-hidden="true" />} Use my current location</Button>
      {problem && <p role="alert" className="text-[10px] font-medium text-[#A3161A]">{problem}</p>}
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Latitude" name="lat" inputMode="decimal" value={form.lat} error={errors.lat} onChange={(e) => set({ lat: e.target.value })} placeholder="26.9124" />
        <TextInput label="Longitude" name="lng" inputMode="decimal" value={form.lng} error={errors.lng} onChange={(e) => set({ lng: e.target.value })} placeholder="75.7873" />
      </div>
      {form.lat && form.lng && <a href={mapsLink(form)} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-brand">Check on Google Maps <ExternalLink size={14} aria-hidden="true" /></a>}
    </Card>
  );
}

export function MediaStep(p) {
  const { files, errors, pick } = p;
  return (
    <>
      {PHOTO_SLOTS.map((s) => <MediaPicker key={s.key} label={s.label} hint={s.hint} file={files[s.key]} error={errors[s.key]} onPick={(f) => pick(s.key, f)} />)}
      <MediaPicker kind="video" label="Wall Video (optional)" hint="Up to 50 MB" file={files.video} error={errors.video} onPick={(f) => pick('video', f)} />
      <LocationPicker {...p} />
    </>
  );
}

export function ReviewStep({ form, files }) {
  const rows = [
    ['Owner', form.ownerName],
    ['WhatsApp', form.whatsapp],
    ['Address', `${form.address}, ${form.city}, ${form.district}, ${form.state} ${form.pincode}`],
    ['Wall', WALL_TYPES[form.wallType]],
    ['Suitable for', AD_MEDIUMS[form.adMedium]],
    ['Size', formatSize(form)],
    ['Available area', `${form.areaSqFt} sq ft`],
    ['Ownership', OWNERSHIPS[form.ownership]],
    ['Facing', FACINGS[form.facing]],
    ['Expected rent', formatRent({ amount: form.rentAmount, period: form.rentPeriod })],
    ['Photos', `${PHOTO_SLOTS.length}${files.video ? ' and 1 video' : ''}`],
    ['Location', `${form.lat}, ${form.lng}`],
  ];
  return (
    <Card as="dl" className="divide-y divide-cream-line px-4">
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs"><dt className="shrink-0 text-ink-soft">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd></div>)}
    </Card>
  );
}
