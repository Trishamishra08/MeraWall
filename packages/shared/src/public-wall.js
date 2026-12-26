import { LEAD_STATUS as S } from './lead-status.js';

/** Which walls the public may see, by list name. Everything else stays private. */
export const PUBLIC_LISTS = Object.freeze({ available: [S.AVAILABLE], booked: [S.BOOKED, S.ACTIVE] });
export const PUBLIC_STATUSES = Object.freeze(Object.values(PUBLIC_LISTS).flat());

export const isListed = (w) => PUBLIC_STATUSES.includes(w.status) && w.published !== false;

/** Never add the owner's name, phone, address line, PIN, exact location or rent here. */
export const publicWallFields = (w) => ({
  wallId: w.leadId,
  available: PUBLIC_LISTS.available.includes(w.status),
  wallType: w.wallType,
  adMedium: w.adMedium,
  facing: w.facing,
  size: { lengthFt: w.size.lengthFt, heightFt: w.size.heightFt, areaSqFt: w.size.areaSqFt },
  city: w.address.city,
  district: w.address.district,
  state: w.address.state,
});
