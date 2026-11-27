import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { CandidateLogin } from './pages/candidate/CandidateLogin';
import { CandidateDashboard } from './pages/candidate/CandidateDashboard';
import { AgencyLogin } from './pages/agency/AgencyLogin';
import { AgencyDashboard } from './pages/agency/AgencyDashboard';
import { RequirementCreate } from './pages/agency/RequirementCreate';
import { RequirementDetail } from './pages/agency/RequirementDetail';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';

export const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />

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
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          <p>© 2026 Workessy. Project-to-Requirement Intelligence + Recruitment Automation SaaS.</p>
        </footer>
      </div>
    </Router>
  );
};

export default App;
