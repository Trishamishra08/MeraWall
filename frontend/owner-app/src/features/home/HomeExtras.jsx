import { Camera, CheckCircle, HandCoins, Handshake, HourglassMedium, Megaphone, MapPinArea, MapPinLine, PersonSimpleWalk, Perspective, RoadHorizon, SealCheck, VideoCamera, Wall } from '@phosphor-icons/react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LEAD_STATUS, formatRupees } from '@merawall/shared';
import { Steps, formatDate, useApi, useContent, useText } from '@merawall/client';
import { Card, SectionHeading, buttonClass } from '@merawall/ui';
import { StepsDone } from '../walls/StepsDone.jsx';
import { LeadBadge } from '../walls/WallCard.jsx';

const FINISHED = [LEAD_STATUS.AVAILABLE, LEAD_STATUS.BOOKED, LEAD_STATUS.ACTIVE, LEAD_STATUS.REJECTED];
const STEP_ICONS = [Camera, PersonSimpleWalk, SealCheck, Handshake, HandCoins];
const NEEDED = [
  { icon: Wall, label: 'Front Photo' }, { icon: RoadHorizon, label: 'Road View' }, { icon: Perspective, label: 'Side View' }, { icon: VideoCamera, label: 'Video (optional)' }, { icon: MapPinLine, label: 'GPS Location' },
];

export function Payments() {
  const { data } = useApi('/owner/payments');
  const t = useText();
  if (!data) return null;
  const tiles = [
    { icon: CheckCircle, label: 'Received', value: data.paid, color: 'bg-[#E6F4D3] text-[#2C5A12]' },
    { icon: HourglassMedium, label: 'Pending', value: data.pending, color: 'bg-[#FEEDB9] text-[#6B4300]' },
  ];
  return (
    <section className="space-y-2">
      <SectionHeading>{t('o.head.payments')}</SectionHeading>
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map(({ icon: Icon, label, value, color }) => (
          <Card key={label} as={Link} to="/earnings" className="flex items-center gap-2.5 p-3">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${color}`}><Icon size={20} weight="duotone" aria-hidden="true" /></span>
            <span><span className="block text-[11px] text-ink-soft">{label}</span><span className="block text-[15px] font-semibold leading-tight">{formatRupees(value)}</span></span>
          </Card>
        ))}
      </div>
    </section>
  );
}

/** The newest registration that is still moving towards "Available for Advertising". */
export function OpenRequest({ walls }) {
  const t = useText();
  const wall = walls?.find((w) => !FINISHED.includes(w.status));
  if (!wall) return null;
  return (
    <section className="space-y-2">
      <SectionHeading link={<Link to="/requests" className="py-1">View All →</Link>}>{t('o.head.request')}</SectionHeading>
      <Card as={Link} to={`/walls/${wall.leadId}`} className="block p-3">
        <div className="flex items-center justify-between"><h3 className="text-[13px] font-semibold">{wall.leadId}, {wall.address.city}</h3><LeadBadge status={wall.status} /></div>
        <div className="mt-3"><StepsDone wall={wall}><span className="flex items-center">Submitted {formatDate(wall.createdAt)} <ChevronRight size={16} aria-hidden="true" /></span></StepsDone></div>
      </Card>
    </section>
  );
}

export function HowItWorks() {
  const t = useText();
  return (
    <section className="space-y-2">
      <SectionHeading>{t('o.head.how')}</SectionHeading>
      <Steps steps={STEP_ICONS.map((icon, i) => ({ icon, title: t(`s.step${i + 1}.title`), text: t(`s.step${i + 1}.text`) }))} />
    </section>
  );
}

export const KeepReady = () => (
  <section className="space-y-2">
    <SectionHeading>{useText()('o.head.ready')}</SectionHeading>
    <Card className="p-3">
      <ul className="grid grid-cols-5 gap-1">
        {NEEDED.map(({ icon: Icon, label }) => <li key={label} className="flex flex-col items-center gap-1.5 text-center text-[10px] font-medium leading-tight"><span className="flex size-11 items-center justify-center rounded-full bg-brand-tint text-brand"><Icon size={23} weight="duotone" aria-hidden="true" /></span>{label}</li>)}
      </ul>
      <Link to="/walls/new" className={buttonClass('primary', 'mt-3 w-full')}><Megaphone size={18} weight="duotone" aria-hidden="true" />Register Your Wall</Link>
    </Card>
  </section>
);

export function Cities() {
  const { cities = [] } = useContent();
  const t = useText();
  if (!cities.length) return null;
  return (
    <section className="space-y-2">
      <SectionHeading>{t('o.head.cities')}</SectionHeading>
      <ul className="flex flex-wrap justify-center gap-2">{cities.map((c) => <li key={c} className="flex items-center gap-1 rounded-full border border-cream-line bg-white px-3 py-1.5 text-[11px] font-medium"><MapPinArea size={15} weight="duotone" className="text-brand" aria-hidden="true" />{c}</li>)}</ul>
    </section>
  );
}
