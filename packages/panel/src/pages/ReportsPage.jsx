import { useState } from 'react';
import { ROLE_POLICY } from '@merawall/shared';
import { useApi, useSession } from '@merawall/client';
import { Button } from '@merawall/ui';
import { DataTable, Loaded, Page } from '../ui/parts.jsx';

const TABS = [['city', 'City'], ['district', 'District'], ['month', 'Month'], ['day', 'Day'], ['staff', 'Field executive'], ['branch', 'Branch']];
const NUMBERS = [['total', 'Leads'], ['inReview', 'In review'], ['approved', 'Verified'], ['booked', 'Booked'], ['rejected', 'Rejected']];

export function ReportsPage() {
  const { user } = useSession();
  const [by, setBy] = useState('city');
  const [dates, setDates] = useState({ from: '', to: '' });
  const report = useApi(`~/reports?from=${dates.from}&to=${dates.to}`);
  const label = TABS.find(([k]) => k === by)[1];
  const show = (name) => (by === 'month' ? new Date(`${name}-15`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : name);
  const columns = [{ label, text: (r) => show(r.name), cell: (r) => <strong className="font-semibold">{show(r.name)}</strong> }, ...NUMBERS.map(([key, l]) => ({ label: l, text: (r) => r[key], cell: (r) => String(r[key]) }))];
  const input = 'mt-1.5 block min-h-10 rounded-xl border border-cream-line bg-white px-3 text-[13px] font-normal';
  return (
    <Page title="Reports" text="Wall leads by the date they were submitted.">
      <div role="group" aria-label="Report by" className="flex flex-wrap gap-2">
        {TABS.filter(([k]) => k !== 'branch' || ROLE_POLICY[user.role].scope === 'ALL').map(([key, l]) => <Button key={key} variant={by === key ? 'primary' : 'outline'} aria-pressed={by === key} onClick={() => setBy(key)}>{l}</Button>)}
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="text-xs font-medium">From<input type="date" value={dates.from} max={dates.to} onChange={(e) => setDates({ ...dates, from: e.target.value })} className={input} /></label>
        <label className="text-xs font-medium">To<input type="date" value={dates.to} min={dates.from} onChange={(e) => setDates({ ...dates, to: e.target.value })} className={input} /></label>
      </div>
      <Loaded from={report}>{(d) => <DataTable key={by} columns={columns} rows={d[by].map((r) => ({ ...r, key: r.name }))} name={`mera-wall-report-${by}`} empty="No leads in these dates." search={`Search ${label.toLowerCase()}`} />}</Loaded>
    </Page>
  );
}
