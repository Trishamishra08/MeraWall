/** The real Google map. Used when VITE_GOOGLE_MAPS_KEY is set; the key needs the Maps JavaScript API and the Geocoding API. */
import { useEffect, useRef, useState } from 'react';
import { env } from '../config/env.js';

let loading;
function load() {
  loading ??= new Promise((resolve, reject) => {
    window.merawallMapReady = () => resolve(window.google.maps);
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(env.googleMapsKey)}&v=weekly&region=IN&loading=async&callback=merawallMapReady`;
    script.onerror = () => { loading = undefined; script.remove(); reject(new Error('The map could not be opened')); };
    document.head.append(script);
  });
  return loading;
}

/** Without an answer the person simply types the city. */
const ask = async (question) => {
  try {
    const maps = await load();
    return (await new maps.Geocoder().geocode(question)).results;
  } catch {
    return [];
  }
};
const CITY_PARTS = ['locality', 'administrative_area_level_3', 'administrative_area_level_2'];

export async function pointOf(city) {
  if (city.trim().length < 3) return null;
  const [found] = await ask({ address: `${city}, India` });
  return found ? found.geometry.location.toJSON() : null;
}

export async function cityAt(point) {
  const parts = (await ask({ location: point })).flatMap((r) => r.address_components);
  for (const type of CITY_PARTS) {
    const part = parts.find((p) => p.types.includes(type));
    if (part) return part.long_name;
  }
  return '';
}

const same = (a, b) => Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;

/** The place under the middle is `point`. `onMove(point)` when it has been dragged. */
export function MapView({ point, onMove }) {
  const box = useRef(null);
  const map = useRef(null);
  const latest = useRef({ point, onMove });
  const [failed, setFailed] = useState(false);
  useEffect(() => { latest.current = { point, onMove }; if (map.current && !same(map.current.getCenter().toJSON(), point)) map.current.panTo(point); });
  useEffect(() => {
    let gone = false;
    load().then((maps) => {
      if (gone) return;
      map.current = new maps.Map(box.current, { center: latest.current.point, zoom: 15, disableDefaultUI: true, zoomControl: true, gestureHandling: 'greedy', clickableIcons: false });
      let dragged = false;
      map.current.addListener('dragstart', () => { dragged = true; });
      // idle comes after the map has stopped sliding.
      map.current.addListener('idle', () => { if (dragged) { dragged = false; latest.current.onMove(map.current.getCenter().toJSON()); } });
    }, () => { if (!gone) setFailed(true); });
    return () => { gone = true; };
  }, []);
  if (failed) return <p className="flex size-full items-center justify-center p-6 text-center text-xs text-ink-soft">The map could not be opened. Please type your city below.</p>;
  return <div ref={box} className="size-full" />;
}
