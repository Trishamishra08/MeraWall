import mongoose from 'mongoose';

/**
 * Where notifications are sent. Browsers and phone apps are kept in two collections, because Firebase wants a different message for each.
 * A token belongs to one sign-in and disappears with it. Unlike a sign-in token it is stored as it is: Firebase needs it,
 * and without the Firebase key nobody can use it.
 */
const model = (name, collection) => mongoose.model(name, new mongoose.Schema({
  token: { type: String, required: true },
  area: { type: String, required: true }, // owner, advertiser, or a panel
  audience: { type: String, required: true },
  subject: { type: String, required: true },
  session: { type: mongoose.Schema.Types.ObjectId, required: true },
  device: { type: String, default: '' },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true, collection })
  // One browser has one token, shared by every panel and app that is open in it.
  .index({ token: 1, area: 1 }, { unique: true }).index({ audience: 1, subject: 1 }).index({ session: 1 }));

export const PUSH_TOKENS = { web: model('WebPushToken', 'push_tokens_web'), app: model('AppPushToken', 'push_tokens_app') };

export const removePushTokens = (filter) => Promise.all(Object.values(PUSH_TOKENS).map((tokens) => tokens.deleteMany(filter)));
