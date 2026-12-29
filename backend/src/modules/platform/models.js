/** Records used by the panels and the Advertiser App. The rules for them are in packages/platform. */
import mongoose from 'mongoose';
import { BOOKING_STATUS, INVOICE_STATUS, STAFF_ROLE } from '@merawall/shared';

const { Schema } = mongoose;
const { Mixed } = Schema.Types;
const need = { type: String, required: true };
const model = (name, fields, ...indexes) => {
  const schema = new Schema(fields, { timestamps: true, minimize: false });
  indexes.forEach((i) => schema.index(i));
  return mongoose.model(name, schema);
};

export const Staff = model('Staff', {
  staffId: { ...need, unique: true }, email: { ...need, unique: true }, passwordHash: need, name: need, mobile: { type: String, default: '' }, role: { ...need, enum: Object.keys(STAFF_ROLE) },
  branchId: { type: String, default: '' }, active: { type: Boolean, default: true },
});
export const Branch = model('Branch', { branchId: { ...need, unique: true }, name: need, city: need, districts: [String], active: { type: Boolean, default: true } });
export const Advertiser = model('Advertiser', {
  advertiserId: { ...need, unique: true }, mobile: { ...need, unique: true }, name: String, company: String, whatsapp: String, city: String, gstin: String,
  active: { type: Boolean, default: true }, saved: [String], deletedAt: Date,
});
export const Booking = model('Booking', {
  bookingId: { ...need, unique: true }, leadId: need, advertiserId: need, status: { ...need, enum: Object.keys(BOOKING_STATUS) }, source: String,
  adMedium: need, startDate: need, months: { type: Number, required: true }, message: String, pricePerMonth: Number, quoteNote: String, closeReason: String, proofKey: String,
  history: [{ _id: false, status: String, at: Date, by: String }],
}, { leadId: 1, status: 1 }, { advertiserId: 1, createdAt: -1 });
export const Invoice = model('Invoice', {
  invoiceId: { ...need, unique: true }, bookingId: { ...need, unique: true }, advertiserId: need, leadId: need, amount: { type: Number, required: true },
  status: { ...need, enum: Object.keys(INVOICE_STATUS) }, paidAt: Date, reference: String,
}, { advertiserId: 1 });
export const Alert = model('Alert', { to: need, type: need, title: need, body: need, link: String, read: { type: Boolean, default: false } }, { to: 1, createdAt: -1 });
export const Activity = model('Activity', { at: Date, byId: String, by: String, role: String, action: need, target: String, detail: String }, { createdAt: -1 });
export const Content = model('Content', { key: { ...need, unique: true }, data: Mixed });
