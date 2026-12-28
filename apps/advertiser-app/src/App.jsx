import { useEffect } from 'react';
import { Building2, CalendarCheck, Heart, Home, MapPin, Search, User } from 'lucide-react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { WEBSITE_CONTENT, toAdvertiserAppContent } from '@merawall/shared';
import { AppLayout, ContentProvider, LoginBanner, LoginScreen, NotificationsPage, SignedInOnly, SupportPage } from '@merawall/client';
import { BookPage } from './pages/BookPage.jsx';
import { BrandBanner } from './pages/BrandBanner.jsx';
import { BookingPage } from './pages/BookingPage.jsx';
import { BookingsPage } from './pages/BookingsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { InvoicePage } from './pages/InvoicePage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { WallPage } from './pages/WallPage.jsx';
import { SavedPage, WallsPage } from './pages/WallsPage.jsx';

const LOGIN_BANNERS = [<BrandBanner key="brand" />, <LoginBanner key="blue" />];
const SIGN_UP = {
  title: 'Create Your Account',
  text: 'Find walls, ask for prices and book.',
  fields: [
    { key: 'company', label: 'Company or brand', icon: Building2, autoComplete: 'organization', max: 100 },
    { key: 'name', label: 'Your name', icon: User, autoComplete: 'name', max: 80 },
    { key: 'city', label: 'City', icon: MapPin, autoComplete: 'address-level2', max: 60 },
  ],
};

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const nav = [
    { to: '/', icon: Home, label: 'Home', active: pathname === '/' },
    { to: '/bookings', icon: CalendarCheck, label: 'Bookings', active: pathname.startsWith('/bookings') },
    { to: '/walls', icon: Search, label: 'Find Walls', active: pathname.startsWith('/walls') },
    { to: '/saved', icon: Heart, label: 'Saved', active: pathname === '/saved' },
    { to: '/profile', icon: User, label: 'Profile', active: pathname === '/profile' },
  ];
  return (
    <ContentProvider path="/content/advertiser-app" initial={toAdvertiserAppContent(WEBSITE_CONTENT)}>
      <div className="relative mx-auto min-h-dvh max-w-[480px] bg-cream shadow-card">
        <Routes>
          {['/login', '/signup'].map((path) => <Route key={path} path={path} element={<LoginScreen title="Welcome, Advertiser!" text="Find the right wall for your brand." signUp={SIGN_UP} banners={LOGIN_BANNERS} />} />)}
          <Route element={<SignedInOnly />}>
            <Route element={<AppLayout nav={nav} flat />}>
              <Route index element={<HomePage />} />
              <Route path="/walls" element={<WallsPage />} />
              <Route path="/walls/:wallId" element={<WallPage />} />
              <Route path="/walls/:wallId/book" element={<BookPage />} />
              <Route path="/saved" element={<SavedPage />} />
              <Route path="/bookings" element={<BookingsPage />} />
              <Route path="/bookings/:bookingId" element={<BookingPage />} />
              <Route path="/bookings/:bookingId/invoice" element={<InvoicePage />} />
              <Route path="/notifications" element={<NotificationsPage empty="Updates about your bookings will show here." />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/support" element={<SupportPage text="Talk to the Mera Wall team about walls, prices or your bookings." />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ContentProvider>
  );
}
