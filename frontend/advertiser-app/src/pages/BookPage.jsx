import { Link, useNavigate, useParams } from 'react-router-dom';
import { WALL_TYPES, bookingRequestSchema } from '@merawall/shared';
import { PageHeader, formatSize, mediaUrl, send, useApi, useForm, useSession } from '@merawall/client';
import { Button, Card, ChoiceGroup, ErrorState, Spinner, TextInput, buttonClass } from '@merawall/ui';
import { ProfileForm } from '../ProfileForm.jsx';

const MEDIUMS = [{ value: 'BANNER', label: 'Banner' }, { value: 'PAINTING', label: 'Wall Painting' }];
const today = () => new Date().toLocaleDateString('en-CA');

function RequestForm({ wall, settings }) {
  const navigate = useNavigate();
  const mediums = wall.adMedium === 'BOTH' ? MEDIUMS : MEDIUMS.filter((m) => m.value === wall.adMedium);
  const f = useForm({ wallId: wall.wallId, adMedium: mediums.length === 1 ? mediums[0].value : '', startDate: today(), months: Math.max(3, settings.minBookingMonths), message: '' }, bookingRequestSchema);
  return (
    <Card as="form" noValidate className="space-y-4 !rounded-2xl p-4" onSubmit={f.submit(async (v) => { const b = await send('/bookings', v); navigate(`/bookings/${b.bookingId}`, { replace: true }); })}>
      <ChoiceGroup label="What do you want on the wall?" options={mediums} {...f.choose('adMedium')} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput label="Start date" type="date" min={today()} {...f.bind('startDate')} />
        <TextInput label="Number of months" inputMode="numeric" {...f.bind('months')} hint={settings.minBookingMonths > 1 ? `At least ${settings.minBookingMonths}` : undefined} />
      </div>
      <TextInput label="About your advertisement (optional)" multiline rows={3} placeholder="Product, design ready or not, any question" {...f.bind('message')} />
      {f.error && <p role="alert" className="text-xs font-medium text-[#A3161A]">{f.error}</p>}
      <Button type="submit" className="w-full" loading={f.busy}>Send Request</Button>
      <p className="text-center text-[11px] text-ink-soft">This is not a booking yet. We send you the price first.</p>
    </Card>
  );
}

export function BookPage() {
  const { wallId } = useParams();
  const { user } = useSession();
  const wall = useApi(`~/walls/${encodeURIComponent(wallId)}`);
  const settings = useApi('~/settings');
  const error = wall.error ?? settings.error;
  const ready = wall.data && settings.data;
  return (
    <>
      <PageHeader title="Request Price" back={`/walls/${wallId}`} />
      {!ready && !error && <Spinner />}
      {error && <ErrorState message={error.message} />}
      {ready && (
        <div className="space-y-3 px-4 pt-3">
          <Card className="flex items-center gap-3 !rounded-2xl p-2.5"><img src={mediaUrl(wall.data.photos[0]?.url)} alt="" className="h-16 w-20 rounded-xl object-cover" /><div className="text-[11px]"><h2 className="text-[13px] font-semibold">{wallId}</h2><p>{WALL_TYPES[wall.data.wallType]}, {wall.data.city}</p><p className="text-ink-soft">{formatSize(wall.data.size)}</p></div></Card>
          {!wall.data.available && <ErrorState message="This wall is already booked." />}
          {wall.data.available && !settings.data.bookingOpen && <div className="space-y-3 text-center"><ErrorState message="New booking requests are paused. Please call us." /><Link to="/support" className={buttonClass()}>Contact us</Link></div>}
          {wall.data.available && settings.data.bookingOpen && (user.company
            ? <RequestForm wall={wall.data} settings={settings.data} />
            : <><p className="px-1 text-xs text-ink-soft">First, tell us about your business. You only do this once.</p><ProfileForm button="Save and continue" /></>)}
        </div>
      )}
    </>
  );
}
