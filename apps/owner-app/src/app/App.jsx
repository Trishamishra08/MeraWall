import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { WEBSITE_CONTENT, toOwnerAppContent } from '@merawall/shared';
import { AddWallPage } from '../features/add-wall/AddWallPage.jsx';
import { InvoicePage } from '../features/earnings/InvoicePage.jsx';
import { HowItWorksPage } from '../features/support/HowItWorksPage.jsx';
import { EarningsPage } from '../features/earnings/EarningsPage.jsx';
import { OwnerLoginBanner } from '../features/login/OwnerLoginBanner.jsx';
import { WelcomeBanner } from '../features/login/WelcomeBanner.jsx';
import { HomePage } from '../features/home/HomePage.jsx';
import { ProfilePage } from '../features/profile/ProfilePage.jsx';
import { RequestsPage } from '../features/requests/RequestsPage.jsx';
import { MyWallsPage } from '../features/walls/MyWallsPage.jsx';
import { WallDetailsPage } from '../features/walls/WallDetailsPage.jsx';
import { WallTrackingPage } from '../features/walls/WallTrackingPage.jsx';
import { AppLayout, ContentProvider, LoginBanner, LoginScreen, NotificationsPage, SignedInOnly, SupportPage } from '@merawall/client';
import { useNav } from './nav.js';

const LOGIN_BANNERS = [<WelcomeBanner key="welcome" />, <LoginBanner key="blue" />, <OwnerLoginBanner key="purple" />];

export function App() {
  const { pathname } = useLocation();
  const nav = useNav();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <ContentProvider path="/content/owner-app" initial={toOwnerAppContent(WEBSITE_CONTENT)}>
      <div className="relative mx-auto min-h-dvh max-w-[480px] bg-cream shadow-card">
        <Routes>
          <Route path="/login" element={<LoginScreen title="Welcome, Wall Owner!" text="Turn your empty wall into earning space." banners={LOGIN_BANNERS} />} />
          <Route element={<SignedInOnly />}>
            <Route path="/walls/new" element={<AddWallPage />} />
            <Route element={<AppLayout ticker={false} />}>
              <Route path="/walls/:leadId" element={<WallDetailsPage />} />
            </Route>
            <Route element={<AppLayout nav={nav} ticker={pathname !== '/'} />}>
              <Route index element={<HomePage />} />
              <Route path="/walls" element={<MyWallsPage />} />
              <Route path="/walls/:leadId/tracking" element={<WallTrackingPage />} />
              <Route path="/requests" element={<RequestsPage />} />
              <Route path="/earnings" element={<EarningsPage />} />
              <Route path="/earnings/:paymentId" element={<InvoicePage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/notifications" element={<NotificationsPage empty="Updates about your walls and payments will show here." />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/support" element={<SupportPage text="Talk to the Mera Wall team about your walls, visits or payments." />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ContentProvider>
  );
}
