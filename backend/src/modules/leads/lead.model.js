import mongoose from 'mongoose';
import { AD_MEDIUMS, FACINGS, LEAD_STATUS, OWNERSHIPS, RENT_PERIODS, WALL_TYPES } from '@merawall/shared';

const { Schema } = mongoose;
const oneOf = (obj) => ({ type: String, enum: Object.keys(obj), required: true });

const schema = new Schema({
  leadId: { type: String, required: true, unique: true },
  clientRef: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'Owner', required: true },
  contact: {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    whatsapp: { type: String, required: true },
  },
  address: {
    line: { type: String, required: true },
    city: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  location: { lat: { type: Number, required: true }, lng: { type: Number, required: true } },
  wallType: oneOf(WALL_TYPES),
  adMedium: oneOf(AD_MEDIUMS),
  ownership: oneOf(OWNERSHIPS),
  facing: oneOf(FACINGS),
  size: {
    lengthFt: { type: Number, required: true },
    heightFt: { type: Number, required: true },
    areaSqFt: { type: Number, required: true },
  },
  rent: { amount: { type: Number, required: true }, period: oneOf(RENT_PERIODS) },
  media: [{ _id: false, slot: String, kind: String, key: String }],
  status: { ...oneOf(LEAD_STATUS), default: LEAD_STATUS.NEW },
  history: [{ _id: false, status: String, at: Date, by: String }],
  rejectionReason: String,
  // Staff-only: never included in owner views.
  // The Admin Panel rings while this is true. Leads from before this field existed do not ring.
  awaitingAccept: { type: Boolean, default: false },
  accepted: Schema.Types.Mixed, // { by, at }
  duplicateOf: String,
  branchId: { type: String, default: '' },
  assignedTo: { type: String, default: '' },
  remarks: [{ _id: false, at: Date, by: String, text: String }],
  visitAt: String,
  visit: Schema.Types.Mixed,
  agreement: Schema.Types.Mixed,
  published: { type: Boolean, default: true },
  bookingId: { type: String, default: '' },
}, { timestamps: true });

schema.index({ owner: 1, clientRef: 1 }, { unique: true });
schema.index({ owner: 1, createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });
schema.index({ status: 1, 'address.city': 1, createdAt: -1 });
schema.index({ branchId: 1, createdAt: -1 });
schema.index({ assignedTo: 1 });
// Asked every few seconds by every open panel.
schema.index({ awaitingAccept: 1 }, { partialFilterExpression: { awaitingAccept: true } });
schema.index({ 'contact.mobile': 1, 'address.pincode': 1 });

export const Lead = mongoose.model('Lead', schema);
