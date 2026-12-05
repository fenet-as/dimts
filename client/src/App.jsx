import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppStateProvider } from './state/AppStateContext';

import { WelcomePage } from './pages/survivor/WelcomePage';
import { LandingPage } from './pages/survivor/LandingPage';
import { SupportPage } from './pages/survivor/SupportPage';
import { AreaPage } from './pages/survivor/AreaPage';
import { DetailsPage } from './pages/survivor/DetailsPage';
import { ReviewReportPage } from './pages/survivor/ReviewReportPage';
import { PinPage } from './pages/survivor/PinPage';
import { MatchesPage } from './pages/survivor/MatchesPage';
import { CoordinatorHelpPage } from './pages/survivor/CoordinatorHelpPage';
import { ConsentPage } from './pages/survivor/ConsentPage';
import { ConfirmationPage } from './pages/survivor/ConfirmationPage';
import { CheckCasePage } from './pages/survivor/CheckCasePage';
import { CaseStatusPage } from './pages/survivor/CaseStatusPage';
import { EmergencyPage } from './pages/survivor/EmergencyPage';
import { AiSupportPage } from './pages/survivor/AiSupportPage';

const lazyNamed = (loader, name) =>
  lazy(() => loader().then((mod) => ({ default: mod[name] })));

const StaffLoginPage = lazyNamed(() => import('./pages/StaffLoginPage'), 'StaffLoginPage');
const OrgRegisterPage = lazyNamed(() => import('./pages/org/OrgRegisterPage'), 'OrgRegisterPage');
const OrgReferralsPage = lazyNamed(() => import('./pages/org/OrgReferralsPage'), 'OrgReferralsPage');
const OrgReferralDetailPage = lazyNamed(() => import('./pages/org/OrgReferralDetailPage'), 'OrgReferralDetailPage');
const OrgProfilePage = lazyNamed(() => import('./pages/org/OrgProfilePage'), 'OrgProfilePage');
const CoordinatorQueuePage = lazyNamed(() => import('./pages/coordinator/CoordinatorQueuePage'), 'CoordinatorQueuePage');
const CoordinatorFollowupsPage = lazyNamed(() => import('./pages/coordinator/CoordinatorFollowupsPage'), 'CoordinatorFollowupsPage');
const AdminOrganizationsPage = lazyNamed(() => import('./pages/admin/AdminOrganizationsPage'), 'AdminOrganizationsPage');
const AdminAuditPage = lazyNamed(() => import('./pages/admin/AdminAuditPage'), 'AdminAuditPage');

function RouteFallback() {
  const { t } = useTranslation();
  return (
    <div style={{ padding: 'var(--space-24)', textAlign: 'center' }} className="text-body">
      {t('common.loading')}
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Survivor flow (S1 - S13) */}
            <Route path="/" element={<WelcomePage />} />
            <Route path="/hub" element={<LandingPage />} />
            <Route path="/intake/support" element={<SupportPage />} />
            <Route path="/intake/area" element={<AreaPage />} />
            <Route path="/intake/details" element={<DetailsPage />} />
            <Route path="/intake/review" element={<ReviewReportPage />} />
            <Route path="/intake/pin" element={<PinPage />} />
            <Route path="/intake/matches" element={<MatchesPage />} />
            <Route path="/intake/coordinator-help" element={<CoordinatorHelpPage />} />
            <Route path="/intake/consent" element={<ConsentPage />} />
            <Route path="/intake/confirmation" element={<ConfirmationPage />} />
            <Route path="/case/check" element={<CheckCasePage />} />
            <Route path="/case/status" element={<CaseStatusPage />} />
            <Route path="/ai-support" element={<AiSupportPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />

            {/* Staff, Coordinator & Admin portals (lazy-loaded to keep survivor bundle lean) */}
            <Route path="/staff/login" element={<StaffLoginPage />} />
            <Route path="/org/register" element={<OrgRegisterPage />} />
            <Route path="/org/referrals" element={<OrgReferralsPage />} />
            <Route path="/org/referrals/:id" element={<OrgReferralDetailPage />} />
            <Route path="/org/profile" element={<OrgProfilePage />} />
            <Route path="/coordinator/queue" element={<CoordinatorQueuePage />} />
            <Route path="/coordinator/followups" element={<CoordinatorFollowupsPage />} />
            <Route path="/admin/organizations" element={<AdminOrganizationsPage />} />
            <Route path="/admin/audit" element={<AdminAuditPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppStateProvider>
  );
}
