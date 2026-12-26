import { Fragment } from 'react';
import { useContent } from '../content.jsx';

export function Ticker() {
  const { ticker } = useContent();
  return (
    <p className="flex justify-center gap-[1.5vw] overflow-hidden whitespace-nowrap min-[480px]:gap-2 bg-brand-ticker px-2 pb-1.5 pt-[max(6px,env(safe-area-inset-top))] text-[clamp(8.5px,2.6vw,10px)] font-medium text-white">
      {ticker.map((text, i) => (
        <Fragment key={text}>
          {i > 0 && <span aria-hidden="true" className="opacity-60">|</span>}
          <span>{text}</span>
        </Fragment>
      ))}
    </p>
  );
}
