import { BadgeCheck, Camera, FileSignature, IndianRupee, MapPinned } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader, useText } from '@merawall/client';
import { Card, buttonClass } from '@merawall/ui';

const ICONS = [Camera, MapPinned, BadgeCheck, FileSignature, IndianRupee];

export function HowItWorksPage() {
  const t = useText();
  return (
    <>
      <PageHeader title="How It Works" back="/" />
      <ol className="space-y-3 px-4 pt-3">
        {ICONS.map((Icon, i) => {
          return (
          <Card as="li" key={i} className="flex gap-4 p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><Icon size={23} aria-hidden="true" /></span>
            <div><h2 className="font-semibold">{i + 1}. {t(`s.step${i + 1}.title`)}</h2><p className="text-xs text-ink-soft">{t(`s.step${i + 1}.text`)}</p></div>
          </Card>
          );
        })}
      </ol>
      <div className="px-4 pt-5"><Link to="/walls/new" className={buttonClass('primary', 'w-full')}>Register Your Wall</Link></div>
    </>
  );
}
