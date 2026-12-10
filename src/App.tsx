import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { PrivacyPolicyPage, TermsPage, RefundPolicyPage } from './pages/LegalPages';
import { CandidateLogin } from './pages/candidate/CandidateLogin';
import { CandidateDashboard } from './pages/candidate/CandidateDashboard';
import { BrowseJobs } from './pages/candidate/BrowseJobs';
import { AgencyLogin } from './pages/agency/AgencyLogin';
import { AgencyDashboard } from './pages/agency/AgencyDashboard';
import { RequirementCreate } from './pages/agency/RequirementCreate';
import { FreeJobPosting } from './pages/agency/FreeJobPosting';
import { RequirementDetail } from './pages/agency/RequirementDetail';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { DemoRecruiterWorkspace } from './pages/demo/DemoRecruiterWorkspace';

export const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/demo" element={<DemoRecruiterWorkspace />} />
            <Route path="/jobs" element={<BrowseJobs />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/refund-policy" element={<RefundPolicyPage />} />

            {/* Public Authentication Portals */}
            <Route path="/candidate/login" element={<CandidateLogin />} />
            <Route path="/agency/login" element={<AgencyLogin />} />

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

            {/* Super Admin Console: Strictly super_admin only */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['super_admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-200 bg-white py-6 px-4 text-center text-xs text-slate-500">
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© 2026 Workezzy. Verified Project-Evidence Hiring Platform.</p>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="hover:text-indigo-600 transition">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-indigo-600 transition">Terms &amp; Conditions</Link>
              <Link to="/refund-policy" className="hover:text-indigo-600 transition">Refund Policy</Link>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;
