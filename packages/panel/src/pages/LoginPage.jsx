import { Navigate, useLocation } from 'react-router-dom';
import { PANELS, loginSchema } from '@merawall/shared';
import { DEMO_PASSWORD, Logo, env, send, useForm, useSession } from '@merawall/client';
import { Button, Card, Skyline, TextInput } from '@merawall/ui';
import { Problem } from '../ui/parts.jsx';

/** The other panels a person may have been looking for. The Super Admin's is not advertised. */
const othersThan = (panel) => (panel === 'super-admin' ? [] : Object.keys(PANELS).filter((p) => p !== panel && p !== 'super-admin'));

/** `demoPeople` ([{ label, email }]) are offered in demo mode only. */
export function LoginPage({ panel, demoPeople = [] }) {
  const title = PANELS[panel];
  const others = othersThan(panel);
  const { status, signIn } = useSession();
  const { state } = useLocation();
  const f = useForm({ email: '', password: '' }, loginSchema);
  if (status === 'signedIn') return <Navigate to={state?.from ?? '/'} replace />;
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-cream-deep p-4">
      <title>{`${title} | Mera Wall`}</title>
      <Skyline className="absolute inset-x-0 bottom-0 h-28 w-full" />
      <Card className="relative w-full max-w-[400px] p-6">
        <Logo width="130" height="65" className="mx-auto mb-3" />
        <h1 className="text-center font-heading text-xl font-semibold text-brand-dark">{title}</h1>
        <p className="mb-5 mt-1 text-center text-xs text-ink-soft">Staff only. Sign in with your email and password.</p>
        <form noValidate className="space-y-4" onSubmit={f.submit(async (v) => signIn(await send('/auth/login', v)))}>
          <TextInput label="Email" type="email" autoComplete="username" startEmpty {...f.bind('email')} />
          <TextInput label="Password" type="password" autoComplete="current-password" startEmpty {...f.bind('password')} />
          <Problem>{f.error}</Problem>
          <Button type="submit" className="w-full" loading={f.busy}>Sign in</Button>
        </form>
        <p className="mt-3 text-center text-[11px] text-ink-soft">Forgot your password? Ask your admin to set a new one.</p>
        {others.length > 0 && (
          <p className="mt-3 border-t border-cream-line pt-3 text-center text-[11px] text-ink-soft">
            Go to: {others.map((p, i) => <span key={p}>{i > 0 && ' | '}<a href={`/${p}/`} className="inline-block py-1 font-semibold text-brand underline">{PANELS[p]}</a></span>)}
          </p>
        )}
        {env.isDemo && (
          <div className="mt-4 text-center text-[11px] text-ink-soft">
            <p>Demo mode. Choose a sample person:</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {demoPeople.map((d) => <button key={d.email} type="button" onClick={() => f.set({ email: d.email, password: DEMO_PASSWORD })} className="rounded-lg border border-cream-line bg-white px-2 py-1.5 text-left hover:bg-brand-tint"><span className="block font-semibold text-ink">{d.label}</span><span className="block truncate">{d.email}</span></button>)}
            </div>
          </div>
        )}
      </Card>
    </main>
  );
}
