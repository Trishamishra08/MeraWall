import { useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { notificationLink } from '@merawall/shared';
import { Card, EmptyState, ErrorState, Spinner } from '@merawall/ui';
import { api } from '../lib/api.js';
import { formatDate } from '../lib/format.js';
import { useApi } from '../lib/useApi.js';
import { PushCard } from '../push/Push.jsx';
import { PageHeader } from './PageHeader.jsx';

export function NotificationsPage({ empty }) {
  const { data, error, loading, reload } = useApi('~/notifications');
  const unread = data?.unread ?? 0;

  // Opening the page counts as reading. The highlight stays until the next visit.
  useEffect(() => {
    if (unread) api('~/notifications/read', { method: 'POST' }).catch(() => {});
  }, [unread]);

  return (
    <>
      <PageHeader title="Notifications" />
      <PushCard className="px-4 pt-3" />
      {loading && <Spinner />}
      {error && <ErrorState message={error.message} onRetry={reload} />}
      {data?.items.length === 0 && <EmptyState icon={Bell} title="Nothing here yet" text={empty} />}
      <ul className="space-y-2.5 px-4 pt-3">
        {data?.items.map((n) => (
          <li key={n.id}>
            <Card as={Link} to={notificationLink(n)} className={`flex gap-3 p-3.5 ${n.read ? '' : '!bg-brand-tint'}`}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream-deep text-brand"><Bell size={19} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2"><h2 className="text-[13px] font-semibold">{n.title}{!n.read && <span className="sr-only"> (new)</span>}</h2><time dateTime={n.createdAt} className="shrink-0 text-[10px] text-ink-soft">{formatDate(n.createdAt)}</time></div>
                <p className="text-[11px] text-ink-soft">{n.body}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
