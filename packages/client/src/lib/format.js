import { RENT_PERIODS, formatRupees } from '@merawall/shared';

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatSize = ({ lengthFt, heightFt }) => `${lengthFt} ft (L) × ${heightFt} ft (H)`;
export const formatRent = ({ amount, period }) => `${formatRupees(amount)} / ${RENT_PERIODS[period]}`;
export const formatPlace = ({ city, state }) => `${city}, ${state}`;
export const mapsLink = ({ lat, lng }) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
export const whatsappLink = (number, text) => `https://wa.me/91${number}?text=${encodeURIComponent(text)}`;
