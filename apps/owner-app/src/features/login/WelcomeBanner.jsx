import { BadgeCheck, House, IndianRupee } from 'lucide-react';
import background from '../../assets/login-welcome.jpg';

const POINTS = [
  { icon: House, text: 'Register Your Wall' },
  { icon: BadgeCheck, text: 'We Verify It' },
  { icon: IndianRupee, text: 'Earn Rent' },
];

/** First banner on the login screen. The words are text on the sky of the picture. cqw = 1% of the banner width. */
export function WelcomeBanner() {
  return (
    <div className="relative aspect-[5/3] w-full overflow-hidden [container-type:inline-size]">
      <img src={background} alt="" width="1440" height="864" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-cream/70 to-transparent" />
      <div className="absolute left-[4.5cqw] top-[7cqw]">
        <p className="text-[2.9cqw] font-medium text-brand">Welcome to Mera Wall</p>
        <p className="mt-[0.6cqw] whitespace-nowrap font-heading text-[5.8cqw] font-semibold leading-[1.18] text-ink">Your Wall,<br /><span className="font-bold text-[#7A1230]">Your Income</span></p>
        <ul className="mt-[2.4cqw] flex flex-col items-start gap-[1.3cqw]">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-[1.4cqw] rounded-full bg-white/85 py-[0.7cqw] pl-[0.8cqw] pr-[2.4cqw] text-[2.7cqw] font-semibold leading-none text-ink">
              <span className="flex size-[4.6cqw] items-center justify-center rounded-full bg-[#7A1230] text-white"><Icon className="size-[2.8cqw]" strokeWidth={2.2} aria-hidden="true" /></span>
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
