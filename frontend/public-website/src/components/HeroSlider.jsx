import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Words } from './Words.jsx';

/** A new slide every 3 seconds, of which the change itself takes MOVE. */
const MOVE = 700;
const SHOW = 3000 - MOVE;

function SlideText({ slide, still }) {
  const fade = still ? '' : 'fade-up';
  const delay = (ms) => ({ animationDelay: `calc(var(--delay) + ${ms}ms)` });
  return (
    <div className={`pointer-events-none absolute inset-0 ${still ? 'words-still z-[1]' : 'z-[4]'}`} aria-hidden={still}>
      <div className="flex h-[var(--photo)] items-end px-4 pb-5 md:items-center md:px-10 md:pb-16 md:pt-[calc(var(--header)+20px)]">
        <div className="w-full max-w-[520px] max-md:relative text-white [text-shadow:0_2px_12px_rgb(0_0_0/0.45)] md:max-w-[36vw] lg:max-w-[min(38vw,680px)]">
          <p className={`hidden text-sm font-medium md:block ${fade}`} style={delay(0)}>{slide.label}</p>
          <h2 className="mt-1 font-heading text-[clamp(22px,6.6vw,30px)] font-semibold leading-[1.25] tracking-tight md:text-[clamp(28px,3.1vw,46px)]">
            {slide.title.map((line, i) => (
              <span key={line} className={`block ${i === slide.gold ? 'text-[#F2B04A]' : ''}`}><Words text={line} start={slide.title.slice(0, i).join(' ').split(' ').filter(Boolean).length} /></span>
            ))}
          </h2>
          <span className="line mt-2 block h-[3px] w-16 rounded-full bg-[#F2B04A] md:mt-3 md:w-24" aria-hidden="true" />
          <p className={`mt-3 hidden max-w-md text-sm leading-relaxed text-white/90 md:block ${fade}`} style={delay(250)}>{slide.text}</p>
          <Link to={slide.to} aria-label={slide.button} tabIndex={still ? -1 : undefined} className={`group pointer-events-auto inline-flex items-center gap-3 max-md:absolute max-md:bottom-0 max-md:right-0 md:mt-6 ${fade}`} style={delay(350)}>
            <span className="flex size-10 items-center justify-center rounded-full bg-[#F2B04A] text-[#2A0F0C] transition-transform group-hover:translate-x-1"><ArrowRight size={18} aria-hidden="true" /></span>
            <span className="hidden rounded-full border border-white/80 px-5 py-2.5 text-xs md:block font-medium transition-colors group-hover:bg-white group-hover:text-[#2A0F0C] md:text-[13px]">{slide.button}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Full-screen slider of the home page. The next slides wait as cards; the first card grows into the background.
 * Moves on by itself, except while the visitor points at it or uses it with the keyboard, or prefers less motion.
 * `slides`: [{ key, image, label, title: [lines], gold: index of the golden line, name, text, button, to, focus: "82%", height }].
 */
export function HeroSlider({ slides }) {
  const count = slides.length;
  const [{ current, from, back }, setView] = useState({ current: 0, from: null, back: false });
  const [moving, setMoving] = useState(false);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);

  function show(next, goBack = false) {
    if (moving || next === current) return;
    setView({ current: next, from: current, back: goBack });
    setMoving(true);
  }
  const step = (by) => show((current + by + count) % count, by < 0);

  useEffect(() => {
    if (!moving) return undefined;
    const timer = setTimeout(() => setMoving(false), MOVE);
    return () => clearTimeout(timer);
  }, [moving]);
  useEffect(() => {
    if (moving || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => { if (!document.hidden) step(1); }, SHOW);
    return () => clearInterval(timer);
  });

  const placeIn = (i, first) => (i - first + count) % count;

  /** Where a slide is and how it gets there. The one being replaced stays behind the growing card until that has covered it. */
  function look(i) {
    const place = placeIn(i, current);
    if (place === 0) return { place, className: back && moving ? 'slide-still z-[1]' : 'z-[2]' };
    if (i === from && moving && !back) return { place: 0, under: true, className: 'slide-still z-[1]' };
    const joinsAtEnd = from !== null && !back && (i === from || place > placeIn(i, from));
    return { place, className: `slide-card z-[3] ${joinsAtEnd ? 'slide-still card-in' : ''}` };
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Mera Wall in short"
      className="slider relative -mt-[var(--header)] h-[calc(var(--photo)+var(--below))] overflow-hidden bg-white md:h-[100svh] md:max-h-[1000px] md:min-h-[640px] md:bg-[#1c1614]"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
      onTouchEnd={(e) => {
        const [x, y] = [e.changedTouches[0].clientX - touch.current[0], e.changedTouches[0].clientY - touch.current[1]];
        if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1);
      }}
    >
      {slides.map((slide, i) => {
        const { place, under, className } = look(i);
        const card = place > 0;
        return (
          <div key={slide.key} className={`slide ${className}`} style={{ '--place': place, '--focus': slide.focus, '--height': slide.height ?? '100%' }}>
            <img src={slide.image} alt="" draggable="false" className={`absolute inset-0 size-full object-cover ${card ? '' : 'drift'}`} />
            <div className={`absolute inset-0 hero-shade transition-opacity duration-500 ${card ? 'opacity-0' : ''}`} />
            <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent transition-opacity duration-300 ${card ? '' : 'opacity-0'}`} />
            <button type="button" tabIndex={card ? undefined : -1} aria-hidden={!card} disabled={!card} aria-label={`Show ${slide.name}`} onClick={() => show(i)} className={`absolute inset-x-0 bottom-0 top-0 flex w-[var(--card-w)] flex-col justify-end p-2 text-left text-white transition-opacity duration-200 md:p-4 ${card ? '' : 'pointer-events-none opacity-0'} ${under ? 'invisible' : ''}`}>
              <span className="mb-1.5 hidden h-[2px] w-5 bg-white md:block" />
              <span className="hidden text-[11px] text-white/85 lg:block">{slide.label}</span>
              <span className="text-[10.5px] font-medium leading-tight md:text-[12px] lg:text-[clamp(12px,1.05cqw,17px)] lg:leading-snug">{slide.name}</span>
            </button>
          </div>
        );
      })}
      {moving && !back && <SlideText key={`old-${from}`} slide={slides[from]} still />}
      <SlideText key={current} slide={slides[current]} />
      <div className="absolute bottom-3 left-[var(--card-x)] right-[68px] z-[5] flex items-center gap-2.5 text-brand-dark md:bottom-7 md:text-white md:right-24">
        {[[-1, ChevronLeft, 'Previous slide'], [1, ChevronRight, 'Next slide']].map(([by, Icon, label]) => (
          <button key={label} type="button" aria-label={label} onClick={() => step(by)} className="flex size-10 shrink-0 items-center justify-center rounded-full border border-current transition-colors hover:border-[#F2B04A] hover:bg-[#F2B04A] hover:text-[#2A0F0C]"><Icon size={18} aria-hidden="true" /></button>
        ))}
        <span className="ml-2 h-[2px] flex-1 bg-black/15 md:bg-white/35" aria-hidden="true"><span className="block h-full bg-brand md:bg-[#F2B04A] transition-[width] duration-700" style={{ width: `${((current + 1) / count) * 100}%` }} /></span>
        <span className="w-10 overflow-hidden text-right font-heading text-lg font-medium" aria-hidden="true"><span key={current} className="card-in block">{current + 1}</span></span>
      </div>
    </section>
  );
}
