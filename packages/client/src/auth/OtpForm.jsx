import { useEffect, useState } from 'react';
import { fieldErrors, requestOtpSchema, verifyOtpSchema } from '@merawall/shared';
import { Button, TextInput } from '@merawall/ui';
import { env } from '../config/env.js';
import { api } from '../lib/api.js';
import { useSession } from '../session.jsx';

const digits = (value, max) => value.replace(/\D/g, '').slice(0, max);

/**
 * Mobile number, then OTP. `children(sent, mobile)` draws the heading. In demo mode `demoNote` explains which
 * numbers work, and `demoNumbers` ([{ label, mobile }]) fills one in.
 */
export function OtpForm({ children, demoNote = 'Any valid 10-digit number opens with sample data.', demoNumbers = [] }) {
  const { signIn } = useSession();
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (wait <= 0) return undefined;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function run(schema, input, action) {
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      setError(Object.values(fieldErrors(parsed.error))[0]);
      return;
    }
    setError('');
    setBusy(true);
    try {
      await action(parsed.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const sendOtp = () => run(requestOtpSchema, { mobile }, async (body) => {
    const res = await api('~/auth/otp/request', { method: 'POST', body });
    setSent(true);
    setOtp('');
    setDevOtp(res.devOtp ?? '');
    setWait(res.resendInSeconds);
  });

  const confirmOtp = () => run(verifyOtpSchema, { mobile, otp }, async (body) => {
    signIn(await api('~/auth/otp/verify', { method: 'POST', body }));
  });

  function submit(e) {
    e.preventDefault();
    if (sent) confirmOtp();
    else sendOtp();
  }

  return (
    <div>
      {children(sent, mobile)}
      <form onSubmit={submit} noValidate className="space-y-4">
        {sent ? (
          <TextInput key="otp" label="OTP" autoFocus inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(digits(e.target.value, 6))} error={error} className="text-center text-base tracking-[0.4em]" />
        ) : (
          <TextInput key="mobile" label="Mobile number" prefix="+91" type="tel" autoComplete="tel-national" value={mobile} onChange={(e) => setMobile(digits(e.target.value, 10))} error={error} placeholder="10-digit number" />
        )}
        {sent && devOtp && <p className="rounded-xl bg-[#FEEDB9] px-3 py-2 text-xs text-[#6B4300]">{env.isDemo ? 'Demo mode' : 'Development mode'}. Your OTP is <strong>{devOtp}</strong></p>}
        <Button type="submit" className="w-full" loading={busy}>{sent ? 'Verify and continue' : 'Send OTP'}</Button>
      </form>
      {env.isDemo && !sent && (
        <div className="mt-4 text-center text-[11px] text-ink-soft">
          <p>Demo mode. {demoNote}</p>
          {demoNumbers.length > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {demoNumbers.map((d) => <button key={d.mobile} type="button" onClick={() => { setMobile(d.mobile); setError(''); }} className="rounded-lg border border-cream-line bg-white px-2 py-1.5 text-left hover:bg-brand-tint"><span className="block font-semibold text-ink">{d.label}</span>{d.mobile}</button>)}
            </div>
          )}
        </div>
      )}
      {sent && (
        <div className="mt-3 flex justify-between">
          <Button variant="ghost" className="px-2 text-xs" onClick={() => { setSent(false); setError(''); }}>Change number</Button>
          <Button variant="ghost" className="px-2 text-xs" disabled={wait > 0 || busy} onClick={sendOtp}>{wait > 0 ? `Resend in ${wait}s` : 'Resend OTP'}</Button>
        </div>
      )}
    </div>
  );
}
