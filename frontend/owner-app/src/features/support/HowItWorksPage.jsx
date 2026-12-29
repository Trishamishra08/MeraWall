import { BadgeCheck, Camera, FileSignature, IndianRupee, MapPinned } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@merawall/client';
import { HOW_IT_WORKS } from '@merawall/shared';
import { Card, buttonClass } from '@merawall/ui';

const ICONS = [Camera, MapPinned, BadgeCheck, FileSignature, IndianRupee];

export function HowItWorksPage() {
  return (
    <>
      <PageHeader title="How It Works" back="/" />
      <ol className="space-y-3 px-4 pt-3">
        {HOW_IT_WORKS.map(({ title, text }, i) => {
          const Icon = ICONS[i];
          return (
          <Card as="li" key={title} className="flex gap-4 p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><Icon size={23} aria-hidden="true" /></span>
            <div><h2 className="font-semibold">{i + 1}. {title}</h2><p className="text-xs text-ink-soft">{text}</p></div>
          </Card>
          );
        })}
      </ol>
      <div className="px-4 pt-5"><Link to="/walls/new" className={buttonClass('primary', 'w-full')}>Register Your Wall</Link></div>
    </>
  );
}
