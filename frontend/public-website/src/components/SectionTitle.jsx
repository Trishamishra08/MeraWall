import { Words } from './Words.jsx';

/** Title of a section, as plain text, with an optional link on the right. Moves when its Reveal section comes into view. */
export function SectionTitle({ children, link }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold leading-tight md:text-[26px]"><Words text={children} /></h2>
        <span className="line mt-1.5 block h-[3px] w-12 rounded-full bg-brand md:mt-2 md:w-16" aria-hidden="true" />
      </div>
      {link && <div className="shrink-0 pb-0.5 text-xs font-medium text-brand md:text-[13px]">{link}</div>}
    </div>
  );
}
