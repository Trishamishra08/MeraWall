import { CalendarCheck, MapPin, TrendingUp } from 'lucide-react';
import background from '../assets/login-banner.jpg';

const POINTS = [
  { icon: MapPin, text: 'Find Advertising Spaces' },
  { icon: CalendarCheck, text: 'Book & Manage Campaigns' },
  { icon: TrendingUp, text: 'Grow Your Business' },
];

/**
 * Top of the login screen. The words are text, not part of the picture, and scale with the banner:
 * cqw = 1% of its width. The billboard text is placed to match the board in login-banner.jpg.
 * The strip below the picture lies behind the round corners of the white form, so the form covers none of the
 * picture. Its colours continue the bottom corners: trees on the left, navy on the right.
 */
export function LoginBanner() {
  return (
    <div className="bg-[linear-gradient(90deg,#3F6B1C_50%,#06205C_50%)] pb-5">
      <div className="relative aspect-[5/3] w-full overflow-hidden text-[#06205C] [container-type:inline-size]">
        <img src={background} alt="" width="1440" height="864" className="absolute inset-0 size-full object-cover" />
        <div className="absolute left-[5cqw] top-[14cqw] w-[45cqw]">
          <p className="text-[5.2cqw] font-bold leading-[1.15]">An <span className="text-[#E4002B]">Outdoor<br />Advertising</span><br />Marketplace</p>
          <ul className="mt-[2.4cqw] grid grid-cols-3 gap-[1cqw]">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="text-center text-[2.3cqw] font-semibold leading-[1.2]">
                <Icon className="mx-auto mb-[0.6cqw] size-[4.4cqw] text-[#E4002B]" strokeWidth={2.2} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="absolute left-[73.7cqw] top-[31.2cqw] -translate-x-1/2 -translate-y-1/2 -rotate-[7.5deg] whitespace-nowrap text-center text-[4cqw] font-bold italic leading-[1.2]">
          Advertise<br />in the <span className="text-[#E4002B]">Real World</span>
        </p>
      </div>
    </div>
  );
}
