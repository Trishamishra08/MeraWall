import { LEAD_STATUS_META, buildTimeline } from '@merawall/shared';
import { toMediaView } from '../media/media.service.js';

/** What an owner may see. Staff-only fields are left out on purpose. */
export function toOwnerLeadView(lead) {
  const media = lead.media.map(toMediaView);
  return {
    leadId: lead.leadId,
    status: lead.status,
    group: LEAD_STATUS_META[lead.status].group,
    contact: { name: lead.contact.name, mobile: lead.contact.mobile, whatsapp: lead.contact.whatsapp },
    address: {
      line: lead.address.line, city: lead.address.city, district: lead.address.district,
      state: lead.address.state, pincode: lead.address.pincode,
    },
    location: { lat: lead.location.lat, lng: lead.location.lng },
    wallType: lead.wallType,
    adMedium: lead.adMedium,
    ownership: lead.ownership,
    facing: lead.facing,
    size: { lengthFt: lead.size.lengthFt, heightFt: lead.size.heightFt, areaSqFt: lead.size.areaSqFt },
    rent: { amount: lead.rent.amount, period: lead.rent.period },
    cover: media.find((m) => m.slot === 'front')?.url ?? null,
    media,
    timeline: buildTimeline(lead.history.map(({ status, at }) => ({ status, at }))),
    rejectionReason: lead.rejectionReason ?? null,
    createdAt: lead.createdAt,
  };
}
