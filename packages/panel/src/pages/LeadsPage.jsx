import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AD_MEDIUMS, FACINGS, LEAD_STATUS as S, LEAD_STATUS_META, PERMISSION as P, ROLE_POLICY, WALL_TYPES, can } from '@merawall/shared';
import { formatDate, formatRent, mapsLink, mediaUrl, send, useAction, useApi, useSession } from '@merawall/client';
import { Button } from '@merawall/ui';
import { DataTable, Loaded, Page, Problem, Select } from '../ui/parts.jsx';
import { LeadStatus, statusLabel } from './lead.jsx';

const INVENTORY = [S.AVAILABLE, S.BOOKED, S.ACTIVE];
const VIEWS = {
  new: { title: 'New Wall Leads', text: 'Fresh registrations. Assign each one to a field executive.', keep: (l) => l.status === S.NEW, empty: 'No new leads. Registrations from the website and Owner App appear here.' },
  all: { title: 'All Wall Leads', text: 'Every wall and where it stands.', keep: () => true, empty: 'No walls yet.' },
  verified: { title: 'Verified Walls', text: 'Approved walls, including those that are listed or booked.', keep: (l) => LEAD_STATUS_META[l.status].group === 'APPROVED', empty: 'No verified walls yet.' },
  rejected: { title: 'Rejected Leads', keep: (l) => l.status === S.REJECTED, empty: 'No rejected leads.' },
  inventory: { title: 'Wall Inventory', text: 'Walls with a completed agreement. Unpublish one to hide it from the website and the Advertiser App.', keep: (l) => INVENTORY.includes(l.status), empty: 'No walls in the inventory yet.' },
};
const day = (iso) => new Date(iso).toLocaleDateString('en-CA');

function Publish({ lead, reload }) {
  const { busy, run } = useAction();
  return <Button variant="outline" className="!min-h-8 !px-2.5 text-xs" loading={busy} onClick={async () => { if (await run(() => send(`/leads/${lead.leadId}/publish`, { published: !lead.published }))) reload(); }}>{lead.published ? 'Unpublish' : 'Publish'}</Button>;
}

export function LeadsPage({ view }) {
  const { user } = useSession();
  const leads = useApi('~/leads');
  const [params, setParams] = useSearchParams();
  const [dates, setDates] = useState({ from: '', to: '' });
  const field = user.role === 'FIELD_EXECUTIVE';
  const { title, text, keep, empty } = VIEWS[view];
  const get = (key) => params.get(key) ?? '';
  const set = (key) => (e) => setParams((p) => { if (e.target.value) p.set(key, e.target.value); else p.delete(key); return p; }, { replace: true });

  const columns = [
    { label: 'Lead ID', text: (l) => l.leadId, cell: (l) => <span className="flex items-center gap-2.5"><img src={mediaUrl(l.cover)} alt="" loading="lazy" className="h-9 w-[52px] shrink-0 rounded-md bg-cream-deep object-cover" />{l.leadId}</span> },
    { label: 'Owner', text: (l) => l.owner, cell: (l) => <>{l.owner}<span className="block text-[11px] text-ink-soft">{l.mobile}</span></> },
    { label: 'Mobile', text: (l) => l.mobile, only: 'export' },
    { label: 'City', text: (l) => l.city, cell: (l) => <a href={mapsLink(l.location)} target="_blank" rel="noreferrer" title="Open in Google Maps" className="inline-flex items-start gap-1 hover:text-brand"><MapPin size={12} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" /><span>{l.city}{l.district !== l.city && `, ${l.district}`}</span></a> },
    { label: 'District', text: (l) => l.district, only: 'export' },
    { label: 'Wall', text: (l) => `${WALL_TYPES[l.wallType]}, ${l.size.lengthFt} x ${l.size.heightFt} ft`, cell: (l) => <>{WALL_TYPES[l.wallType]}<span className="block text-[11px] text-ink-soft">{l.size.lengthFt} × {l.size.heightFt} ft</span></> },
    { label: 'Suitable for', text: (l) => AD_MEDIUMS[l.adMedium], only: 'export' }, { label: 'Facing', text: (l) => FACINGS[l.facing], only: 'export' },
    { label: 'Expected rent', text: (l) => l.rent.amount, cell: (l) => formatRent(l.rent) }, { label: 'Rent period', text: (l) => l.rent.period, only: 'export' },
    { label: 'Submitted', text: (l) => day(l.createdAt), cell: (l) => <span className="whitespace-nowrap">{formatDate(l.createdAt)}</span> },
    field ? { label: 'Visit date', text: (l) => l.visitAt ?? '', cell: (l) => (l.visitAt ? formatDate(l.visitAt) : '-') } : { label: 'Assigned to', text: (l) => l.assignedTo?.name ?? '', cell: (l) => l.assignedTo?.name ?? <span className="text-[#A3161A]">Not assigned</span> },
    ...(ROLE_POLICY[user.role].scope === 'ALL' ? [{ label: 'Branch', text: (l) => l.branch?.name ?? '', cell: (l) => l.branch?.name ?? <span className="text-[#A3161A]">No branch</span> }] : []),
    { label: 'Status', text: (l) => statusLabel(l.status), cell: (l) => <span className="flex flex-wrap gap-1"><LeadStatus status={l.status} />{l.duplicateOf && <span className="rounded-full bg-[#FBDCD8] px-2 py-1 text-[10px] font-semibold text-[#8A1C16]">Duplicate?</span>}</span> },
    { label: 'Remarks', text: (l) => l.lastRemark, cell: (l) => <span className="line-clamp-2 max-w-40">{l.lastRemark || '-'}</span> },
    ...(view === 'inventory' && can(user.role, P.INVENTORY_MANAGE) ? [{ label: 'On website', text: (l) => (l.published ? 'Yes' : 'No'), cell: (l) => <Publish lead={l} reload={leads.reload} /> }] : []),
  ];

  return (
    <Page title={field ? 'My Visits' : title} text={field ? 'Walls assigned to you.' : text}>
      <Loaded from={leads}>
        {(all) => {
          const inView = all.filter(keep);
          const rows = inView.filter((l) => (!get('status') || l.status === get('status')) && (!get('city') || l.city === get('city')) && (get('assigned') !== 'none' || (!l.assignedTo && [S.NEW, S.CONTACTED, S.SITE_VISIT_PENDING].includes(l.status)))
            && (!dates.from || day(l.createdAt) >= dates.from) && (!dates.to || day(l.createdAt) <= dates.to)).map((l) => ({ ...l, key: l.leadId }));
          const cities = [...new Set(inView.map((l) => l.city))].sort().map((c) => ({ value: c, label: c }));
          const statuses = [...new Set(inView.map((l) => l.status))].map((s) => ({ value: s, label: statusLabel(s) }));
          const filtered = params.size > 0 || dates.from || dates.to;
          const dateClass = 'mt-1.5 block min-h-10 w-full rounded-xl border border-cream-line bg-white px-2 text-[13px] font-normal';
          return (
            <DataTable
              columns={columns} rows={rows} link={(l) => `/leads/${l.leadId}`} empty={filtered ? 'Nothing matches these filters.' : empty} name={can(user.role, P.REPORT_READ) ? `mera-wall-${view}` : undefined} search="Search ID, name, mobile, city"
              filters={(
                <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:grid-cols-4">
                  {statuses.length > 1 || get('status') ? <Select label="Status" all="All" value={get('status')} onChange={set('status')} options={statuses.some((s) => s.value === get('status')) || !get('status') ? statuses : [...statuses, { value: get('status'), label: statusLabel(get('status')) }]} /> : null}
                  <Select label="City" all="All" value={get('city')} onChange={set('city')} options={cities} />
                  <label className="text-xs font-medium">From<input type="date" value={dates.from} max={dates.to} onChange={(e) => setDates({ ...dates, from: e.target.value })} className={dateClass} /></label>
                  <label className="text-xs font-medium">To<input type="date" value={dates.to} min={dates.from} onChange={(e) => setDates({ ...dates, to: e.target.value })} className={dateClass} /></label>
                </div>
              )}
            />
          );
        }}
      </Loaded>
      {get('assigned') && <Problem>Showing only leads without a field executive.</Problem>}
    </Page>
  );
}
