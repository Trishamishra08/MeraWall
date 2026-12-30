import { useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fieldErrors, updateOwnerSchema } from '@merawall/shared';
import { TextInput } from '@merawall/ui';
import { BellLink, Greeting, LocationSheet, api, useSession, useText } from '@merawall/client';
import { WallSearch } from '../walls/WallSearch.jsx';
import { citiesOf, readFilter, toQuery } from '../walls/wallFilter.js';

const NO_FILTER = readFilter(new URLSearchParams());

/** Saves the owner's place. The city also fills in the city of the next wall they register. */
function CitySheet({ cities, onClose }) {
  const { user, refresh } = useSession();
  const [name, setName] = useState(user.name ?? '');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function save({ city, location }) {
    const parsed = updateOwnerSchema.safeParse({ name, city, location, whatsapp: user.whatsapp || user.mobile });
    const found = parsed.success ? {} : fieldErrors(parsed.error);
    if (!city) found.city = 'City is required';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api('/owner/profile', { method: 'PUT', body: parsed.data });
      await refresh();
      onClose();
    } catch (err) {
      setErrors({ city: err.message, ...err.fields });
      setBusy(false);
    }
  }

  return (
    <LocationSheet city={user.city} location={user.location} cities={cities} cityError={errors.city} button="Save location" busy={busy} onDone={save} onClose={onClose}>
      {!user.name && <TextInput label="Your name" autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />}
    </LocationSheet>
  );
}

/** Top of Home: location and alerts, greeting, search and filter. */
export function HomeTop({ walls }) {
  const { user } = useSession();
  const t = useText();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const state = walls?.find((w) => w.address.city === user.city)?.address.state ?? 'India';
  const firstName = user.name?.trim().split(/\s+/)[0] || 'Wall Owner';
  const messages = [
    { title: t('o.hello1.title', { name: firstName }), text: t('o.hello1.text') },
    { title: t('o.hello2.title'), text: t('o.hello2.text') },
    ...(walls?.length ? [{ title: 'Follow Every Step 📍', text: `See where your ${walls.length === 1 ? 'wall is' : `${walls.length} walls are`} in My Walls` }] : []),
    { title: t('o.hello3.title'), text: t('o.hello3.text') },
  ];
  return (
    <header className="px-3 pb-2.5 pt-[max(4px,env(safe-area-inset-top))]">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="-ml-0.5 flex min-h-9 min-w-0 items-center gap-1 text-xs font-medium">
          <MapPin size={16} className="shrink-0 fill-brand text-white" strokeWidth={1.6} aria-hidden="true" />
          <span className="truncate">{user.city ? `${user.city}, ${state}` : 'Set your location'}</span>
          <ChevronDown size={14} className="shrink-0" aria-hidden="true" />
        </button>
        <span className="-mr-2 shrink-0"><BellLink /></span>
      </div>
      <Greeting messages={messages} />
      <WallSearch filter={NO_FILTER} walls={walls} onChange={(filter) => navigate(`/walls?${toQuery(filter)}`)} />
      {open && <CitySheet cities={citiesOf(walls)} onClose={() => setOpen(false)} />}
    </header>
  );
}
