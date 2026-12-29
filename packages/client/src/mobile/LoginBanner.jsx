import { CalendarCheck, MapPin, TrendingUp } from 'lucide-react';
import { usePicture, useText } from '../content.jsx';
import { SHARED_PICTURES } from '../built-in-pictures.js';

const POINTS = [MapPin, CalendarCheck, TrendingUp];

/**
 * Top of the login screen. The words are text, not part of the picture, and scale with the banner:
 * cqw = 1% of its width. The billboard text is placed to match the board in the built-in picture, so it is left out on another picture.
 */
export function LoginBanner() {
  const t = useText();
  const picture = usePicture();
  return (
    <div className="relative aspect-[5/3] w-full overflow-hidden text-[#06205C] [container-type:inline-size]">
      <img src={picture('login', SHARED_PICTURES)} alt="" width="1440" height="864" className="absolute inset-0 size-full object-cover" />
      <div className="absolute left-[5cqw] top-[14cqw] w-[45cqw]">
        <p className="text-[5.2cqw] font-bold leading-[1.15]">{t('s.login.line1')}<br /><span className="text-[#E4002B]">{t('s.login.line2')}</span><br />{t('s.login.line3')}</p>
        <ul className="mt-[2.4cqw] grid grid-cols-3 gap-[1cqw]">
          {POINTS.map((Icon, i) => (
            <li key={i} className="text-center text-[2.3cqw] font-semibold leading-[1.2]">
              <Icon className="mx-auto mb-[0.6cqw] size-[4.4cqw] text-[#E4002B]" strokeWidth={2.2} aria-hidden="true" />
              {t(`s.login.point${i + 1}`)}
            </li>
          ))}
        </ul>
      </div>
      {!picture.chosen('login') && <p className="absolute left-[73.7cqw] top-[31.2cqw] -translate-x-1/2 -translate-y-1/2 -rotate-[7.5deg] whitespace-nowrap text-center text-[4cqw] font-bold italic leading-[1.2]">
        Advertise<br />in the <span className="text-[#E4002B]">Real World</span>
      </p>}
    </div>
  );
}
