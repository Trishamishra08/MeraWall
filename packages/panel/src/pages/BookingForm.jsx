import { officeBookingSchema } from '@merawall/shared';
import { send, useApi, useForm } from '@merawall/client';
import { Button, ChoiceGroup, TextInput } from '@merawall/ui';
import { Problem, Select } from '../ui/parts.jsx';

const MEDIUMS = [{ value: 'BANNER', label: 'Banner' }, { value: 'PAINTING', label: 'Wall Painting' }];

/** For advertisers who call or visit. The wall is reserved at once. */
export function BookingForm({ preset = {}, onDone }) {
  const leads = useApi('~/leads');
  const settings = useApi('~/settings');
  const f = useForm({ wallId: '', name: '', company: '', mobile: '', adMedium: '', startDate: new Date().toLocaleDateString('en-CA'), months: 3, pricePerMonth: '', ...preset }, officeBookingSchema);
  const free = leads.data?.filter((l) => l.status === 'AVAILABLE') ?? [];
  const wall = free.find((l) => l.leadId === f.values.wallId);
  const mediums = wall && wall.adMedium !== 'BOTH' ? MEDIUMS.filter((m) => m.value === wall.adMedium) : MEDIUMS;
  const total = Number(f.values.pricePerMonth) * Number(f.values.months);
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (v) => onDone(await send('/bookings', v)))}>
      <Select label="Available wall" all={leads.loading ? 'Loading...' : 'Choose a wall'} value={wall ? f.values.wallId : ''} error={f.errors.wallId} onChange={(e) => f.set({ wallId: e.target.value, adMedium: '' })} options={free.map((l) => ({ value: l.leadId, label: `${l.leadId}, ${l.city}, ${l.size.lengthFt} × ${l.size.heightFt} ft` }))} hint={preset.wallId && leads.data && !wall ? `${preset.wallId} is not available now. Choose another wall.` : undefined} />
      <TextInput label="Company or brand" {...f.bind('company')} />
      <div className="grid grid-cols-2 gap-3"><TextInput label="Contact person" {...f.bind('name')} /><TextInput label="Mobile number" prefix="+91" maxLength={10} type="tel" {...f.bind('mobile')} /></div>
      <ChoiceGroup label="Advertisement" options={mediums} {...f.choose('adMedium')} />
      <div className="grid grid-cols-2 gap-3"><TextInput label="Starts on" type="date" {...f.bind('startDate')} /><TextInput label="Months" inputMode="numeric" {...f.bind('months')} /></div>
      <TextInput label="Price per month for the advertiser" prefix="₹" inputMode="numeric" {...f.bind('pricePerMonth')} hint={[wall && settings.data ? `Owner expects ₹${Math.round(wall.rent.period === 'YEARLY' ? wall.rent.amount / 12 : wall.rent.amount)} per month; add your ${settings.data.markupPercent}% margin` : '', total ? `Total ₹${total.toLocaleString('en-IN')}` : ''].filter(Boolean).join('. ')} />
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>Reserve wall and create invoice</Button>
    </form>
  );
}
