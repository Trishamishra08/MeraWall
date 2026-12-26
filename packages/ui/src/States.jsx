import { Loader2 } from 'lucide-react';
import { Button } from './Button.jsx';

export function Spinner() {
  return (
    <div role="status" className="flex justify-center py-12 text-brand">
      <Loader2 size={28} className="animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="px-6 py-8 text-center">
      <p className="mb-4 text-ink-soft">{message}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="px-6 py-8 text-center">
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-brand-tint text-brand"><Icon size={28} aria-hidden="true" /></span>
      <h2 className="font-heading text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-1 max-w-72 text-xs text-ink-soft">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
