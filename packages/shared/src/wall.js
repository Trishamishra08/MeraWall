const options = (obj) => Object.freeze(Object.entries(obj).map(([value, label]) => ({ value, label })));

export const WALL_TYPES = Object.freeze({ HOUSE: 'House Wall', SHOP: 'Shop Wall', BUILDING: 'Building Wall' });
export const AD_MEDIUMS = Object.freeze({ BANNER: 'Banner', PAINTING: 'Wall Painting', BOTH: 'Banner or Painting' });
export const OWNERSHIPS = Object.freeze({ OWN: 'Own', RENTED: 'Rented' });
export const FACINGS = Object.freeze({ MAIN_ROAD: 'Main Road', HIGHWAY: 'Highway', MARKET: 'Market' });
export const RENT_PERIODS = Object.freeze({ MONTHLY: 'month', YEARLY: 'year' });

export const WALL_TYPE_OPTIONS = options(WALL_TYPES);
export const AD_MEDIUM_OPTIONS = options(AD_MEDIUMS);
export const OWNERSHIP_OPTIONS = options(OWNERSHIPS);
export const FACING_OPTIONS = options(FACINGS);
export const RENT_PERIOD_OPTIONS = options({ MONTHLY: 'Monthly', YEARLY: 'Yearly' });

export const PHOTO_SLOTS = Object.freeze([
  { key: 'front', label: 'Front Wall Photo', hint: 'Stand straight in front of the wall' },
  { key: 'road', label: 'Road View Photo', hint: 'Show how the wall looks from the road' },
  { key: 'side', label: 'Side View Photo', hint: 'Take it from the left or right side' },
]);

export const MEDIA_LIMITS = Object.freeze({
  photoBytes: 10 * 1024 * 1024,
  videoBytes: 50 * 1024 * 1024,
});

export const monthlyRent = (rent) => (rent.period === 'YEARLY' ? Math.round(rent.amount / 12) : rent.amount);

export const formatRupees = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
