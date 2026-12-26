import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Owner', required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  leadId: String,
  paymentId: String,
  readAt: Date,
}, { timestamps: true });

schema.index({ owner: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', schema);
