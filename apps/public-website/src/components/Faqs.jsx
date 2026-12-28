import { ChevronDown } from 'lucide-react';
import { Card } from '@merawall/ui';

export const Faqs = ({ items }) => (
  <div className="stagger space-y-2">
    {items.map((f) => (
      <Card as="details" key={f.q} className="group px-3 md:px-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 text-[13px] font-semibold md:text-sm">{f.q}<ChevronDown size={16} className="shrink-0 text-brand group-open:rotate-180" aria-hidden="true" /></summary>
        <p className="pb-3 text-xs text-ink-soft md:text-[13px]">{f.a}</p>
      </Card>
    ))}
  </div>
);
