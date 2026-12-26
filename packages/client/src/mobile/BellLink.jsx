import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApi } from '../lib/useApi.js';

/** Opens Notifications from any header; the dot means there is something unread. */
export function BellLink() {
  const unread = useApi('~/notifications').data?.unread ?? 0;
  return (
    <Link to="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} className="relative flex size-9 items-center justify-center rounded-full">
      <Bell size={19} aria-hidden="true" />
      {unread > 0 && <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full border-2 border-cream bg-brand" />}
    </Link>
  );
}
