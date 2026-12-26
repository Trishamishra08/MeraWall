import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand-dark text-white hover:bg-brand',
  outline: 'border border-brand-dark bg-cream-card text-brand-deep hover:bg-brand-tint',
  ghost: 'text-brand-deep hover:bg-brand-tint',
};

/** Class string, so links can look like buttons. */
export const buttonClass = (variant = 'primary', extra = '') =>
  `inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-[13px] font-semibold transition-colors disabled:opacity-60 ${VARIANTS[variant]} ${extra}`;

export function Button({ variant, className, loading, disabled, children, type = 'button', ...rest }) {
  return (
    <button type={type} className={buttonClass(variant, className)} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
