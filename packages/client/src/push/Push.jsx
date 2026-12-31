import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@merawall/ui';
import { areaKey } from '../lib/api.js';
import { announceUpdate } from '../lib/useApi.js';
import { useSession } from '../session.jsx';
import { needsHomeScreen, pushState, registerPush, turnOnPush } from './push.js';

const LATER_MS = 7 * 86_400_000;
/** A browser that has never used notifications first connects to its push service. */
const WAIT = 'One moment. The first time can take up to a minute.';
const FAILED = 'Notifications could not be turned on. Check your internet and try again.';

function useTurnOn() {
  const [state, setState] = useState(pushState);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function turnOn() {
    setBusy(true);
    setError('');
    try { setState(await turnOnPush()); } catch (err) { console.error(err); setError(FAILED); } finally { setBusy(false); }
  }
  return { state, busy, error, turnOn };
}

const Box = ({ title, text, error, children }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-cream-line bg-white p-3.5 shadow-card">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><BellRing size={17} aria-hidden="true" /></span>
    <div className="min-w-0 flex-1"><p className="text-[13px] font-semibold">{title}</p><p className="text-[11px] text-ink-soft">{text}</p>{error && <p role="alert" className="mt-1 text-[11px] font-medium text-[#A3161A]">{error}</p>}</div>
    {children}
  </div>
);

/** On the notifications page: always says how things stand. */
export function PushCard({ className = '' }) {
  const { state, busy, error, turnOn } = useTurnOn();
  const words = {
    ask: ['Get notifications', 'Also when Mera Wall is closed.'],
    on: ['Notifications are on', 'This device tells you the news, also when Mera Wall is closed.'],
    blocked: ['Notifications are blocked', 'Allow them for this website in the settings of your browser, then load the page again.'],
    off: needsHomeScreen() && ['Get notifications on your iPhone', 'Press Share, then "Add to Home Screen", and open Mera Wall from there.'],
  }[state];
  if (!words) return null;
  return <div className={className}><Box title={words[0]} text={busy ? WAIT : words[1]} error={error}>{state === 'ask' && <Button className="!min-h-9 !px-3 text-xs" loading={busy} onClick={turnOn}>Turn on</Button>}</Box></div>;
}

/** Once in every layout: keeps this device registered, listens to push-sw.js, and offers notifications to those who have not decided. */
export function PushPrompt({ className = '' }) {
  const { status } = useSession();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { state, busy, error, turnOn } = useTurnOn();
  const [later, setLater] = useState(() => Date.now() - Number(localStorage.getItem(areaKey('pushLater'))) < LATER_MS);
  const signedIn = status === 'signedIn';

  // After every sign-in, because the token belongs to the sign-in. The bell works without it.
  useEffect(() => { if (signedIn && pushState() === 'on') registerPush().catch((err) => console.warn('Notifications', err)); }, [signedIn]);

  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) return undefined;
    const hear = ({ data }) => {
      if (data?.merawall === 'news') announceUpdate();
      if (data?.merawall === 'open') navigate(data.link);
    };
    worker.addEventListener('message', hear);
    return () => worker.removeEventListener('message', hear);
  }, [navigate]);

  if (!signedIn || later || state !== 'ask' || pushState() !== 'ask' || pathname === '/notifications') return null;
  const close = () => { localStorage.setItem(areaKey('pushLater'), Date.now()); setLater(true); };
  return (
    <div className={className}>
      <Box title="Turn on notifications?" text={busy ? WAIT : 'Hear about news at once, also when Mera Wall is closed.'} error={error}>
        <Button className="!min-h-9 !px-3 text-xs" loading={busy} onClick={turnOn}>Turn on</Button>
        <button type="button" aria-label="Not now" onClick={close} className="-m-1 flex size-9 shrink-0 items-center justify-center text-ink-soft"><X size={17} /></button>
      </Box>
    </div>
  );
}
