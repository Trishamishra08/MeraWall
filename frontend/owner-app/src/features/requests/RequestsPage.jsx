import { ChevronRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LEAD_STATUS } from '@merawall/shared';
import { Card, EmptyState, ErrorState, Spinner, buttonClass } from '@merawall/ui';
import { formatDate, useApi, PageHeader } from '@merawall/client';
import { StepsDone } from '../walls/StepsDone.jsx';
import { LeadBadge } from '../walls/WallCard.jsx';

const FINISHED = [LEAD_STATUS.AVAILABLE, LEAD_STATUS.BOOKED, LEAD_STATUS.ACTIVE, LEAD_STATUS.REJECTED];

/** Registrations still moving towards "Available for Advertising". */
export function RequestsPage() {
  const { data, error, loading, reload } = useApi('/owner/walls');
  const open = data?.filter((w) => !FINISHED.includes(w.status));
  return (
    <>
      <PageHeader title="Requests" back="/" />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {open?.length === 0 && <EmptyState icon={FileText} title="No open requests" text="Requests in progress will show here." action={<Link to="/walls/new" className={buttonClass()}>Register Your Wall</Link>} />}
      <ul className="space-y-3 px-4 pt-3">
        {open?.map((w) => (
          <li key={w.leadId}>
            <Card as={Link} to={`/walls/${w.leadId}`} className="block p-3">
              <div className="flex items-center justify-between"><h2 className="font-bold">{w.leadId}</h2><LeadBadge status={w.status} /></div>
              <div className="mt-3"><StepsDone wall={w}><span className="flex items-center">Submitted {formatDate(w.createdAt)} <ChevronRight size={16} aria-hidden="true" /></span></StepsDone></div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
