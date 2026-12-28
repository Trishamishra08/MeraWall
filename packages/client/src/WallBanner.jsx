import { ArrowRight, Coins, MapPin, Megaphone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from './content.jsx';
import { Logo } from './Logo.jsx';
import background from './assets/home-banner.webp';

const POINTS = [
  { icon: Coins, lines: ['Earn', 'Monthly Income'] },
  { icon: ShieldCheck, lines: ['Verified', 'Advertisers'] },
  { icon: MapPin, lines: ['Local', 'Opportunities'] },
];

const CORNERS = ['left-0 top-0 border-l-2 border-t-2', 'right-0 top-0 border-r-2 border-t-2', 'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2'];

/**
 * Lies on the wall in the photo. The numbers follow the wall panel in home-banner.webp: its base is level and
 * its top falls away to the left. If the photo changes, set them again. cqw = 1% of the banner width.
 */
function AdOnWall({ logo }) {
  return (
    <div
      aria-hidden="true"
      className="absolute bottom-[12.7cqw] right-[5.6cqw] flex h-[30.5cqw] w-[69.8cqw] items-center justify-center mix-blend-multiply"
      style={{ transformOrigin: '100% 100%', transform: 'perspective(46.6cqw) rotateY(-30deg)' }}
    >
      <div className="relative flex h-[78%] w-[78%] flex-col items-center justify-center gap-[1cqw]">
        {CORNERS.map((c) => <span key={c} className={`absolute size-[5cqw] border-[#7A1230] ${c}`} />)}
        {logo ? (
          <>
            <Logo alt="" className="h-[11cqw] w-[22cqw]" />
            <p className="whitespace-nowrap text-[4.4cqw] font-bold leading-none text-[#7A1230]">YOUR BRAND HERE</p>
          </>
        ) : (
          <div className="flex items-center gap-[1.4cqw] text-[#7A1230]">
            <Megaphone className="size-[8.5cqw] -rotate-12" strokeWidth={1.8} />
            <p className="whitespace-nowrap text-[5.4cqw] font-bold leading-[1.05]">YOUR<br />BRAND HERE</p>
          </div>
        )}
        <p className="whitespace-nowrap rounded-[0.8cqw] bg-[#7A1230] px-[2.4cqw] py-[1.1cqw] text-[3cqw] font-semibold leading-none tracking-wide text-white">AD SPACE AVAILABLE</p>
      </div>
    </div>
  );
}

/**
 * The main banner. Everything scales with its width. With `compact` (website), larger screens get a shorter
 * banner: its height follows the screen, the photo is cropped around the wall, and the text has fixed sizes.
 * `logo` shows the logo on the wall, above the words, in place of the megaphone.
 */
export function WallBanner({ to, compact = false, logo = false }) {
  const { banner } = useContent();
  const wide = (classes) => (compact ? classes : '');
  return (
    <Link to={to} className={`relative block aspect-[2/1] overflow-hidden bg-[#FBF1EA] [container-type:inline-size] ${wide('md:aspect-auto md:h-[clamp(300px,50vh,400px)]')}`}>
      <div className="absolute inset-x-0 top-1/2 aspect-[2/1] -translate-y-1/2">
        <img src={banner.image || background} alt="" width="1774" height="887" className="size-full object-cover" />
        {!banner.image && <AdOnWall logo={logo} />}
      </div>
      {/* Any photo may be uploaded, so keep the text readable on it. */}
      {banner.image && <div className="absolute inset-y-0 left-0 w-3/4 bg-gradient-to-r from-[#FBF1EA] via-[#FBF1EA]/85 to-transparent" />}
      <div className={`absolute inset-y-0 left-[4.5cqw] flex flex-col items-start justify-center gap-[2.4cqw] pt-[2cqw] ${wide('md:gap-4 md:pt-0')}`}>
        <h2 className={`font-heading text-[5cqw] font-semibold leading-[1.18] text-ink ${wide('md:text-[32px] lg:text-[38px]')}`}>
          {banner.line1}<br />{banner.line2}<br /><span className="font-bold text-[#7A1230]">{banner.highlight}</span>
        </h2>
        <ul className="flex divide-x divide-[#D8BFB6]">
          {POINTS.map(({ icon: Icon, lines }) => (
            <li key={lines[0]} className={`flex flex-col items-center px-[1.2cqw] text-center text-[1.8cqw] font-medium leading-[1.2] first:pl-0 last:pr-0 ${wide('md:px-3.5 md:text-xs')}`}>
              <Icon className={`mb-[0.5cqw] size-[3.6cqw] text-[#7A1230] ${wide('md:mb-1 md:size-6')}`} strokeWidth={1.8} aria-hidden="true" />
              {lines[0]}<br />{lines[1]}
            </li>
          ))}
        </ul>
        <span className={`inline-flex items-center gap-[1.4cqw] rounded-full bg-[#7A1230] px-[3.2cqw] py-[1.5cqw] text-[2.5cqw] font-semibold leading-none text-white ${wide('md:gap-2 md:px-6 md:py-3 md:text-sm')}`}>
          {banner.button} <ArrowRight className={`size-[3cqw] ${wide('md:size-4')}`} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
