import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PushCard, api, formatDate, useApi } from '@merawall/client';
import { Card } from '@merawall/ui';
import { Loaded, Page } from '../ui/parts.jsx';

export function AlertsPage() {
  const list = useApi('~/notifications');
  const unread = list.data?.unread ?? 0;
  useEffect(() => { if (unread) api('~/notifications/read', { method: 'POST' }).catch(() => {}); }, [unread]);
  return (
    <Page title="Notifications">
      <PushCard />
      <Loaded from={list}>
        {({ items }) => (items.length === 0 ? <Card className="p-8 text-center text-sm text-ink-soft">Nothing here yet.</Card> : (
          <ul className="space-y-2">{items.map((n) => <li key={n.id}><Card as={Link} to={n.link} className={`block p-3 text-xs ${n.read ? '' : '!bg-brand-tint'}`}><span className="flex justify-between gap-3"><strong className="text-[13px]">{n.title}</strong><time dateTime={n.createdAt} className="text-[11px] text-ink-soft">{formatDate(n.createdAt)}</time></span>{n.body}</Card></li>)}</ul>
        ))}
      </Loaded>
    </Page>
  );
}
