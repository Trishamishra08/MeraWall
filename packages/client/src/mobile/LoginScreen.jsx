import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { OtpForm } from '../auth/OtpForm.jsx';
import { useText } from '../content.jsx';
import { PolicyLinks } from '../PolicyLinks.jsx';
import { Logo } from '../Logo.jsx';
import { useSession } from '../session.jsx';
import { BannerSlider } from './BannerSlider.jsx';
import { LoginBanner } from './LoginBanner.jsx';

const STANDARD = [<LoginBanner key="standard" />];
const EDGE = 'M0 36C2 20 20 10 50 10C96 10 130 20 180 20S264 10 310 10C340 10 358 20 360 36';

/** Continues the picture below its end with its own reflection, which shows only in the two corners beside the curve. */
const Slide = ({ children }) => <div className="overflow-hidden bg-brand pb-[30px]"><div className="[-webkit-box-reflect:below]">{children}</div></div>;

/**
 * The curve of the white form with a thin maroon edge, and the floating logo in its dip. It starts 6px above the end of
 * the picture and covers none of it but the part behind the logo. The logo turns once when `banner` changes.
 */
function Curve({ banner }) {
  const logo = useRef(null);
  const shown = useRef(banner);
  const turning = useRef(null);
  useEffect(() => {
    if (shown.current === banner) return;
    shown.current = banner;
    if (turning.current?.playState === 'running' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    turning.current = logo.current.animate({ transform: ['rotate(0deg) scale(1)', 'rotate(180deg) scale(0.88)', 'rotate(360deg) scale(1)'] }, { duration: 650, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' });
  }, [banner]);
  return (
    <div className="pointer-events-none relative z-10 -mt-9 h-9">
      <svg viewBox="0 0 360 36" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
        <path d={EDGE} className="fill-none stroke-brand" strokeWidth="6" vectorEffect="non-scaling-stroke" />
        <path d={EDGE} className="fill-white" />
      </svg>
      {/* Covers the hairline that shows where the curve meets the form when the banner's height is not a whole pixel. */}
      <div className="absolute inset-x-0 -bottom-0.5 h-1 bg-white" />
      <div className="absolute left-1/2 top-[30px] -translate-x-1/2 -translate-y-1/2">
        <div className="logo-float relative flex size-[88px] items-center justify-center rounded-full bg-white shadow-[0_8px_22px_-4px_rgba(111,36,29,0.35)]">
          <div ref={logo}><Logo width="72" height="36" className="w-[72px]" /></div>
        </div>
      </div>
    </div>
  );
}

/** After signing in: the page the person wanted, for example a wall from the website. Not Profile, because that is where they signed out. */
const pageAfter = (from) => (from && from !== '/profile' ? from : '/');

/**
 * Serves /login and /signup. Both use the OTP; signing up also asks for the fields in `signUp`. `texts`: 'o' or 'a', the app's part of TEXTS.
 * Several `banners` become a slider. All need a 5:3 picture, like LoginBanner.
 */
export function LoginScreen({ texts, signUp, banners = STANDARD }) {
  const { status } = useSession();
  const t = useText();
  const location = useLocation();
  const [banner, setBanner] = useState(0);
  const joining = location.pathname === '/signup';
  const heading = `${texts}.${joining ? 'signup' : 'login'}`;
  if (status === 'signedIn') return <Navigate to={pageAfter(location.state?.from)} replace />;
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <BannerSlider slides={banners.map((b) => <Slide key={b.key}>{b}</Slide>)} dots="bottom-[52px]" onChange={setBanner} />
      <Curve banner={banner} />
      <main className="flex-1 px-6 pb-8 pt-[50px]">
        <div className="mx-auto max-w-sm">
          <OtpForm
            large
            signUp={joining ? signUp : undefined}
            below={(
              <p className="mt-4 text-center text-[13px] text-ink-soft">
                {joining ? 'Already have an account?' : 'New to Mera Wall?'}{' '}
                <Link to={joining ? '/login' : '/signup'} replace state={location.state} className="inline-block px-1 py-1.5 font-semibold text-brand">{joining ? 'Login' : 'Sign up'}</Link>
              </p>
            )}
          >
            {(sent, mobile) => (
              <>
                <h1 className="text-center font-heading text-[22px] font-semibold text-brand-dark">{sent ? 'Enter the OTP' : t(`${heading}.title`)}</h1>
                <p className="mb-5 mt-1 text-center text-xs text-ink-soft">{sent ? `We sent a 6-digit code to +91 ${mobile}.` : t(`${heading}.text`)}</p>
              </>
            )}
          </OtpForm>
          <PolicyLinks className="mt-3" />
        </div>
      </main>
    </div>
  );
}
