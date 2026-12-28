import { useState } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fieldErrors, updateOwnerSchema } from '@merawall/shared';
import { Button, Sheet, TextInput } from '@merawall/ui';
import { BellLink, Greeting, api, useSession } from '@merawall/client';
import { WallSearch } from '../walls/WallSearch.jsx';
import { citiesOf, readFilter, toQuery } from '../walls/wallFilter.js';

const NO_FILTER = readFilter(new URLSearchParams());

/** Saves the owner's city, which also fills in the city of the next wall they register. */
function CitySheet({ cities, onClose }) {
  const { user, refresh } = useSession();
  const [form, setForm] = useState({ name: user.name ?? '', city: user.city ?? '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  async function save(e) {
    e.preventDefault();
    const parsed = updateOwnerSchema.safeParse({ ...form, whatsapp: user.whatsapp || user.mobile });
    const found = parsed.success ? {} : fieldErrors(parsed.error);
    if (!form.city.trim()) found.city = 'City is required';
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
    <Sheet title="Your location" onClose={onClose}>
      <form noValidate onSubmit={save} className="space-y-4">
        {!user.name && <TextInput label="Your name" autoComplete="name" {...bind('name')} />}
        <TextInput label="City" autoComplete="address-level2" placeholder="Type your city" hint="We fill this in when you register a new wall" {...bind('city')} />
        {cities.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium">Cities of your walls</p>
            <div className="flex flex-wrap gap-2">
              {cities.map((city) => (
                <button key={city} type="button" aria-pressed={form.city === city} onClick={() => setForm({ ...form, city })} className={`min-h-9 rounded-xl border px-4 text-xs font-medium ${form.city === city ? 'border-brand bg-brand text-white' : 'border-cream-line bg-white'}`}>{city}</button>
              ))}
            </div>
          </div>
        )}
        <Button type="submit" className="w-full" loading={busy}>Save location</Button>
      </form>
    </Sheet>
  );
}

/** Top of Home: location and alerts, greeting, search and filter. */
export function HomeTop({ walls }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const state = walls?.find((w) => w.address.city === user.city)?.address.state ?? 'India';
  const firstName = user.name?.trim().split(/\s+/)[0] || 'Wall Owner';
  const messages = [
    { title: `Hello, ${firstName} 👋`, text: 'Turn your empty wall into monthly income' },
    { title: 'Have Another Empty Wall? 🏠', text: 'Register a house, shop or building wall' },
    ...(walls?.length ? [{ title: 'Follow Every Step 📍', text: `See where your ${walls.length === 1 ? 'wall is' : `${walls.length} walls are`} in My Walls` }] : []),
    { title: 'Brands Need Your Wall 📣', text: 'We verify it, they advertise, you earn rent' },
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
