import { Outlet } from 'react-router-dom';
import { Skyline } from '@merawall/ui';
import { BottomNav } from './BottomNav.jsx';
import { NotificationPopup } from './NotificationPopup.jsx';
import { Ticker } from './Ticker.jsx';

/** `ticker={false}` leaves out the strip at the top, for a page that has its own top section. Without `nav` the page has its own bottom bar. `flat`: plain design, without the skyline and the raised button. */
export function AppLayout({ nav, ticker = true, flat }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {ticker && <Ticker />}
      <main className="flex-1"><Outlet /></main>
      {nav && (flat ? <div className="h-6" /> : <Skyline className="mt-6 h-10 w-full" />)}
      {nav && <div className="h-[58px] pb-safe box-content" />}
      <NotificationPopup />
      {nav && <BottomNav items={nav} flat={flat} />}
    </div>
  );
}
