import { env } from '../config/env.js';
import { badRequest } from '../core/errors.js';

/** SMS port. `check` refuses a number before a code is made; `exposesOtp` also returns the code to the app. Add a real provider (MSG91, Twilio, ...) here; callers do not change. */
const drivers = {
  console: {
    exposesOtp: true,
    check() {},
    async sendOtp(mobile, otp) {
      console.log(`[sms] OTP for ${mobile}: ${otp}`);
    },
  },
  /** For a trial on a server without SMS: the code is shown on the screen, but only for the numbers in OTP_TEST_NUMBERS. */
  test: {
    exposesOtp: true,
    check(mobile) {
      if (!env.otpTestNumbers.includes(mobile)) throw badRequest('SMS is not connected yet. Only test numbers can sign in for now.');
    },
    async sendOtp() {},
  },
};

export const sms = drivers[env.otpDriver];
if (!sms) throw new Error(`Unknown OTP_DRIVER "${env.otpDriver}"`);
