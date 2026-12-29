import { BadgeCheck, Camera, FileSignature, IndianRupee, MapPinned } from 'lucide-react';
import { useText } from '@merawall/client';
import { Card } from '@merawall/ui';

const ICONS = [Camera, MapPinned, BadgeCheck, FileSignature, IndianRupee];

export function Steps() {
  const t = useText();
  return (
    <ol className="stagger grid gap-2.5 md:grid-cols-5 md:gap-4">
      {ICONS.map((Icon, i) => {
        return (
          <Card as="li" key={i} className="flex items-center gap-3 p-3 md:flex-col md:p-4 md:text-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand md:size-11"><Icon className="size-5 md:size-5" aria-hidden="true" /></span>
            <div><h3 className="text-[13px] font-semibold md:text-sm">{i + 1}. {t(`s.step${i + 1}.title`)}</h3><p className="mt-0.5 text-[11px] text-ink-soft md:text-xs">{t(`s.step${i + 1}.text`)}</p></div>
          </Card>
        );
      })}
    </ol>
  );
}
