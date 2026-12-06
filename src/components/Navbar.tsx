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
  Zap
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
  const isAgencyRoute = location.pathname.startsWith('/agency');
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
          <Link to="/" className="flex items-center gap-2.5 group">
            <svg
              viewBox="0 0 40 40"
              className="h-9 w-9 shrink-0 transition-transform duration-200 group-hover:scale-105"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="workezzy-mark-grad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#workezzy-mark-grad)" />
              <path
                d="M10.5 14L15 26L20 16.5L25 26L29.5 14"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Work<span className="bg-gradient-to-r from-cyan-600 to-emerald-600 bg-clip-text text-transparent">ezzy</span>
            </span>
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
                </div>
              )}

              {user.role === 'agency_admin' && (
                <div className="flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 px-3 py-1 font-semibold text-indigo-800">
                  <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> Agency Recruiter Portal
                </div>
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
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> Agency Recruitment Portal
            </div>
          ) : isAdminRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-purple-50 border border-purple-200/60 px-3 py-1 font-semibold text-xs text-purple-800 md:flex">
              <Shield className="h-3.5 w-3.5 text-purple-600" /> Administrative Security Console
            </div>
          ) : (
            /* Commercial Public Navigation Links */
            <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
              <Link to="/jobs" className="flex items-center gap-1.5 font-semibold text-emerald-600 hover:text-emerald-700">
                <Briefcase className="h-4 w-4" /> Browse Jobs
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('platform-overview')}
                className="transition hover:text-emerald-700 cursor-pointer"
              >
                Platform Overview
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('evidence-intelligence')}
                className="transition hover:text-emerald-700 cursor-pointer"
              >
                Evidence Intelligence
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="transition hover:text-emerald-700 cursor-pointer"
              >
                How It Works
              </button>
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-2 text-xs">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="font-semibold text-slate-800">{user.fullName}</span>
                <span className="rounded bg-slate-200 px-1.5 py-0.5 font-medium uppercase text-slate-600">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
            <div className="flex items-center gap-2">
              <Link
                to="/candidate/login"
                className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Candidate Sign In
              </Link>
              <Link
                to="/agency/login"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Agency Login / Register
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
