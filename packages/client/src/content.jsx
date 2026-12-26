import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './lib/api.js';

const ContentContext = createContext(null);
export const useContent = () => useContext(ContentContext);

/** Shows `initial` straight away, then whatever the API serves for this client. */
export function ContentProvider({ path, initial, children }) {
  const [content, setContent] = useState(initial);
  useEffect(() => {
    const load = () => api(path).then(setContent, () => {});
    load();
    window.addEventListener('merawall:updated', load);
    return () => window.removeEventListener('merawall:updated', load);
  }, [path]);
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
