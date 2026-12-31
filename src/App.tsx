import { AcceptInvitation } from './components/OrganizationPanel';
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { warmupBackend } from './api/client';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PublicGuide, ProductNotes } from './pages/PublicGuide';
import { SeoRouteHead } from './components/SeoHead';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
const AppLauncherPage = lazy(() => import('./pages/AppLauncherPage').then(m => ({default: m.AppLauncherPage})));
const HiringGatewayPage = lazy(() => import('./pages/HiringGatewayPage').then(m => ({default: m.HiringGatewayPage})));
const PublicSolutionPage = lazy(() => import('./pages/PublicSolutionPage').then(m => ({default: m.PublicSolutionPage})));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({default: m.NotFoundPage})));
import {
  PrivacyPolicyPage,
  TermsPage,
  RefundPolicyPage,
  CancellationPolicyPage,
  ShippingDeliveryPolicyPage,
  GrievanceRedressalPage,
} from './pages/LegalPages';
const AboutPage = lazy(() => import('./pages/AboutPage').then(m => ({default: m.AboutPage})));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({default: m.ContactPage})));
const PricingPage = lazy(() => import('./pages/PricingPage').then(m => ({default: m.PricingPage})));
const CandidateLogin = lazy(() => import('./pages/candidate/CandidateLogin').then(m => ({default: m.CandidateLogin})));
const BrowseJobs = lazy(() => import('./pages/candidate/BrowseJobs').then(m => ({default: m.BrowseJobs})));
const AgencyLogin = lazy(() => import('./pages/agency/AgencyLogin').then(m => ({default: m.AgencyLogin})));
const AiChiefsBusinessLogin = lazy(() => import('./pages/AiChiefsBusinessLogin').then(m => ({default: m.AiChiefsBusinessLogin})));
const AiChiefsPricingPage = lazy(() => import('./pages/admin/AiChiefsPricingPage').then(m => ({default: m.AiChiefsPricingPage})));
const FreeJobPosting = lazy(() => import('./pages/agency/FreeJobPosting').then(m => ({default: m.FreeJobPosting})));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin').then(m => ({default: m.AdminLogin})));
const DemoRecruiterWorkspace = lazy(() => import('./pages/demo/DemoRecruiterWorkspace').then(m => ({default: m.DemoRecruiterWorkspace})));
const HireSmartLandingPage = lazy(() => import('./pages/hiresmart/HireSmartLandingPage').then(m => ({default: m.HireSmartLandingPage})));
const AcademyCatalogPage = lazy(() => import('./pages/academy/AcademyCatalogPage').then(m => ({default: m.AcademyCatalogPage})));
const AcademyCourseDetailPage = lazy(() => import('./pages/academy/AcademyCourseDetailPage').then(m => ({default: m.AcademyCourseDetailPage})));
const CertificateVerifyPage = lazy(() => import('./pages/academy/CertificateVerifyPage').then(m => ({default: m.CertificateVerifyPage})));
const CyberShieldPublic = lazy(() => import('./pages/CyberShieldPublic').then(m => ({default: m.CyberShieldPublic})));
const CyberShieldDashboardPage = lazy(() => import('./pages/cybershield/CyberShieldDashboardPage').then(m => ({default: m.CyberShieldDashboardPage})));
const AiChiefsPublic = lazy(() => import('./pages/AiChiefsPublic').then(m => ({default: m.AiChiefsPublic})));
const PackagesPublic = lazy(() => import('./pages/PackagesPublic').then(m => ({default: m.PackagesPublic})));
const MyProductsPage = lazy(() => import('./pages/MyProductsPage').then(m => ({default: m.MyProductsPage})));
const DownloadsPage = lazy(() => import('./pages/DownloadsPage').then(m => ({default: m.DownloadsPage})));

const CandidateDashboard = lazy(() => import('./pages/candidate/CandidateDashboard').then((m) => ({ default: m.CandidateDashboard })));
const AgencyDashboard = lazy(() => import('./pages/agency/AgencyDashboard').then((m) => ({ default: m.AgencyDashboard })));
const RequirementCreate = lazy(() => import('./pages/agency/RequirementCreate').then((m) => ({ default: m.RequirementCreate })));
const RequirementDetail = lazy(() => import('./pages/agency/RequirementDetail').then((m) => ({ default: m.RequirementDetail })));
const PrivateCvScreening = lazy(() => import('./pages/agency/PrivateCvScreening').then((m) => ({ default: m.PrivateCvScreening })));
const HireSmartServices = lazy(() => import('./pages/agency/HireSmartServices').then((m) => ({ default: m.HireSmartServices })));
const CreditsAndBilling = lazy(() => import('./pages/agency/CreditsAndBilling').then((m) => ({ default: m.CreditsAndBilling })));
const HiringPipelinePage = lazy(() => import('./pages/agency/HiringPipelinePage').then((m) => ({ default: m.HiringPipelinePage })));
const PipelineSettingsPage = lazy(() => import('./pages/agency/PipelineSettingsPage').then((m) => ({ default: m.PipelineSettingsPage })));
const ExchangePage = lazy(() => import('./pages/agency/ExchangePage').then((m) => ({ default: m.ExchangePage })));
const AiCeoPage = lazy(() => import('./pages/agency/AiCeoPage').then((m) => ({ default: m.AiCeoPage })));
const AiChiefSalesPage = lazy(() => import('./pages/agency/AiChiefSalesPage').then((m) => ({ default: m.AiChiefSalesPage })));
const MyWorkPortalPage = lazy(() => import('./pages/agency/MyWorkPortalPage').then((m) => ({ default: m.MyWorkPortalPage })));
const WorkInviteAcceptPage = lazy(() => import('./pages/WorkInviteAcceptPage').then((m) => ({ default: m.WorkInviteAcceptPage })));
const AddOns = lazy(() => import('./pages/agency/AddOns'));
const CyberShieldAdmin = lazy(() => import('./pages/admin/CyberShieldAdmin'));
const TeamOpsPage = lazy(() => import('./pages/agency/TeamOpsPage').then((m) => ({ default: m.TeamOpsPage })));
const MyGrowthPage = lazy(() => import('./pages/agency/MyGrowthPage').then((m) => ({ default: m.MyGrowthPage })));
const CareerAgentPage = lazy(() => import('./pages/candidate/CareerAgentPage').then((m) => ({ default: m.CareerAgentPage })));
const HiringIntelligenceHub = lazy(() => import('./pages/agency/HiringIntelligenceHub').then((m) => ({ default: m.HiringIntelligenceHub })));
const ApplicationScreeningPage = lazy(() => import('./pages/agency/ApplicationScreeningPage').then((m) => ({ default: m.ApplicationScreeningPage })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const AcademyPlayerPage = lazy(() => import('./pages/academy/AcademyPlayerPage').then((m) => ({ default: m.AcademyPlayerPage })));
const BeatWorkezzyPage = lazy(() => import('./pages/campaigns/BeatWorkezzyPage').then((m) => ({ default: m.BeatWorkezzyPage })));
const ResumeReadinessPage = lazy(() => import('./pages/campaigns/ResumeReadinessPage').then((m) => ({ default: m.ResumeReadinessPage })));
const PartnerPortalPage = lazy(() => import('./pages/partners/PartnerPortalPage').then((m) => ({ default: m.PartnerPortalPage })));
const GrowthCommandCentrePage = lazy(() => import('./pages/admin/GrowthCommandCentrePage').then((m) => ({ default: m.GrowthCommandCentrePage })));
const PartnerCommissionAdminPage = lazy(() => import('./pages/admin/PartnerCommissionAdminPage').then((m) => ({ default: m.PartnerCommissionAdminPage })));
const PackageBuilderPage = lazy(() => import('./pages/admin/PackageBuilderPage').then((m) => ({ default: m.PackageBuilderPage })));
import { captureReferralFromUrl } from './utils/referralAttribution';

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      <p className="text-xs font-medium">Loading workspace...</p>
    </div>
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  useEffect(() => {
    captureReferralFromUrl(search, pathname);
  }, [search, pathname]);
  return null;
};

const AppOnlyHidden: React.FC<React.PropsWithChildren> = ({children}) => {
  const {pathname} = useLocation();
  return pathname.replace(/\/$/, '') === '/app' ? null : <>{children}</>;
};

export const App: React.FC = () => {
  useEffect(() => {
    warmupBackend();
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <SeoRouteHead />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <AppOnlyHidden><Navbar /></AppOnlyHidden>
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<AppLauncherPage />} />
            <Route path="/hiring" element={<HiringGatewayPage />} />
            <Route path="/talent-search" element={<PublicSolutionPage slug="talent-search" />} />
            <Route path="/application-screening" element={<PublicSolutionPage slug="application-screening" />} />
            <Route path="/private-cv-screening" element={<PublicSolutionPage slug="private-cv-screening" />} />
            <Route path="/requirement-feasibility" element={<PublicSolutionPage slug="requirement-feasibility" />} />
            <Route path="/skill-passport" element={<PublicSolutionPage slug="skill-passport" />} />
            <Route path="/job-assist" element={<PublicSolutionPage slug="job-assist" />} />
            <Route path="/demo" element={<DemoRecruiterWorkspace />} />
            <Route path="/jobs" element={<BrowseJobs />} />
            <Route path="/jobs/:id" element={<BrowseJobs />} />
            <Route path="/academy" element={<AcademyCatalogPage />} />
            <Route path="/academy/learn/:slug" element={<ProtectedRoute allowedRoles={['candidate', 'agency_admin', 'recruiter', 'super_admin']}><AcademyPlayerPage /></ProtectedRoute>} />
            <Route path="/academy/verify/:certificateId" element={<CertificateVerifyPage />} />
            <Route path="/academy/:slug" element={<AcademyCourseDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/beat-workezzy" element={<BeatWorkezzyPage />} />
            <Route path="/resume-readiness" element={<ResumeReadinessPage />} />
            <Route path="/partners" element={<PartnerPortalPage />} />
            <Route path="/cybershield" element={<CyberShieldPublic />} />
            <Route path="/cybershield/dashboard" element={<CyberShieldDashboardPage />} />
            <Route path="/ai-chiefs" element={<AiChiefsPublic />} />
            <Route path="/ai-ceo" element={<PublicGuide />} />
            <Route path="/ai-chief-sales-officer" element={<PublicGuide />} />
            <Route path="/faq" element={<PublicGuide />} />
            <Route path="/packages" element={<PackagesPublic />} />
            <Route path="/downloads" element={<DownloadsPage />} />
            <Route path="/my-products" element={<MyProductsPage />} />
            <Route path="/admin/ai-chiefs-pricing" element={<ProtectedRoute allowedRoles={['super_admin']}><AiChiefsPricingPage /></ProtectedRoute>} />
            <Route path="/admin/cybershield" element={<ProtectedRoute allowedRoles={['super_admin']}><CyberShieldAdmin /></ProtectedRoute>} />
            <Route
              path="/admin/packages"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <PackageBuilderPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/growth"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <GrowthCommandCentrePage />
                </ProtectedRoute>
              }
            />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />
            <Route path="/cancellation-policy" element={<CancellationPolicyPage />} />
            <Route path="/shipping-and-delivery-policy" element={<ShippingDeliveryPolicyPage />} />
            <Route path="/grievance-redressal" element={<GrievanceRedressalPage />} />

            {/* Public Authentication & HireSmart Portals */}
            <Route path="/hiresmart" element={<HireSmartLandingPage />} />
            <Route path="/hiresmart/login" element={<AgencyLogin initialTab="login" />} />
            <Route path="/ai-chiefs/login" element={<AiChiefsBusinessLogin />} />
            <Route path="/work/invite" element={<WorkInviteAcceptPage />} />
            <Route path="/ai-chiefs/invite" element={<WorkInviteAcceptPage />} />
            <Route path="/hiresmart/register" element={<AgencyLogin initialTab="register" />} />
            <Route path="/candidate/login" element={<CandidateLogin />} />
            <Route path="/agency/join" element={<AcceptInvitation />} />
            <Route path="/agency/login" element={<AgencyLogin initialTab="login" />} />

            {/* Private Super Admin Login */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Candidate Portal: Strictly candidate & super_admin only */}
            <Route
              path="/candidate"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CandidateDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/career-agent"
              element={
                <ProtectedRoute allowedRoles={['candidate', 'super_admin']}>
                  <CareerAgentPage />
                </ProtectedRoute>
              }
            />

            {/* Agency Portal: Strictly agency_admin, recruiter & super_admin only */}
            <Route
              path="/agency"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <AgencyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/requirements/new"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <RequirementCreate />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/job-postings/new"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <FreeJobPosting />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/requirements/:id"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <RequirementDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/private-cvs"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <PrivateCvScreening />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/services"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HireSmartServices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/billing"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <CreditsAndBilling />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/pipeline"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringPipelinePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/exchange"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <ExchangePage />
                </ProtectedRoute>
              }
            />
            <Route path="/agency/addons/*" element={<ProtectedRoute allowedRoles={['agency_admin','recruiter','super_admin']}><AddOns /></ProtectedRoute>} />
            <Route
              path="/agency/ai-ceo"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <AiCeoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/ai-cso"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <AiChiefSalesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/my-work"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <MyWorkPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-work"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <MyWorkPortalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/team-ops"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <TeamOpsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/my-growth"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <MyGrowthPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/settings/pipeline"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <PipelineSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/outcomes"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="outcomes" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/client-dna"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="client-dna" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/revenue"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="revenue" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/feasibility"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="feasibility" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/mailer"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="mailer" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/team"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <HiringIntelligenceHub mode="team" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/application-screening"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <ApplicationScreeningPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agency/clients"
              element={
                <ProtectedRoute allowedRoles={['agency_admin', 'recruiter', 'super_admin']}>
                  <AgencyDashboard initialTab="clients" />
                </ProtectedRoute>
              }
            />

            {/* Super Admin Console: Strictly super_admin only */}
            <Route
              path="/admin/partners"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <PartnerCommissionAdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <AppOnlyHidden><ProductNotes /></AppOnlyHidden>
          </Suspense>
        </main>
        <AppOnlyHidden><Footer /></AppOnlyHidden>
      </div>
    </Router>
  );
};

export default App;
