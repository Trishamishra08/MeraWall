import { FACINGS, LEAD_STATUS, WALL_TYPES } from '@merawall/shared';

export const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'REVIEW', label: 'Under Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'BOOKED', label: 'Booked' },
  { value: 'REJECTED', label: 'Rejected' },
];

const KEYS = ['search', 'show', 'type', 'city'];
/** The filter lives in the address of My Walls, so Home, the bottom bar and the back button all work with it. */
export const readFilter = (params) => Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? '']));
export const toQuery = (filter) => new URLSearchParams(KEYS.filter((k) => filter[k]).map((k) => [k, filter[k]]));

const BOOKED = [LEAD_STATUS.BOOKED, LEAD_STATUS.ACTIVE];
/** Booked walls are approved too, so they count in both filters. */
export const hasStatus = (wall, show) => !show || (show === 'BOOKED' ? BOOKED.includes(wall.status) : wall.group === show);

/** Everything except the status. Every typed word must be found, so "indore shop" works. */
export function matches(wall, { search, type, city }) {
  const { line, city: wallCity, district, state, pincode } = wall.address;
  const text = [wall.leadId, WALL_TYPES[wall.wallType], FACINGS[wall.facing], line, wallCity, district, state, pincode].join(' ').toLowerCase();
  return (!type || wall.wallType === type) && (!city || wallCity === city) && search.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** `walls` is null while they load. */
export const citiesOf = (walls) => [...new Set((walls ?? []).map((w) => w.address.city))].sort();
