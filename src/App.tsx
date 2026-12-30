import { AcceptInvitation } from './components/OrganizationPanel';
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { warmupBackend } from './api/client';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { PublicSolutionPage } from './pages/PublicSolutionPage';
import { NotFoundPage } from './pages/NotFoundPage';
import {
  PrivacyPolicyPage,
  TermsPage,
  RefundPolicyPage,
  CancellationPolicyPage,
  ShippingDeliveryPolicyPage,
  GrievanceRedressalPage,
} from './pages/LegalPages';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PricingPage } from './pages/PricingPage';
import { CandidateLogin } from './pages/candidate/CandidateLogin';
import { BrowseJobs } from './pages/candidate/BrowseJobs';
import { AgencyLogin } from './pages/agency/AgencyLogin';
import { FreeJobPosting } from './pages/agency/FreeJobPosting';
import { AdminLogin } from './pages/admin/AdminLogin';
import { DemoRecruiterWorkspace } from './pages/demo/DemoRecruiterWorkspace';
import { HireSmartLandingPage } from './pages/hiresmart/HireSmartLandingPage';
import { AcademyCatalogPage } from './pages/academy/AcademyCatalogPage';
import { AcademyCourseDetailPage } from './pages/academy/AcademyCourseDetailPage';
import { CertificateVerifyPage } from './pages/academy/CertificateVerifyPage';
import { CyberShieldPublic } from './pages/CyberShieldPublic';
import { CyberShieldDashboardPage } from './pages/cybershield/CyberShieldDashboardPage';
import { AiChiefsPublic } from './pages/AiChiefsPublic';
import { PackagesPublic } from './pages/PackagesPublic';
import { MyProductsPage } from './pages/MyProductsPage';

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
const PackageBuilderPage = lazy(() => import('./pages/admin/PackageBuilderPage').then((m) => ({ default: m.PackageBuilderPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-slate-50">
    <div className="flex flex-col items-center gap-3 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
      <p className="text-xs font-medium">Loading workspace...</p>
    </div>
  </div>
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  useEffect(() => {
    warmupBackend();
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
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
            <Route path="/packages" element={<PackagesPublic />} />
            <Route path="/my-products" element={<MyProductsPage />} />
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
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </main>
        <AppFooter />
      </div>
    </Router>
  );
};

const AppFooter: React.FC = () => {
  const { pathname } = useLocation();
  const isWorkspaceRoute =
    pathname.startsWith('/agency') ||
    pathname.startsWith('/candidate') ||
    pathname.startsWith('/admin');

  if (isWorkspaceRoute) {
    return (
      <footer className="border-t border-slate-200 bg-white py-3 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="mx-auto max-w-[1600px] flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 Workezzy · HireSmart RaaS Workspace</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/terms-and-conditions" className="hover:text-indigo-600 transition">Terms</Link>
            <Link to="/privacy-policy" className="hover:text-indigo-600 transition">Privacy</Link>
            <Link to="/refund-policy" className="hover:text-indigo-600 transition">Refunds</Link>
            <Link to="/contact" className="hover:text-indigo-600 transition">Support</Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-slate-200 bg-white py-10 px-4 sm:px-6 lg:px-8 text-xs text-slate-600">
      <div className="mx-auto max-w-6xl grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-sm font-bold text-slate-900">Workezzy</p>
          <p className="mt-2 leading-relaxed text-slate-500">
            Career Development &amp; Verified Project-Evidence Recruitment Technology Platform.
          </p>
          <p className="mt-3 text-slate-400">© 2026 Workezzy. All rights reserved.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900 uppercase tracking-wider text-[11px]">Company</p>
          <ul className="mt-2.5 space-y-1.5">
            <li><Link to="/about" className="hover:text-indigo-600 transition">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-indigo-600 transition">Contact Us</Link></li>
            <li><Link to="/hiresmart" className="hover:text-indigo-600 transition">HireSmart (For Recruiters)</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 uppercase tracking-wider text-[11px]">Services</p>
          <ul className="mt-2.5 space-y-1.5">
            <li><Link to="/jobs" className="hover:text-indigo-600 transition">Find Jobs</Link></li>
            <li><Link to="/academy" className="hover:text-indigo-600 transition">Workezzy Academy</Link></li>
            <li><Link to="/academy" className="hover:text-indigo-600 transition">Career Development Courses</Link></li>
            <li><Link to="/demo" className="hover:text-indigo-600 transition">Recruitment Solutions</Link></li>
            <li><Link to="/pricing" className="hover:text-indigo-600 transition">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900 uppercase tracking-wider text-[11px]">Legal &amp; Support</p>
          <ul className="mt-2.5 space-y-1.5">
            <li><Link to="/terms-and-conditions" className="hover:text-indigo-600 transition">Terms and Conditions</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-indigo-600 transition">Privacy Policy</Link></li>
            <li><Link to="/refund-policy" className="hover:text-indigo-600 transition">Refund Policy</Link></li>
            <li><Link to="/cancellation-policy" className="hover:text-indigo-600 transition">Cancellation Policy</Link></li>
            <li><Link to="/shipping-and-delivery-policy" className="hover:text-indigo-600 transition">Shipping &amp; Digital Delivery</Link></li>
            <li><Link to="/contact" className="hover:text-indigo-600 transition">Customer Support</Link></li>
            <li><Link to="/grievance-redressal" className="hover:text-indigo-600 transition">Grievance Redressal</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default App;
