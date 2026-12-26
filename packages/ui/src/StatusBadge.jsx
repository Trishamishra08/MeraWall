import { CheckCircle2, Clock, Megaphone, XCircle } from 'lucide-react';

const TONES = {
  pending: { icon: Clock, className: 'bg-[#FEEDB9] text-[#6B4300]' },
  success: { icon: CheckCircle2, className: 'bg-[#E6F4D3] text-[#2C5A12]' },
  info: { icon: Megaphone, className: 'bg-[#DDEBFA] text-[#173F73]' },
  danger: { icon: XCircle, className: 'bg-[#FBDCD8] text-[#8A1C16]' },
};

export function StatusBadge({ tone, children }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${className}`}>
      <Icon size={11} aria-hidden="true" />
      {children}
    </span>
  );
}
