import { usePicture, useText } from '../content.jsx';

/**
 * Login banner: a 5:3 photo with plain sky on the left, where the words are. The words are text, not part of the picture.
 * `picture`: its key, `builtIn`: the built-in ones, `text`: start of its text keys, `icons`: one per point. The second line is maroon. cqw = 1% of the banner width.
 */
export function PhotoBanner({ picture, builtIn, text, icons }) {
  const t = useText();
  return (
    <div className="relative aspect-[5/3] w-full overflow-hidden [container-type:inline-size]">
      <img src={usePicture()(picture, builtIn)} alt="" width="1440" height="864" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-cream/70 to-transparent" />
      <div className="absolute left-[4.5cqw] top-[7cqw]">
        <p className="text-[2.9cqw] font-medium text-brand">{t(`${text}.label`)}</p>
        <p className="mt-[0.6cqw] whitespace-nowrap font-heading text-[5cqw] font-semibold leading-[1.18] text-ink">{t(`${text}.line1`)}<br /><span className="font-bold text-[#7A1230]">{t(`${text}.line2`)}</span></p>
        <ul className="mt-[2.4cqw] flex flex-col items-start gap-[1.3cqw]">
          {icons.map((Icon, i) => (
            <li key={i} className="flex items-center gap-[1.4cqw] rounded-full bg-white/85 py-[0.7cqw] pl-[0.8cqw] pr-[2.4cqw] text-[2.7cqw] font-semibold leading-none text-ink">
              <span className="flex size-[4.6cqw] items-center justify-center rounded-full bg-[#7A1230] text-white"><Icon className="size-[2.8cqw]" strokeWidth={2.2} aria-hidden="true" /></span>
              {t(`${text}.point${i + 1}`)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
