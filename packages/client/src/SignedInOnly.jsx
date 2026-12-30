import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ErrorState, Spinner } from '@merawall/ui';
import { useSession } from './session.jsx';

/** Pages inside this route need a signed-in person. After signing in they return to the page they wanted. */
export function SignedInOnly() {
  const { status, error, refresh, left } = useSession();
  const { pathname, search } = useLocation();
  if (status === 'loading') return <Spinner />;
  if (status === 'error') return <ErrorState message={error.message} onRetry={refresh} />;
  if (status === 'signedOut') return <Navigate to="/login" replace state={window.location.pathname === left ? null : { from: pathname + search }} />;
  return <Outlet />;
}
