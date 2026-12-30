import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  mobile: { type: String, required: true, unique: true },
  name: { type: String, default: '' },
  whatsapp: { type: String, default: '' },
  city: { type: String, default: '' },
  location: { type: new mongoose.Schema({ lat: Number, lng: Number }, { _id: false }), default: null },
  /** Storage key of the profile picture. */
  photo: { type: String, default: '' },
}, { timestamps: true });

export const Owner = mongoose.model('Owner', schema);
