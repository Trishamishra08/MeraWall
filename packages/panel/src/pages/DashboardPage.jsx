import { Link } from 'react-router-dom';
import { PERMISSION as P, can, formatRupees } from '@merawall/shared';
import { formatDate, useApi, useSession } from '@merawall/client';
import { Card } from '@merawall/ui';
import { Loaded, Page, Panel } from '../ui/parts.jsx';
import { LeadStatus } from './lead.jsx';

const COUNTS = [
  ['total', 'Total Leads', '/leads'], ['new', 'New Leads', '/leads?status=NEW'], ['contacted', 'Contacted', '/leads?status=CONTACTED'], ['siteVisit', 'Site Visit Pending', '/leads?status=SITE_VISIT_PENDING'],
  ['verification', 'Under Verification', '/leads?status=UNDER_VERIFICATION'], ['agreement', 'Agreement Pending', '/leads?status=AGREEMENT_PENDING'], ['approved', 'Verified Walls', '/leads/verified'], ['rejected', 'Rejected Leads', '/leads?status=REJECTED'],
  ['available', 'Available Walls', '/leads?status=AVAILABLE'], ['booked', 'Booked Walls', '/leads?status=BOOKED'], ['active', 'Active Advertisements', '/leads?status=ACTIVE'],
];

export function DashboardPage() {
  const { user } = useSession();
  const data = useApi('~/dashboard');
  const field = user.role === 'FIELD_EXECUTIVE';
  return (
    <Page title={`Hello, ${user.name.split(' ')[0]}`} text={field ? 'Walls and advertisements assigned to you.' : user.branch || 'All branches'}>
      <Loaded from={data}>
        {(d) => {
          const tasks = [
            ...(field ? [[d.counts.contacted + d.counts.new, 'Owners to contact or schedule', '/leads'], [d.counts.siteVisit, 'Site visits to do', '/leads?status=SITE_VISIT_PENDING']] : [
              [d.tasks.unassigned, 'Leads without a field executive', '/leads?assigned=none'], [d.counts.verification, 'Walls waiting for approval', '/leads?status=UNDER_VERIFICATION'],
              [d.tasks.toPrice, 'Booking requests waiting for a price', '/bookings?status=REQUESTED'], [d.tasks.enquiries, 'New enquiries', '/enquiries'],
            ]),
            [d.tasks.toPost, 'Advertisements to post', '/bookings?status=CONFIRMED'],
          ].filter(([n]) => n > 0);
          const tiles = COUNTS.filter(([key]) => !field || !['approved', 'rejected', 'agreement'].includes(key)).map(([key, label, to]) => [key, label, key === 'approved' && !can(user.role, P.LEAD_APPROVE) ? '/leads' : to]);
          return (
            <>
              <Panel title="To do now">
                {tasks.length === 0 && <p className="text-xs text-ink-soft">Nothing is waiting for you.</p>}
                <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{tasks.map(([n, label, to]) => <li key={label}><Link to={to} className="flex items-center gap-3 rounded-xl bg-brand-tint px-3 py-2.5 text-xs font-medium hover:bg-[#F8D0C8]"><span className="text-lg font-bold text-brand-dark">{n}</span>{label}</Link></li>)}</ul>
              </Panel>
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {tiles.map(([key, label, to]) => <li key={key}><Card as={Link} to={to} className="block p-3 hover:border-brand"><span className="block text-xl font-semibold">{d.counts[key]}</span><span className="text-[11px] text-ink-soft">{label}</span></Card></li>)}
              </ul>
              {d.money && (
                <ul className="grid grid-cols-2 gap-2.5">
                  {[['Rent due to owners', d.money.ownerDue], ['Due from advertisers', d.money.advertiserDue]].map(([label, n]) => <li key={label}><Card as={Link} to="/payments" className="block bg-[#FFF8EA] p-3 hover:border-brand"><span className="block text-xl font-semibold">{formatRupees(n)}</span><span className="text-[11px] text-ink-soft">{label}</span></Card></li>)}
                </ul>
              )}
              <div className="grid gap-4 lg:grid-cols-2">
                <Panel title="Latest leads">
                  <ul className="divide-y divide-cream-line">{d.recent.map((l) => <li key={l.leadId}><Link to={`/leads/${l.leadId}`} className="flex items-center justify-between gap-3 py-2 text-xs"><span><strong className="text-brand">{l.leadId}</strong> {l.owner}<span className="block text-[11px] text-ink-soft">{l.city}, {formatDate(l.createdAt)}</span></span><LeadStatus status={l.status} /></Link></li>)}</ul>
                  {d.recent.length === 0 && <p className="text-xs text-ink-soft">No walls yet.</p>}
                </Panel>
                {d.branches && (
                  <Panel title="Branches">
                    <table className="w-full text-left text-xs"><thead className="text-[11px] text-ink-soft"><tr>{['Branch', 'Leads', 'In review', 'Verified', 'Booked'].map((h) => <th key={h} scope="col" className="py-1.5 font-medium">{h}</th>)}</tr></thead>
                      <tbody className="divide-y divide-cream-line">{d.branches.map((b) => <tr key={b.name}><th scope="row" className="py-2 font-semibold">{b.name}</th><td>{b.total}</td><td>{b.inReview}</td><td>{b.approved}</td><td>{b.booked}</td></tr>)}</tbody></table>
                  </Panel>
                )}
              </div>
            </>
          );
        }}
      </Loaded>
    </Page>
  );
}
