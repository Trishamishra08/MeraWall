import { useLocation } from 'react-router-dom';
import { useContent, whatsappLink } from '@merawall/client';
import { WhatsAppIcon } from '@merawall/ui';

export function FloatingContact() {
  const { support } = useContent();
  const { pathname } = useLocation();
  // The registration form has its own WhatsApp link and a fixed button in this corner.
  if (pathname === '/register') return null;
  return <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="fixed bottom-4 right-3 z-30 flex size-11 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lg md:bottom-6 md:right-6"><WhatsAppIcon size={23} /></a>;
}
