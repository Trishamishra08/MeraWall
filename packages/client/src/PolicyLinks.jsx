import { links } from './config/env.js';
import { useContent } from './content.jsx';

/** Links to the published policies on the website. Nothing while there are none. */
export function PolicyLinks({ className = '' }) {
  const { policies = [] } = useContent();
  if (!policies.length) return null;
  return (
    <nav aria-label="Policies" className={`flex flex-wrap justify-center gap-x-4 text-[11px] text-ink-soft ${className}`}>
      {policies.map((p) => <a key={p.id} href={links.website(`policies/${p.id}`)} target="_blank" rel="noreferrer" className="py-1.5 underline">{p.title}</a>)}
    </nav>
  );
}
