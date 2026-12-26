import { LEAD_STATUS_META } from './lead-status.js';
import { monthlyRent } from './wall.js';

export function summarizeWalls(walls) {
  const inGroup = (group) => walls.filter((w) => LEAD_STATUS_META[w.status].group === group);
  const approved = inGroup('APPROVED');
  return {
    total: walls.length,
    underReview: inGroup('REVIEW').length,
    approved: approved.length,
    rejected: inGroup('REJECTED').length,
    estimatedMonthlyRent: approved.reduce((sum, w) => sum + monthlyRent(w.rent), 0),
  };
}
