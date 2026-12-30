import { useState } from 'react';
import { Download, ExternalLink, MapPin, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, LEAD_STATUS as S, OWNERSHIPS, PERMISSION as P, PHOTO_SLOTS, ROLE_POLICY, WALL_TYPES, can, formatRupees, monthlyRent } from '@merawall/shared';
import { announceUpdate, formatDate, formatRent, formatSize, mapsLink, mediaUrl, send, toPhotoData, Tracking, useAction, useApi, useSession } from '@merawall/client';
import { Button, ErrorState, Field, StatusBadge, buttonClass } from '@merawall/ui';
import { Contact, Loaded, Modal, Page, Panel, Problem, ReasonModal, Rows, Select } from '../ui/parts.jsx';
import { AgreementForm, EditLead, VisitForm } from './LeadForms.jsx';
import { LeadStatus, statusLabel } from './lead.jsx';

const HELP = {
  NEW: 'Call the owner, then mark this lead as contacted.',
  CONTACTED: 'Agree a visit date with the owner.',
  SITE_VISIT_PENDING: 'Visit the wall and send the report with photos.',
  UNDER_VERIFICATION: 'Check the visit report, then approve or reject.',
  APPROVED: 'Send the agreement to the owner.',
  AGREEMENT_PENDING: 'Once the owner has signed, enter the agreed terms. The wall then goes live.',
  AVAILABLE: 'This wall is live for advertisers.',
  BOOKED: 'An advertiser has reserved this wall. Its booking controls the next step.',
  ACTIVE: 'An advertisement is on this wall. It becomes available when the booking ends.',
  REJECTED: 'This lead is closed.',
};
const tomorrow = () => new Date(Date.now() + 86_400_000).toLocaleDateString('en-CA');

function NextStep({ lead, show }) {
  const { user } = useSession();
  const { busy, error, fields, run } = useAction();
  const [open, setOpen] = useState('');
  const [visitAt, setVisitAt] = useState(tomorrow);
  const can2 = (s) => lead.actions.includes(s);
  const move = async (body) => { const next = await run(() => send(`/leads/${lead.leadId}/status`, body)); if (next) { show(next); announceUpdate(); } return next; };
  const accept = async () => { const next = await run(() => send(`/leads/${lead.leadId}/accept`)); if (next) show(next); announceUpdate(); };
  const waiting = lead.status === S.UNDER_VERIFICATION && !can2(S.APPROVED);
  return (
    <Panel title="Next step">
      <p className="mb-3 text-xs text-ink-soft">{waiting ? 'Your report is sent. The branch manager decides next.' : HELP[lead.status]}</p>
      <div className="space-y-2.5">
        <Contact mobile={lead.contact.mobile} whatsapp={lead.contact.whatsapp} text={`Hello ${lead.contact.name}, this is Mera Wall about your wall ${lead.leadId}.`} />
        {lead.awaitingAccept && can(user.role, P.LEAD_ASSIGN) && <Button className="w-full" loading={busy} onClick={accept}>Accept lead</Button>}
        {can2(S.CONTACTED) && <Button variant={lead.awaitingAccept ? 'outline' : undefined} className="w-full" loading={busy} onClick={() => move({ status: S.CONTACTED })}>Mark as contacted</Button>}
        {can2(S.SITE_VISIT_PENDING) && (
          <div className="space-y-2.5 rounded-xl bg-cream-deep p-3">
            <Field label="Visit date" error={fields.visitAt}>{(aria) => <input {...aria} type="date" value={visitAt} onChange={(e) => setVisitAt(e.target.value)} className="min-h-10 w-full rounded-xl border border-cream-line bg-white px-3 text-[13px]" />}</Field>
            <Button className="w-full" loading={busy} onClick={() => move({ status: S.SITE_VISIT_PENDING, visitAt })}>Schedule site visit</Button>
          </div>
        )}
        {can2(S.UNDER_VERIFICATION) && <Button className="w-full" onClick={() => setOpen('visit')}>Send visit report</Button>}
        {can2(S.APPROVED) && <Button className="w-full" loading={busy} onClick={() => move({ status: S.APPROVED })}>Approve wall</Button>}
        {can2(S.AGREEMENT_PENDING) && <Button className="w-full" loading={busy} onClick={() => move({ status: S.AGREEMENT_PENDING })}>Agreement sent to owner</Button>}
        {can2(S.AVAILABLE) && <Button className="w-full" onClick={() => setOpen('agreement')}>Agreement signed: make available</Button>}
        {can2(S.REJECTED) && <Button variant="ghost" className="w-full" onClick={() => setOpen('reject')}>Reject</Button>}
        <Problem>{!open && error}</Problem>
      </div>
      {open === 'visit' && <Modal title="Site visit report" onClose={() => setOpen('')}><VisitForm lead={lead} onDone={show} /></Modal>}
      {open === 'agreement' && <Modal title="Agreement terms" onClose={() => setOpen('')}><AgreementForm lead={lead} onDone={show} /></Modal>}
      {open === 'reject' && <ReasonModal title={`Reject ${lead.leadId}`} label="Reason (the owner will see this)" button="Reject lead" busy={busy} error={fields.reason ?? error} onClose={() => setOpen('')} onSend={(reason) => move({ status: S.REJECTED, reason })} />}
    </Panel>
  );
}

function Assign({ lead, show }) {
  const { user } = useSession();
  const people = useApi(`~/leads/${lead.leadId}/assignees`);
  const branches = useApi('~/branches');
  const { busy, error, run } = useAction();
  const save = async (path, body) => { const next = await run(() => send(`/leads/${lead.leadId}/${path}`, body)); if (next) { show(next); people.reload(); } };
  const everywhere = ROLE_POLICY[user.role].scope === 'ALL';
  return (
    <Panel title="Assigned to">
      <div className="space-y-3">
        {everywhere && branches.data && <Select label="Branch" value={lead.branch?.branchId ?? ''} all={lead.branch ? undefined : 'Choose a branch'} disabled={busy} options={branches.data.filter((b) => b.active || b.branchId === lead.branch?.branchId).map((b) => ({ value: b.branchId, label: b.name }))} onChange={(e) => save('branch', { branchId: e.target.value })} />}
        {people.data && <Select label="Field executive" value={lead.assignedTo?.staffId ?? ''} all={lead.assignedTo ? undefined : 'Choose a person'} disabled={busy} hint={people.data.length ? undefined : 'This branch has no active field executive.'} options={people.data.map((p) => ({ value: p.staffId, label: p.name }))} onChange={(e) => save('assign', { staffId: e.target.value })} />}
        <Problem>{error}</Problem>
      </div>
    </Panel>
  );
}

function Remarks({ lead, show }) {
  const [text, setText] = useState('');
  const { busy, error, fields, run } = useAction();
  return (
    <Panel title="Internal remarks">
      <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); const next = await run(() => send(`/leads/${lead.leadId}/remarks`, { text })); if (next) { show(next); setText(''); } }}>
        <textarea aria-label="New remark" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Only staff can see this" className="w-full rounded-xl border border-cream-line px-3 py-2 text-[13px]" />
        <Problem>{fields.text ?? error}</Problem>
        <Button type="submit" variant="outline" loading={busy}>Add remark</Button>
      </form>
      <ul className="mt-3 space-y-2">{lead.remarks.map((r) => <li key={r.at} className="rounded-lg bg-cream-deep p-2.5 text-xs">{r.text}<span className="mt-0.5 block text-[10px] text-ink-soft">{r.by}, {formatDate(r.at)}</span></li>)}</ul>
    </Panel>
  );
}

function Photos({ lead, show }) {
  const { user } = useSession();
  const { busy, error, run } = useAction();
  const video = lead.media.find((m) => m.kind === 'video');
  const replace = (slot) => async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    const next = file && await run(async () => send(`/leads/${lead.leadId}/photos`, { slot, photo: await toPhotoData(file) }));
    if (next) show(next);
  };
  return (
    <Panel title="Photos and video">
      <div className="grid grid-cols-3 gap-2.5">
        {PHOTO_SLOTS.map(({ key, label }) => {
          const url = mediaUrl(lead.media.find((m) => m.slot === key)?.url);
          return (
            <div key={key}>
              <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={label} className="aspect-[3/2] w-full rounded-lg bg-cream-deep object-cover" /></a>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[11px]"><span className="capitalize">{key}</span><a href={url} download={`${lead.leadId}-${key}.jpg`} className="inline-flex items-center gap-1 font-medium text-brand"><Download size={11} aria-hidden="true" />Download</a>
                {can(user.role, P.LEAD_EDIT) && <label className="cursor-pointer font-medium text-brand focus-within:underline"><input type="file" accept="image/*" disabled={busy} onChange={replace(key)} className="sr-only" aria-label={`Replace ${label}`} />Replace</label>}</div>
            </div>
          );
        })}
      </div>
      <Problem>{error}</Problem>
      {video && <div className="mt-3"><video src={mediaUrl(video.url)} controls preload="metadata" className="max-h-72 w-full rounded-lg bg-black" /><a href={mediaUrl(video.url)} download={`${lead.leadId}-video`} className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-brand"><Download size={11} aria-hidden="true" />Download video</a></div>}
    </Panel>
  );
}

function VisitReport({ visit, lead }) {
  const ok = (v) => <StatusBadge tone={v ? 'success' : 'danger'}>{v ? 'OK' : 'Problem'}</StatusBadge>;
  const far = visit.distanceM > 300;
  return (
    <Panel title="Site visit report">
      <Rows rows={[
        ['Visited by', `${visit.by}, ${formatDate(visit.at)}`], ['Photos match the wall', ok(visit.photosOk)], ['Location', ok(visit.locationOk)], ['Ownership papers', ok(visit.ownershipOk)],
        ['Measured size', `${visit.lengthFt} × ${visit.heightFt} ft${visit.lengthFt === lead.size.lengthFt && visit.heightFt === lead.size.heightFt ? '' : ` (owner said ${lead.size.lengthFt} × ${lead.size.heightFt})`}`],
        ['Distance from marked location', visit.distanceM === null ? 'GPS was not used' : <span className={far ? 'text-[#A3161A]' : ''}>{visit.distanceM} m</span>], ['Note', visit.note],
      ]} />
      <div className="mt-2 flex gap-2">{visit.photos.map((p, i) => <a key={i} href={mediaUrl(p)} target="_blank" rel="noreferrer"><img src={mediaUrl(p)} alt={`From the visit ${i + 1}`} className="h-20 w-28 rounded-lg object-cover" /></a>)}</div>
    </Panel>
  );
}

function Lead({ lead, show }) {
  const { user } = useSession();
  const [editing, setEditing] = useState(false);
  const a = lead.address;
  return (
    <>
      {lead.duplicateOf && <p className="rounded-xl bg-[#FEEDB9] p-3 text-xs text-[#6B4300]">Possible duplicate of <Link to={`/leads/${lead.duplicateOf}`} className="font-semibold underline">{lead.duplicateOf}</Link>: same mobile number, PIN code and size.</p>}
      {lead.rejectionReason && lead.status === S.REJECTED && <p className="rounded-xl bg-[#FBDCD8] p-3 text-xs text-[#8A1C16]"><strong>Rejected:</strong> {lead.rejectionReason}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4 max-lg:order-2">
          <Photos lead={lead} show={show} />
          <Panel title="Wall and owner" action={can(user.role, P.LEAD_EDIT) && <Button variant="ghost" className="!min-h-8" onClick={() => setEditing(true)}><Pencil size={14} aria-hidden="true" />Edit</Button>}>
            <Rows rows={[
              ['Owner', lead.contact.name], ['Mobile', lead.contact.mobile], ['WhatsApp', lead.contact.whatsapp], ['Address', `${a.line}, ${a.city}, ${a.district}, ${a.state} ${a.pincode}`],
              ['Wall type', WALL_TYPES[lead.wallType]], ['Suitable for', AD_MEDIUMS[lead.adMedium]], ['Size', formatSize(lead.size)], ['Available area', `${lead.size.areaSqFt} sq ft`],
              ['Ownership', OWNERSHIPS[lead.ownership]], ['Facing', FACINGS[lead.facing]], ['Expected rent', `${formatRent(lead.rent)}${lead.rent.period === 'YEARLY' ? ` (${formatRupees(monthlyRent(lead.rent))} / month)` : ''}`], ['Submitted', formatDate(lead.createdAt)],
              lead.accepted && ['Accepted by', `${lead.accepted.by}, ${formatDate(lead.accepted.at)}`],
            ]} />
            <a href={mapsLink(lead.location)} target="_blank" rel="noreferrer" className={buttonClass('outline', 'mt-3 w-full')}><MapPin size={16} aria-hidden="true" />Open in Google Maps<ExternalLink size={13} aria-hidden="true" /></a>
          </Panel>
          {lead.visit && <VisitReport visit={lead.visit} lead={lead} />}
          {lead.agreement && <Panel title="Agreement"><Rows rows={[['Agreed rent', `${formatRupees(lead.agreement.rentPerMonth)} / month`], ['Starts', formatDate(lead.agreement.startDate)], ['Length', `${lead.agreement.months} months`], ['Recorded by', `${lead.agreement.by}, ${formatDate(lead.agreement.signedAt)}`]]} /></Panel>}
        </div>
        <div className="space-y-4">
          <NextStep key={lead.status} lead={lead} show={show} />
          {can(user.role, P.LEAD_ASSIGN) && ![S.REJECTED].includes(lead.status) && <Assign lead={lead} show={show} />}
          <Remarks lead={lead} show={show} />
          <Panel title="History"><Tracking steps={lead.timeline} /><ul className="mt-3 space-y-1 border-t border-cream-line pt-3 text-[11px] text-ink-soft">{[...lead.history].reverse().map((h) => <li key={h.at + h.status}>{statusLabel(h.status)}: {h.by === 'owner' ? 'the owner' : h.by}, {formatDate(h.at)}</li>)}</ul></Panel>
        </div>
      </div>
      {editing && <Modal title={`Edit ${lead.leadId}`} onClose={() => setEditing(false)}><EditLead lead={lead} onDone={(next) => { show(next); setEditing(false); }} /></Modal>}
    </>
  );
}

export function LeadPage() {
  const { leadId } = useParams();
  const lead = useApi(`~/leads/${encodeURIComponent(leadId)}`);
  if (lead.error?.status === 404) return <ErrorState message="This wall was not found, or it is not in your branch." />;
  return (
    <Page title={leadId} back="/leads" action={lead.data && <LeadStatus status={lead.data.status} />}>
      <Loaded from={lead}>{(data) => <Lead lead={data} show={lead.setData} />}</Loaded>
    </Page>
  );
}
