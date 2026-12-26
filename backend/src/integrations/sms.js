import { env } from '../config/env.js';

/** SMS port. Add a real provider (MSG91, Twilio, ...) here; callers do not change. */
const drivers = {
  console: {
    exposesOtp: true,
    async sendOtp(mobile, otp) {
      console.log(`[sms] OTP for ${mobile}: ${otp}`);
    },
  },
};

export const sms = drivers[env.otpDriver];
if (!sms) throw new Error(`Unknown OTP_DRIVER "${env.otpDriver}"`);
