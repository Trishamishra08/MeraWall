import { useState } from 'react';
import { CaretDown, CheckCircle, MapPin } from '@phosphor-icons/react';
import { areaKey, useContent, useSession } from '@merawall/client';
import { Sheet } from '@merawall/ui';

/** The city the advertiser is looking at. Starts with the company's city; '' = all cities. Kept on this phone. */
export function useCity() {
  const { user } = useSession();
  const key = `${areaKey('city')}.${user.id}`;
  const [city, setCity] = useState(() => localStorage.getItem(key) ?? user.city ?? '');
  return [city, (next) => { localStorage.setItem(key, next); setCity(next); }];
}

export function LocationButton({ city, onChange, walls }) {
  const { cities = [] } = useContent();
  const [open, setOpen] = useState(false);
  const count = (c) => walls.filter((w) => !c || w.city === c).length;
  const state = walls.find((w) => w.city === city)?.state;
  const all = [...new Set([...cities, ...walls.map((w) => w.city), ...(city ? [city] : [])])].sort((a, b) => count(b) - count(a) || a.localeCompare(b));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="flex min-h-9 min-w-0 items-center gap-1 text-xs font-medium">
        <MapPin size={18} weight="fill" className="shrink-0 text-brand" aria-hidden="true" />
        <span className="truncate">{city ? [city, state].filter(Boolean).join(', ') : 'All Cities'}</span>
        <CaretDown size={13} weight="bold" className="shrink-0" aria-hidden="true" />
      </button>
      {open && (
        <Sheet title="Where do you want to advertise?" onClose={() => setOpen(false)}>
          <ul className="space-y-2">
            {['', ...all].map((c) => (
              <li key={c}>
                <button type="button" aria-pressed={c === city} onClick={() => { onChange(c); setOpen(false); }} className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl border px-3.5 text-left text-[13px] font-medium ${c === city ? 'border-brand bg-brand-tint' : 'border-cream-line bg-white'}`}>
                  <MapPin size={18} weight="duotone" className="shrink-0 text-brand" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{c || 'All Cities'}</span>
                  <span className="text-[11px] font-normal text-ink-soft">{count(c)} {count(c) === 1 ? 'wall' : 'walls'}</span>
                  {c === city && <CheckCircle size={18} weight="fill" className="shrink-0 text-brand" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
}
