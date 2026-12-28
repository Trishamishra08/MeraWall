import { CalendarCheck, MapPin, TrendingUp } from 'lucide-react';
import background from '../../assets/login-marketplace.jpg';

const POINTS = [
  { icon: MapPin, text: 'Find Advertising Spaces' },
  { icon: CalendarCheck, text: 'Book & Manage Campaigns' },
  { icon: TrendingUp, text: 'Grow Your Business' },
];

/**
 * Second banner on the login screen. The words are text, not part of the picture, and scale with the banner:
 * cqw = 1% of its width. The strip below the picture lies behind the round corners of the login form, so the
 * form covers none of the picture. Its colours continue the picture's bottom corners.
 */
export function OwnerLoginBanner() {
  return (
    <div className="bg-[linear-gradient(90deg,#3B4330_50%,#2D1563_50%)] pb-5">
      <div className="relative aspect-[5/3] w-full overflow-hidden [container-type:inline-size]">
        <img src={background} alt="" width="1440" height="864" className="absolute inset-0 size-full object-cover" />
        <div className="absolute left-[4cqw] top-[11cqw] w-[44cqw] text-[#16174F]">
          <p className="text-[5cqw] font-bold italic leading-[1.2]">Your Outdoor<br /><span className="text-[6.6cqw] leading-[1.1] text-[#5B1BA6]">Advertising</span><br />Marketplace</p>
          <svg viewBox="0 0 100 8" className="ml-[10cqw] mt-[0.6cqw] w-[20cqw] fill-[#F98A1D]" aria-hidden="true"><path d="M0 8Q45-3 100 2Q48 1 0 8Z" /></svg>
          <ul className="mt-[2.2cqw] grid grid-cols-3 gap-[1cqw]">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="rounded-[1.6cqw] border border-[#5B1BA6]/15 bg-white/70 px-[0.3cqw] py-[1.2cqw] text-center text-[2.2cqw] font-semibold leading-[1.2]">
                <Icon className="mx-auto mb-[0.6cqw] size-[4.4cqw] text-[#5B1BA6]" strokeWidth={2.2} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
