import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { PANELS, PERMISSION as P, can } from '@merawall/shared';
import { SignedInOnly, useSession } from '@merawall/client';
import { ErrorState } from '@merawall/ui';
import { Shell } from './layout/Shell.jsx';
import { AccountPage } from './pages/AccountPage.jsx';
import { ActivityPage } from './pages/ActivityPage.jsx';
import { AdvertisersPage, OwnersPage } from './pages/PeoplePages.jsx';
import { AlertsPage } from './pages/AlertsPage.jsx';
import { BookingPage } from './pages/BookingPage.jsx';
import { BookingsPage } from './pages/BookingsPage.jsx';
import { BranchesPage } from './pages/BranchesPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { EnquiriesPage } from './pages/EnquiriesPage.jsx';
import { LeadPage } from './pages/LeadPage.jsx';
import { LeadsPage } from './pages/LeadsPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { PaymentsPage } from './pages/PaymentsPage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';
import { RolesPage } from './pages/RolesPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { StaffPage } from './pages/StaffPage.jsx';
import { WebsitePage } from './pages/WebsitePage.jsx';

/** Hides a page the role cannot use. The API refuses its requests in any case. */
function Need({ permission }) {
  return can(useSession().user.role, permission) ? <Outlet /> : <ErrorState message="Your role cannot open this page." />;
}

const page = (permission, routes) => <Route key={permission} element={<Need permission={permission} />}>{routes}</Route>;

export function PanelApp({ panel, demoPeople }) {
  const title = PANELS[panel];
  return (
    <Routes>
      <Route path="/login" element={<LoginPage panel={panel} demoPeople={demoPeople} />} />
      <Route element={<SignedInOnly />}>
        <Route element={<Shell title={title} />}>
          <Route index element={<DashboardPage />} />
          <Route path="/leads" element={<LeadsPage key="all" view="all" />} />
          <Route path="/leads/:leadId" element={<LeadPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/bookings/:bookingId" element={<BookingPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/notifications" element={<AlertsPage />} />
          {page(P.LEAD_ASSIGN, <Route path="/leads/new" element={<LeadsPage key="new" view="new" />} />)}
          {page(P.LEAD_APPROVE, <><Route path="/leads/verified" element={<LeadsPage key="verified" view="verified" />} /><Route path="/leads/rejected" element={<LeadsPage key="rejected" view="rejected" />} /></>)}
          {page(P.INVENTORY_MANAGE, <Route path="/inventory" element={<LeadsPage key="inventory" view="inventory" />} />)}
          {page(P.LEAD_EDIT, <Route path="/owners" element={<OwnersPage />} />)}
          {page(P.ENQUIRY_MANAGE, <Route path="/enquiries" element={<EnquiriesPage />} />)}
          {page(P.ADVERTISER_MANAGE, <Route path="/advertisers" element={<AdvertisersPage />} />)}
          {page(P.PAYMENT_MANAGE, <Route path="/payments" element={<PaymentsPage />} />)}
          {page(P.STAFF_MANAGE, <><Route path="/staff" element={<StaffPage />} /><Route path="/roles" element={<RolesPage />} /></>)}
          {page(P.BRANCH_MANAGE, <Route path="/branches" element={<BranchesPage />} />)}
          {page(P.REPORT_READ, <Route path="/reports" element={<ReportsPage />} />)}
          {page(P.ACTIVITY_READ, <Route path="/activity" element={<ActivityPage />} />)}
          {page(P.CMS_MANAGE, <Route path="/website" element={<WebsitePage />} />)}
          {page(P.SETTINGS_MANAGE, <Route path="/settings" element={<SettingsPage />} />)}
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
