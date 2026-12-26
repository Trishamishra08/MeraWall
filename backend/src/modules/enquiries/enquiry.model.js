import mongoose from 'mongoose';
import { ENQUIRY_STATUS, ENQUIRY_TYPES } from '@merawall/shared';

const schema = new mongoose.Schema({
  enquiryId: { type: String, required: true, unique: true },
  type: { type: String, enum: Object.keys(ENQUIRY_TYPES), required: true },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  company: String,
  city: String,
  wallId: String,
  message: { type: String, required: true },
  status: { type: String, enum: Object.keys(ENQUIRY_STATUS), default: 'NEW' },
  note: String,
  handledBy: String,
}, { timestamps: true });

export const Enquiry = mongoose.model('Enquiry', schema);
