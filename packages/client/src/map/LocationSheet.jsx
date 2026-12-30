import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import { Button, Sheet, TextInput } from '@merawall/ui';
import { env } from '../config/env.js';
import { useContent } from '../content.jsx';
import { currentLocation } from '../lib/location.js';
import * as google from './google.jsx';
import * as sample from './sample.jsx';

const { MapView, cityAt, pointOf } = env.googleMapsKey ? google : sample;
const START = { lat: 22.7196, lng: 75.8577 };
const rounded = ({ lat, lng }) => ({ lat: Number(Number(lat).toFixed(6)), lng: Number(Number(lng).toFixed(6)) });

/**
 * Choose a place on the map, by GPS or by typing the city. `onDone({ city, location })` gets the place, or null for it when only
 * the city was typed. `cities`: shortcuts. `children`: more fields, shown above the button.
 */
export function LocationSheet({ city: firstCity = '', location: firstLocation, cities = [], cityError, button = 'Use this location', busy, onDone, onClose, children }) {
  const { cities: known = [] } = useContent();
  const [city, setCity] = useState(firstCity);
  const [location, setLocation] = useState(firstLocation ?? null);
  const [point, setPoint] = useState(firstLocation ?? START);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState({});
  /** Counts the choices, so a slow answer never replaces a newer one. */
  const turn = useRef(0);
  const timer = useRef(null);

  async function showCity(name) {
    const mine = ++turn.current;
    const found = await pointOf(name);
    if (found && mine === turn.current) setPoint(found);
  }
  useEffect(() => {
    if (!firstLocation && firstCity) showCity(firstCity);
    return () => { turn.current = -1; clearTimeout(timer.current); };
    // Only when the sheet opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function typeCity(name) {
    setCity(name);
    setLocation(null);
    setNote({});
    turn.current += 1;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => showCity(name), 400);
  }
  async function nameCity(place, found) {
    const mine = ++turn.current;
    const name = await cityAt(place);
    if (mine !== turn.current) return;
    if (name) setCity(name);
    if (found) setNote({ text: name ? 'Current location found. Please check the city.' : 'Current location found. Please type your city.' });
  }
  function move(next) {
    clearTimeout(timer.current);
    const place = rounded(next);
    setPoint(place);
    setLocation(place);
    setNote({});
    turn.current += 1;
    timer.current = setTimeout(() => nameCity(place), 300);
  }
  async function locate() {
    setLocating(true);
    setNote({});
    clearTimeout(timer.current);
    try {
      const place = rounded(await currentLocation('move the map or type your city'));
      if (turn.current < 0) return;
      setPoint(place);
      setLocation(place);
      await nameCity(place, true);
    } catch (err) {
      setNote({ text: err.message, bad: true });
    } finally {
      setLocating(false);
    }
  }

  return (
    <Sheet title="Your location" onClose={onClose}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); onDone({ city: city.trim(), location }); }} className="space-y-3">
        <div className="relative h-56 overflow-hidden rounded-2xl border border-cream-line bg-white">
          <MapView point={point} onMove={move} />
          <MapPin size={38} strokeWidth={1.6} className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full fill-brand text-white drop-shadow" aria-hidden="true" />
        </div>
        <Button variant="outline" className="w-full" loading={locating} onClick={locate}>{!locating && <LocateFixed size={18} aria-hidden="true" />} Use current location</Button>
        <p role="status" className={`text-[11px] ${note.bad ? 'font-medium text-[#A3161A]' : 'text-ink-soft'}`}>{note.text ?? 'Move the map to put the pin on your place.'}</p>
        <datalist id="location-cities">{known.map((c) => <option key={c} value={c} />)}</datalist>
        <TextInput label="City" list="location-cities" autoComplete="address-level2" placeholder="Type your city" maxLength={60} value={city} error={cityError} onChange={(e) => typeCity(e.target.value)} />
        {cities.length > 0 && (
          <div>
            <p className="mb-1.5 text-xs font-medium">Cities of your walls</p>
            <div className="flex flex-wrap gap-2">
              {cities.map((c) => <button key={c} type="button" aria-pressed={city === c} onClick={() => typeCity(c)} className={`min-h-9 rounded-xl border px-4 text-xs font-medium ${city === c ? 'border-brand bg-brand text-white' : 'border-cream-line bg-white'}`}>{c}</button>)}
            </div>
          </div>
        )}
        {children}
        <Button type="submit" className="w-full" loading={busy}>{button}</Button>
      </form>
    </Sheet>
  );
}
