import { Printer } from 'lucide-react';
import { INVOICE_STATUS, formatRupees } from '@merawall/shared';
import { Button, Card, StatusBadge } from '@merawall/ui';
import { Logo } from '../Logo.jsx';

/** `rows`: [[label, value]]. */
export function Invoice({ status, rows, amount }) {
  const { tone, label } = INVOICE_STATUS[status];
  return (
    <div className="space-y-4 px-4 pt-3">
      <Card className="p-4">
        <div className="flex items-start justify-between"><Logo width="120" height="60" /><StatusBadge tone={tone}>{label}</StatusBadge></div>
        <dl className="mt-5 divide-y divide-cream-line border-y border-cream-line">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs"><dt className="text-ink-soft">{k}</dt><dd className="text-right font-medium">{v}</dd></div>)}
        </dl>
        <p className="mt-4 flex items-baseline justify-between"><span className="font-semibold">Total</span><span className="text-lg font-bold">{formatRupees(amount)}</span></p>
      </Card>
      <Button variant="outline" className="w-full print:hidden" onClick={() => window.print()}><Printer size={18} aria-hidden="true" /> Print or save as PDF</Button>
    </div>
  );
}
