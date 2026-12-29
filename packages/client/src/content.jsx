import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_TEXTS } from '@merawall/shared';
import { applyFonts } from './fonts.js';
import { api, mediaUrl } from './lib/api.js';

const ContentContext = createContext(null);
export const useContent = () => useContext(ContentContext);

/** `t('w.home.title')`: the text the admin chose, or the original one. `t(key, { name })` fills in {name}. */
export function useText() {
  const { texts } = useContent();
  return (key, values = {}) => (texts?.[key] || DEFAULT_TEXTS[key]).replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);
}

/**
 * `picture(key, builtIn)`: the picture the admin chose, or the built-in one; `picture.chosen(key)` tells which.
 * Nothing until the content has arrived, so visitors never see the built-in photo change into the chosen one.
 */
export function usePicture() {
  const { loaded, pictures, banner } = useContent();
  const chosen = (key) => (key === 'banner' ? banner.image : pictures?.[key]);
  return Object.assign((key, builtIn) => (loaded ? mediaUrl(chosen(key)) || builtIn[key] : undefined), { chosen: (key) => Boolean(chosen(key)) });
}

/** Longest wait for the chosen pictures before the built-in ones are shown. */
const PICTURE_WAIT = 1500;

/** Shows `initial` straight away, then whatever the API serves for this client. `loaded`: it has answered, or takes too long. */
export function ContentProvider({ path, initial, children }) {
  const [content, setContent] = useState({ ...initial, loaded: false });
  useEffect(() => {
    const stopWaiting = () => setContent((c) => (c.loaded ? c : { ...c, loaded: true }));
    const load = () => api(path).then((c) => setContent({ ...c, loaded: true }), stopWaiting);
    load();
    const timer = setTimeout(stopWaiting, PICTURE_WAIT);
    window.addEventListener('merawall:updated', load);
    return () => { clearTimeout(timer); window.removeEventListener('merawall:updated', load); };
  }, [path]);
  useEffect(() => { applyFonts(content.fonts); }, [content.fonts]);
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}
