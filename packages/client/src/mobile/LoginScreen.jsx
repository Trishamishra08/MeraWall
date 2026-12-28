import { Navigate, useLocation } from 'react-router-dom';
import { OtpForm } from '../auth/OtpForm.jsx';
import { Logo } from '../Logo.jsx';
import { useSession } from '../session.jsx';
import { BannerSlider } from './BannerSlider.jsx';
import { LoginBanner } from './LoginBanner.jsx';

const STANDARD = [<LoginBanner key="standard" />];

/** Several `banners` become a slider. All need a 5:3 picture with pb-5 below, like LoginBanner. */
export function LoginScreen({ title, text, banners = STANDARD }) {
  const { status } = useSession();
  const location = useLocation();
  if (status === 'signedIn') return <Navigate to={location.state?.from ?? '/'} replace />;
  return (
    <div className="flex min-h-dvh flex-col">
      <BannerSlider slides={banners} />
      <main className="relative -mt-5 flex-1 rounded-t-[20px] bg-white px-5 pb-8 pt-6">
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
