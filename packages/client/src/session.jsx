import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setSignedOutHandler, setToken } from './lib/api.js';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

/** `user` is whoever this client is for; the owner clients also read it as `owner`. status: loading | signedOut | signedIn | error */
export function SessionProvider({ children }) {
  const [state, setState] = useState(() => ({ status: getToken() ? 'loading' : 'signedOut', user: null }));

  const forget = useCallback(() => {
    setToken(null);
    setState({ status: 'signedOut', user: null });
  }, []);

  /** Also ends the sign-in on the server. Without internet the person is still signed out here. */
  const signOut = useCallback(() => {
    if (getToken()) api('~/auth/logout', { method: 'POST' }).catch(() => {});
    forget();
  }, [forget]);

  const signIn = useCallback(({ token, user }) => {
    setToken(token);
    setState({ status: 'signedIn', user });
  }, []);

  const refresh = useCallback(async () => {
    try {
      const user = await api('~/profile');
      setState({ status: 'signedIn', user });
    } catch (error) {
      // A 401 already signed the person out. Anything else (offline) keeps the session.
      if (error.status !== 401) setState((s) => (s.user ? s : { status: 'error', user: null, error }));
    }
  }, []);

  useEffect(() => {
    setSignedOutHandler(forget);
    if (getToken()) refresh();
  }, [refresh, forget]);

  const value = useMemo(() => ({ ...state, owner: state.user, signIn, signOut, refresh }), [state, signIn, signOut, refresh]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
