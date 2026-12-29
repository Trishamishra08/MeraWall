import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  sentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const Otp = mongoose.model('Otp', schema, 'signin_otps');

/** How many OTPs a number was sent in the current hour, and wrong passwords per staff email. Kept apart, because an OTP is deleted once used. */
const OtpCount = mongoose.model('OtpCount', new mongoose.Schema({ _id: String, count: Number, expiresAt: { type: Date, expires: 0 } }), 'signin_otp_counts');

export const clearCount = (key) => OtpCount.deleteOne({ _id: key });

export async function countOtp(key, windowMs) {
  const now = new Date();
  const running = { $gt: ['$expiresAt', now] };
  const step = () => OtpCount.findOneAndUpdate(
    { _id: key },
    [{ $set: { count: { $cond: [running, { $add: ['$count', 1] }, 1] }, expiresAt: { $cond: [running, '$expiresAt', new Date(now.getTime() + windowMs)] } } }],
    { upsert: true, returnDocument: 'after', updatePipeline: true },
  );
  // Two first requests can race on the upsert; the loser simply retries.
  return (await step().catch((err) => (err.code === 11000 ? step() : Promise.reject(err)))).count;
}
