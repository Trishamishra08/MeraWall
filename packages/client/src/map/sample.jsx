/** A drawn map, used until VITE_GOOGLE_MAPS_KEY is set. It moves like a real one, but its streets are invented. Same parts as google.jsx. */
import { useRef } from 'react';

/** Centres of larger cities. */
const CITIES = {
  Jaipur: [26.9124, 75.7873], Jodhpur: [26.2389, 73.0243], Udaipur: [24.5854, 73.7125], Kota: [25.2138, 75.8648], Ajmer: [26.4499, 74.6399], Bikaner: [28.0229, 73.3119], Alwar: [27.553, 76.6346], Sikar: [27.6094, 75.1399], Bhilwara: [25.3463, 74.6364],
  Indore: [22.7196, 75.8577], Bhopal: [23.2599, 77.4126], Ujjain: [23.1765, 75.7885], Gwalior: [26.2183, 78.1828], Jabalpur: [23.1815, 79.9864], Dewas: [22.9676, 76.0534], Raipur: [21.2514, 81.6296],
  Delhi: [28.6139, 77.209], Gurugram: [28.4595, 77.0266], Noida: [28.5355, 77.391], Chandigarh: [30.7333, 76.7794], Lucknow: [26.8467, 80.9462], Kanpur: [26.4499, 80.3319], Agra: [27.1767, 78.0081], Varanasi: [25.3176, 82.9739], Patna: [25.5941, 85.1376],
  Mumbai: [19.076, 72.8777], Pune: [18.5204, 73.8567], Nagpur: [21.1458, 79.0882], Nashik: [19.9975, 73.7898], Ahmedabad: [23.0225, 72.5714], Surat: [21.1702, 72.8311], Vadodara: [22.3072, 73.1812],
  Kolkata: [22.5726, 88.3639], Bengaluru: [12.9716, 77.5946], Hyderabad: [17.385, 78.4867], Chennai: [13.0827, 80.2707],
};
const NEAR_KM = 30;

export async function pointOf(city) {
  const found = Object.entries(CITIES).find(([name]) => name.toLowerCase() === city.trim().toLowerCase());
  return found ? { lat: found[1][0], lng: found[1][1] } : null;
}

/** The nearest city of the list, or '' when none is near. */
export async function cityAt({ lat, lng }) {
  const km = ([a, b]) => Math.hypot((a - lat) * 111, (b - lng) * 111 * Math.cos((lat * Math.PI) / 180));
  const [name, place] = Object.entries(CITIES).reduce((best, next) => (km(next[1]) < km(best[1]) ? next : best));
  return km(place) <= NEAR_KM ? name : '';
}

const PX_PER_DEGREE = 50_000; // About 2 metres per pixel
const TILE = 320;
const KEYS = { ArrowUp: [0, 40], ArrowDown: [0, -40], ArrowLeft: [40, 0], ArrowRight: [-40, 0] };

/** The place under the middle is `point`. `onMove(point)` when it has been dragged. */
export function MapView({ point, onMove }) {
  const drag = useRef(null);
  const shift = (from, dx, dy) => ({ lat: from.lat + dy / PX_PER_DEGREE, lng: from.lng - dx / PX_PER_DEGREE });
  const x = -((point.lng * PX_PER_DEGREE) % TILE);
  const y = (point.lat * PX_PER_DEGREE) % TILE;
  return (
    <div
      role="application" aria-label="Map. Drag it, or use the arrow keys" tabIndex={0}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, point }; }}
      onPointerMove={(e) => { if (drag.current) onMove(shift(drag.current.point, e.clientX - drag.current.x, e.clientY - drag.current.y)); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
      onKeyDown={(e) => { if (KEYS[e.key]) { e.preventDefault(); onMove(shift(point, ...KEYS[e.key])); } }}
      className="size-full cursor-grab touch-none active:cursor-grabbing"
    >
      <svg className="size-full" aria-hidden="true">
        <defs>
          <pattern id="sample-map" width={TILE} height={TILE} patternUnits="userSpaceOnUse" patternTransform={`translate(${x} ${y})`}>
            <rect width={TILE} height={TILE} fill="#EEF0F2" />
            <rect x="176" y="24" width="112" height="78" rx="8" fill="#CBE8C8" />
            <path d="M0 262C60 240 90 300 160 280S270 250 320 262V292C270 280 220 312 160 310S60 270 0 292Z" fill="#AFD7F2" />
            <g fill="#DFE2E6"><rect x="16" y="16" width="44" height="36" rx="3" /><rect x="72" y="16" width="52" height="24" rx="3" /><rect x="16" y="64" width="30" height="44" rx="3" /><rect x="58" y="60" width="64" height="48" rx="3" /><rect x="20" y="150" width="60" height="40" rx="3" /><rect x="94" y="150" width="32" height="58" rx="3" /><rect x="176" y="150" width="46" height="34" rx="3" /><rect x="236" y="146" width="56" height="50" rx="3" /></g>
            <g stroke="#fff" fill="none"><path d="M0 128H320M148 0V320" strokeWidth="16" /><path d="M0 222H320M228 128V222M50 128V222M306 0V320" strokeWidth="7" /></g>
            <path d="M-10 128H330" stroke="#FBD978" strokeWidth="9" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sample-map)" />
      </svg>
      <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-ink-soft">Sample map</span>
    </div>
  );
}
