import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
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

import { StaffLoginPage } from './pages/StaffLoginPage';
import { OrgRegisterPage } from './pages/org/OrgRegisterPage';
import { OrgReferralsPage } from './pages/org/OrgReferralsPage';
import { OrgReferralDetailPage } from './pages/org/OrgReferralDetailPage';
import { OrgProfilePage } from './pages/org/OrgProfilePage';
import { CoordinatorQueuePage } from './pages/coordinator/CoordinatorQueuePage';
import { CoordinatorFollowupsPage } from './pages/coordinator/CoordinatorFollowupsPage';
import { AdminOrganizationsPage } from './pages/admin/AdminOrganizationsPage';
import { AdminAuditPage } from './pages/admin/AdminAuditPage';

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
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
          <Route path="/emergency" element={<EmergencyPage />} />

          {/* Staff, Coordinator & Admin portals */}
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
      </BrowserRouter>
    </AppStateProvider>
  );
}
