import mongoose from 'mongoose';

/** Rent paid (or due) to an owner. Written by the Admin Panel; owners only read. */
const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Owner', required: true, index: true },
  leadId: { type: String, required: true },
  amount: { type: Number, required: true },
  periodLabel: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'PAID'], default: 'PENDING' },
  paidAt: Date,
  reference: String,
}, { timestamps: true });

schema.index({ leadId: 1, periodLabel: 1 }, { unique: true });

export const Payment = mongoose.model('Payment', schema);
