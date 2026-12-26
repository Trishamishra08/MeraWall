import { LEAD_STATUS_META } from '@merawall/shared';
import { StatusBadge } from '@merawall/ui';

/** Staff call a fresh registration a new lead; owners see it as submitted. */
export const statusLabel = (status) => (status === 'NEW' ? 'New Lead' : LEAD_STATUS_META[status].label);
export const LeadStatus = ({ status }) => <StatusBadge tone={LEAD_STATUS_META[status].tone}>{statusLabel(status)}</StatusBadge>;
