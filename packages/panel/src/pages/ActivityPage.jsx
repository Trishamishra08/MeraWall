import { STAFF_ROLE_LABEL } from '@merawall/shared';
import { useApi } from '@merawall/client';
import { DataTable, Loaded, Page } from '../ui/parts.jsx';

const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const COLUMNS = [
  { label: 'When', text: (a) => a.at, cell: (a) => <span className="whitespace-nowrap">{when(a.at)}</span> }, { label: 'Who', text: (a) => a.by, cell: (a) => <>{a.by}<span className="block text-[11px] text-ink-soft">{STAFF_ROLE_LABEL[a.role]}</span></> },
  { label: 'What', text: (a) => a.action, cell: (a) => a.action }, { label: 'Record', text: (a) => a.target, cell: (a) => a.target }, { label: 'Details', text: (a) => a.detail, cell: (a) => STAFF_ROLE_LABEL[a.detail] ?? (a.detail || '-') },
];
export function ActivityPage() {
  const list = useApi('~/activity');
  return <Page title="Activity History" text="Who changed what. The latest 500 changes."><Loaded from={list}>{(all) => <DataTable columns={COLUMNS} rows={all.map((a) => ({ ...a, key: a.id }))} name="mera-wall-activity" empty="No changes yet." search="Search person, action or record" />}</Loaded></Page>;
}
