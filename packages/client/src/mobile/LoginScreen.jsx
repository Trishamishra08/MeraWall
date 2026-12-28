import { Navigate, useLocation } from 'react-router-dom';
import wallPhoto from '../assets/login-wall.jpg';
import { OtpForm } from '../auth/OtpForm.jsx';
import { Logo } from '../Logo.jsx';
import { useSession } from '../session.jsx';

export function LoginScreen({ title, text }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'signedIn') return <Navigate to={location.state?.from ?? '/'} replace />;
  return (
    <div className="flex min-h-dvh flex-col">
      <img src={wallPhoto} alt="" className="h-[34dvh] w-full object-cover object-[70%_75%]" />
      <main className="relative -mt-6 flex-1 rounded-t-[28px] bg-white px-5 pb-8 pt-6">
        <Logo width="150" height="75" className="mx-auto mb-4 w-[150px]" />
        <div className="mx-auto max-w-sm">
          <OtpForm>
            {(sent, mobile) => (
              <>
                <h1 className="text-center font-heading text-[22px] font-semibold text-brand-dark">{sent ? 'Enter the OTP' : title}</h1>
                <p className="mb-5 mt-1 text-center text-xs text-ink-soft">{sent ? `We sent a 6-digit code to +91 ${mobile}.` : text}</p>
              </>
            )}
          </OtpForm>
        </div>
      </main>
    </div>
  );
}
