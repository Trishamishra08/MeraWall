import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Skyline } from '@merawall/ui';
import { BellLink } from './BellLink.jsx';

/** Goes to the earlier screen, or to `fallback` when there is none in the app. */
export function useBack(fallback) {
  const navigate = useNavigate();
  return () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback, { replace: true }));
}

/** `back`: where the arrow goes when there is no earlier screen in the app. */
export function PageHeader({ title, back, onBack, action }) {
  const leave = useBack(back);
  const { pathname } = useLocation();
  const goBack = onBack ?? leave;
  // A form in progress (onBack) keeps its header free of ways to leave by accident.
  const showBell = !onBack && pathname !== '/notifications';
  const canGoBack = Boolean(back || onBack);
  return (
    <header className="relative flex min-h-[52px] items-center gap-2 overflow-hidden border-b border-cream-line bg-cream-card px-4">
      <Skyline align="xMaxYMax" className="absolute bottom-0 right-0 h-9 w-40 opacity-70 [mask-image:linear-gradient(to_right,transparent,#000_70%)]" />
      {canGoBack && (
        <button type="button" onClick={goBack} aria-label="Go back" className="relative -ml-2 flex size-9 items-center justify-center rounded-full">
          <ArrowLeft size={20} />
        </button>
      )}
      <h1 className="relative flex-1 font-heading text-lg font-semibold">{title}</h1>
      {(action || showBell) && <div className="relative flex items-center">{action}{showBell && <BellLink />}</div>}
    </header>
  );
}
