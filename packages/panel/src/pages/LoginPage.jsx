import { Navigate, useLocation } from 'react-router-dom';
import { Logo, OtpForm, useSession } from '@merawall/client';
import { Card, Skyline } from '@merawall/ui';

export function LoginPage({ title, demoNumbers }) {
  const { status } = useSession();
  const { state } = useLocation();
  if (status === 'signedIn') return <Navigate to={state?.from ?? '/'} replace />;
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-cream-deep p-4">
      <title>{`${title} | Mera Wall`}</title>
      <Skyline className="absolute inset-x-0 bottom-0 h-28 w-full" />
      <Card className="relative w-full max-w-[400px] p-6">
        <Logo width="130" height="65" className="mx-auto mb-3" />
        <OtpForm demoNote="Choose a sample person:" demoNumbers={demoNumbers}>
          {(sent, mobile) => (
            <>
              <h1 className="text-center font-heading text-xl font-semibold text-brand-dark">{sent ? 'Enter the OTP' : title}</h1>
              <p className="mb-5 mt-1 text-center text-xs text-ink-soft">{sent ? `We sent a 6-digit code to +91 ${mobile}.` : 'Staff only. Sign in with your registered mobile number.'}</p>
            </>
          )}
        </OtpForm>
      </Card>
    </main>
  );
}
