import { useEffect, useRef, useState } from 'react';

/** A section that animates once, when it is scrolled into view. The movements are in index.css. */
export function Reveal({ as: Tag = 'section', className = '', ...rest }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      watcher.disconnect();
    }, { rootMargin: '0px 0px -10% 0px' });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${seen ? 'seen' : ''} ${className}`} {...rest} />;
}
