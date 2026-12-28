import { useEffect, useRef, useState } from 'react';

const SECONDS = 5;

/** Shows one banner at a time. Moves on by itself until the visitor swipes or picks one. `dots`: classes for their place, `dot`: colour of the current one. `onChange(index)`: a banner came into view. */
export function BannerSlider({ slides, dots = 'bottom-5', dot = 'bg-white', onChange }) {
  const track = useRef(null);
  const [current, setCurrent] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const show = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });

  useEffect(() => {
    if (!auto || slides.length < 2) return undefined;
    const timer = setTimeout(() => show((current + 1) % slides.length), SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [auto, current, slides.length]);

  useEffect(() => { onChange?.(current); }, [current, onChange]);

  if (slides.length < 2) return slides[0];
  return (
    <div className="relative">
      <div
        ref={track}
        onPointerDown={() => setAuto(false)}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => <div key={i} className="w-full shrink-0 snap-start">{slide}</div>)}
      </div>
      <div className={`pointer-events-none absolute inset-x-0 flex justify-center ${dots}`}>
        {slides.map((_, i) => (
          <button key={i} type="button" aria-label={`Show banner ${i + 1} of ${slides.length}`} aria-current={i === current} onClick={() => { setAuto(false); show(i); }} className="pointer-events-auto p-1.5">
            <span className={`block h-1.5 rounded-full shadow ring-1 ring-black/20 transition-all ${i === current ? `w-4 ${dot}` : 'w-1.5 bg-white/70'}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
