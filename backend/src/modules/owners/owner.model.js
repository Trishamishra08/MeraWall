import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  mobile: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  whatsapp: { type: String, default: '' },
  city: { type: String, default: '' },
}, { timestamps: true });

export const Owner = mongoose.model('Owner', schema);
