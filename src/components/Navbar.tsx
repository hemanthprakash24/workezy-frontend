import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AuthModal } from './AuthModal';
import {
  Sparkles,
  User,
  Briefcase,
  Shield,
  LogOut,
  ArrowLeft,
  ChevronDown,
  Layers,
  Coins,
  FileCheck,
  Zap,
  LogIn
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, syncPortalSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    syncPortalSession(location.pathname);
  }, [location.pathname, syncPortalSession]);

  useEffect(() => {
    const onFocus = () => syncPortalSession(window.location.pathname);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [syncPortalSession]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [initialAuthRole, setInitialAuthRole] = useState<'candidate' | 'agency_admin' | 'super_admin'>('candidate');

  const isCandidateRoute = location.pathname.startsWith('/candidate');
  const isAgencyRoute = location.pathname.startsWith('/agency') || /^\/hiresmart\/(login|register)/.test(location.pathname);
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isDedicatedPortal = isCandidateRoute || isAgencyRoute || isAdminRoute;

  const handleOpenAuth = (role: 'candidate' | 'agency_admin' | 'super_admin' = 'candidate') => {
    if (role === 'candidate') {
      navigate('/candidate/login');
    } else if (role === 'agency_admin') {
      navigate('/agency/login');
    } else if (role === 'super_admin') {
      navigate('/admin/login');
    } else {
      setInitialAuthRole(role);
      setIsAuthModalOpen(true);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center group">
            <div className="flex h-9 sm:h-14 items-center overflow-hidden rounded-lg">
              <img
                src="/workezzy-logo.png?v=3e5424f2"
                alt="Workezzy"
                className="h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </div>
          </Link>

          {/* Role-Aware / Route-Aware Navigation Bar */}
          {isAuthenticated && user ? (
            <div className="hidden items-center gap-2 text-xs md:flex">
              {user.role === 'candidate' && (
                <div className="flex items-center gap-2">
                  <Link
                    to="/candidate"
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/60 px-3 py-1 font-semibold text-emerald-800"
                  >
                    <User className="h-3.5 w-3.5 text-emerald-600" /> Candidate Portal
                  </Link>
                  <Link
                    to="/jobs"
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 font-semibold text-slate-700 hover:text-emerald-700 hover:border-emerald-300 transition"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-emerald-600" /> Browse Jobs
                  </Link>
                  <Link
                    to="/academy"
                    className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                  >
                    <Layers className="h-3.5 w-3.5 text-indigo-600" /> Academy
                  </Link>
                </div>
              )}

              {(user.role === 'agency_admin' || user.role === 'recruiter') && (
                <Link
                  to="/agency"
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 px-3 py-1 font-semibold text-indigo-800 hover:bg-indigo-100 transition"
                >
                  <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> HireSmart Workspace
                </Link>
              )}

              {user.role === 'super_admin' && (
                <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 text-xs">
                  <span className="px-2 font-medium text-slate-500">Platform Oversight:</span>
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold text-purple-700 transition hover:bg-white hover:shadow-sm"
                  >
                    <Shield className="h-3.5 w-3.5 text-purple-600" /> Admin Console
                  </Link>
                  <Link
                    to="/agency"
                    className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-700 transition hover:bg-white hover:text-indigo-700 hover:shadow-sm"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> Agency View
                  </Link>
                  <Link
                    to="/candidate"
                    className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-700 transition hover:bg-white hover:text-emerald-700 hover:shadow-sm"
                  >
                    <User className="h-3.5 w-3.5 text-emerald-600" /> Candidate View
                  </Link>
                </div>
              )}
            </div>
          ) : isCandidateRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/60 px-3 py-1 font-semibold text-xs text-emerald-800 md:flex">
              <User className="h-3.5 w-3.5 text-emerald-600" /> Candidate Portal
            </div>
          ) : isAgencyRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 px-3 py-1 font-semibold text-xs text-indigo-800 md:flex">
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> HireSmart Workspace
            </div>
          ) : isAdminRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-purple-50 border border-purple-200/60 px-3 py-1 font-semibold text-xs text-purple-800 md:flex">
              <Shield className="h-3.5 w-3.5 text-purple-600" /> Administrative Security Console
            </div>
          ) : (
            /* Commercial Public Navigation Links */
            <nav aria-label="Primary navigation" className="hidden items-center gap-5 text-sm font-medium text-slate-600 lg:flex">
              <button
                type="button"
                onClick={() => scrollToSection('products')}
                className="font-semibold text-slate-700 hover:text-indigo-700 whitespace-nowrap cursor-pointer"
              >
                Products
              </button>
              <Link to="/packages" className="font-semibold text-slate-700 hover:text-indigo-700 whitespace-nowrap">
                Packages
              </Link>
              <Link to="/cybershield" className="font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap">
                For Individuals
              </Link>
              <Link to="/hiresmart" className="font-semibold text-indigo-600 hover:text-indigo-700 whitespace-nowrap">
                For Businesses
              </Link>
              <Link to="/contact" className="font-semibold text-slate-700 hover:text-indigo-700 whitespace-nowrap">
                Support
              </Link>
            </nav>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-2 text-xs">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="hidden max-w-36 truncate font-semibold text-slate-800 sm:inline">
                  {user.fullName
                    ? user.fullName.replace(/\b\w/g, (c) => c.toUpperCase())
                    : ''}
                </span>
                <span className="whitespace-nowrap rounded bg-slate-200 px-1.5 py-0.5 font-medium text-slate-700">
                  {user.role === 'agency_admin'
                    ? 'Agency Admin'
                    : user.role === 'super_admin'
                    ? 'Super Admin'
                    : user.role === 'recruiter'
                    ? 'Recruiter'
                    : 'Candidate'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          ) : isDedicatedPortal ? (
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-500" /> Back to Home
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <Link
                to="/my-products"
                className="hidden sm:inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                My Products
              </Link>
              <Link
                to="/candidate/login"
                className="flex min-h-10 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 sm:px-3.5 text-center text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                Candidate Login
              </Link>
              <Link
                to="/hiresmart/login"
                className="flex min-h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-2.5 sm:px-3.5 text-center text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <LogIn className="hidden sm:block h-3.5 w-3.5" /> Login
              </Link>
            </div>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialRole={initialAuthRole}
      />
    </header>
  );
};
