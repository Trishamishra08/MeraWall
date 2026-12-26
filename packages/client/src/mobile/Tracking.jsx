import { Check, X } from 'lucide-react';
import { formatDate } from '../lib/format.js';

const DOTS = {
  done: { className: 'bg-brand-deep border-brand-deep text-white', icon: <Check size={15} strokeWidth={3} /> },
  current: { className: 'border-brand-deep bg-white', icon: <span className="size-2.5 rounded-full bg-brand-deep" /> },
  upcoming: { className: 'border-[#CDBFB9] bg-cream-card', icon: null },
  rejected: { className: 'bg-[#A3161A] border-[#A3161A] text-white', icon: <X size={15} strokeWidth={3} /> },
};
const SPOKEN = { done: 'Done', current: 'In progress', upcoming: 'Not started', rejected: 'Rejected' };

export function Tracking({ steps }) {
  return (
    <ol>
      {steps.map((step, i) => {
        const dot = DOTS[step.state];
        const last = i === steps.length - 1;
        return (
          <li key={step.title} aria-current={step.state === 'current' ? 'step' : undefined} className={`relative flex gap-3 rounded-xl px-3 py-2 ${step.state === 'current' ? 'bg-brand-tint' : ''}`}>
            {!last && <span aria-hidden="true" className={`absolute bottom-[-12px] left-[23px] top-8 w-0.5 ${step.state === 'done' ? 'bg-brand-deep' : 'bg-[#E0D3CD]'}`} />}
            <span className={`relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${dot.className}`} aria-hidden="true">{dot.icon}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className={`text-[13px] font-semibold ${step.state === 'current' ? 'text-brand' : ''}`}>{step.title}<span className="sr-only">: {SPOKEN[step.state]}</span></h3>
                {step.at && <time dateTime={step.at} className="shrink-0 text-[10px] text-ink-soft">{formatDate(step.at)}</time>}
              </div>
              <p className="text-[11px] text-ink-soft">{step.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
