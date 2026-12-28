import { useEffect, useState } from 'react';
import { LockKeyhole, Smartphone } from 'lucide-react';
import { fieldErrors, requestOtpSchema, verifyOtpSchema } from '@merawall/shared';
import { Button, TextInput } from '@merawall/ui';
import { env } from '../config/env.js';
import { api, setToken } from '../lib/api.js';
import { useSession } from '../session.jsx';

const digits = (value, max) => value.replace(/\D/g, '').slice(0, max);

/**
 * Mobile number, then OTP. `children(sent, mobile)` draws the heading. In demo mode `demoNote` explains which
 * numbers work, and `demoNumbers` ([{ label, mobile }]) fills one in. `large` (login screens of the apps): taller
 * fields with an icon in place of the label, and a gradient button. `signUp` ([{ key, label, icon, autoComplete, max }]):
 * profile fields to fill in first; they are saved once the number is confirmed. `below` shows under the first step.
 */
export function OtpForm({ children, demoNote = 'Any valid 10-digit number opens with sample data.', demoNumbers = [], large = false, signUp, below }) {
  const { signIn } = useSession();
  const [mobile, setMobile] = useState('');
  const [profile, setProfile] = useState({});
  const [missing, setMissing] = useState({});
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
    const session = await api('~/auth/otp/verify', { method: 'POST', body });
    if (signUp) {
      setToken(session.token);
      const { user } = session;
      // The account exists by now. If this fails, the person is signed in and can still fill in the profile there.
      session.user = await api('~/profile', { method: 'PUT', body: { ...user, whatsapp: user.whatsapp || mobile, ...profile } }).catch(() => user);
    }
    signIn(session);
  });

  /** Every profile field is required. */
  function profileComplete() {
    const found = Object.fromEntries((signUp ?? []).filter((f) => !profile[f.key]?.trim()).map((f) => [f.key, `${f.label} is required`]));
    setMissing(found);
    return Object.keys(found).length === 0;
  }

  function submit(e) {
    e.preventDefault();
    if (sent) confirmOtp();
    else if (profileComplete()) sendOtp();
  }

  const icon = (Icon) => large && <Icon size={19} className="shrink-0 text-brand" aria-hidden="true" />;
  const tall = large ? (signUp && !sent ? 'min-h-[42px] !py-1' : 'min-h-[50px]') : '';

  return (
    <div>
      {children(sent, mobile)}
      <form onSubmit={submit} noValidate className={`${signUp && !sent ? 'space-y-3' : 'space-y-4'} ${large ? '[&_label]:sr-only' : ''}`}>
        {sent ? (
          <TextInput key="otp" label="OTP" prefix={icon(LockKeyhole)} autoFocus inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(digits(e.target.value, 6))} error={error} className={`text-center text-base tracking-[0.4em] ${tall}`} />
        ) : (
          <>
            {signUp?.map(({ key, label, icon: Icon, autoComplete, max }) => (
              <TextInput key={key} label={label} placeholder={label} prefix={icon(Icon)} autoComplete={autoComplete} maxLength={max} value={profile[key] ?? ''} onChange={(e) => { setProfile({ ...profile, [key]: e.target.value }); setMissing({ ...missing, [key]: undefined }); }} error={missing[key]} className={tall} />
            ))}
            <TextInput key="mobile" label="Mobile number" prefix={large ? <span className="flex items-center gap-2.5">{icon(Smartphone)}+91</span> : '+91'} type="tel" autoComplete="tel-national" value={mobile} onChange={(e) => setMobile(e.target.value)} error={error} placeholder={large ? 'Mobile number' : '10-digit number'} className={tall} />
          </>
        )}
        {sent && devOtp && <p className="rounded-xl bg-[#FEEDB9] px-3 py-2 text-xs text-[#6B4300]">{env.isDemo ? 'Demo mode' : 'Development mode'}. Your OTP is <strong>{devOtp}</strong></p>}
        <Button type="submit" className={large ? `${signUp && !sent ? 'min-h-[44px]' : 'min-h-[50px]'} w-full bg-gradient-to-r from-brand-ticker via-brand to-brand-dark text-sm shadow-[0_8px_18px_-6px_rgba(111,36,29,0.55)]` : 'w-full'} loading={busy}>{sent ? 'Verify and continue' : 'Send OTP'}</Button>
      </form>
      {!sent && below}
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
