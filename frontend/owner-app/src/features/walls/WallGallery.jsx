import { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { PHOTO_SLOTS } from '@merawall/shared';
import { mediaUrl } from '@merawall/client';

const labelOf = (slot) => PHOTO_SLOTS.find((s) => s.key === slot)?.label ?? 'Wall photo';

/** Photos, then the video, one per swipe. The counter also moves to the next one, for people using a mouse. */
export function WallGallery({ media }) {
  const strip = useRef(null);
  const [index, setIndex] = useState(0);
  const items = [...media].sort((a, b) => (a.kind === 'video') - (b.kind === 'video'));
  const next = () => {
    const { clientWidth } = strip.current;
    strip.current.scrollTo({ left: ((index + 1) % items.length) * clientWidth, behavior: 'smooth' });
  };
  return (
    <div className="relative">
      <ul ref={strip} aria-label="Photos of the wall" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar flex aspect-[6/5] snap-x snap-mandatory overflow-x-auto bg-cream-deep">
        {items.map((m) => (
          <li key={m.slot} className="size-full shrink-0 snap-center">
            {m.kind === 'video'
              ? <video src={mediaUrl(m.url)} controls playsInline preload="metadata" aria-label="Wall video" className="size-full bg-black pb-6" />
              : <a href={mediaUrl(m.url)} target="_blank" rel="noreferrer" className="block size-full"><img src={mediaUrl(m.url)} alt={labelOf(m.slot)} className="size-full object-cover" /></a>}
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <button type="button" onClick={next} aria-label={`Photo ${index + 1} of ${items.length}. Show next`} className="absolute bottom-8 right-3 flex h-7 items-center gap-0.5 rounded-full bg-black/60 pl-2.5 pr-1.5 text-[11px] font-medium text-white">
          {index + 1}/{items.length}<ChevronRight size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
