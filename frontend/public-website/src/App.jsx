import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { WEBSITE_CONTENT, toWebsiteContent } from '@merawall/shared';
import { ContentProvider } from '@merawall/client';
import { Footer } from './layout/Footer.jsx';
import { Header } from './layout/Header.jsx';
import { FloatingContact } from './layout/FloatingContact.jsx';
import { NewsPopup } from './layout/NewsPopup.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { AdvertisersPage } from './pages/AdvertisersPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { FaqsPage } from './pages/FaqsPage.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { HowItWorksPage } from './pages/HowItWorksPage.jsx';
import { NewsPage } from './pages/NewsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PolicyPage } from './pages/PolicyPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { WallPage } from './pages/WallPage.jsx';
import { AvailableWallsPage, BookedWallsPage } from './pages/WallsPages.jsx';

export function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <ContentProvider path="/content/website" initial={toWebsiteContent(WEBSITE_CONTENT)}>
      <div className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/available-walls" element={<AvailableWallsPage />} />
            <Route path="/booked-walls" element={<BookedWallsPage />} />
            <Route path="/walls/:wallId" element={<WallPage />} />
            <Route path="/advertisers" element={<AdvertisersPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/policies/:id" element={<PolicyPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
        <FloatingContact />
        <NewsPopup />
      </div>
    </ContentProvider>
  );
}
