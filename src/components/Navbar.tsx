import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AuthModal } from './AuthModal';
import {
  Sparkles,
  User,
  Briefcase,
  Shield,
  LogOut,
  ChevronDown,
  Layers,
  Coins,
  FileCheck,
  Zap
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [initialAuthRole, setInitialAuthRole] = useState<'candidate' | 'agency_admin' | 'super_admin'>('candidate');

  const handleOpenAuth = (role: 'candidate' | 'agency_admin' | 'super_admin' = 'candidate') => {
    setInitialAuthRole(role);
    setIsAuthModalOpen(true);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900">Workessy</span>
              <span className="ml-1 text-xs font-semibold uppercase tracking-wider text-emerald-600">AI</span>
            </div>
          </Link>

          {/* Role-Aware Navigation Bar */}
          {isAuthenticated && user ? (
            <div className="hidden items-center gap-2 text-xs md:flex">
              {user.role === 'candidate' && (
                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/60 px-3 py-1 font-semibold text-emerald-800">
                  <User className="h-3.5 w-3.5 text-emerald-600" /> Candidate Portal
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
          ) : (
            /* Unauthenticated Demo Quick-Links */
            <div className="hidden items-center gap-2 rounded-lg bg-slate-100 p-1 text-xs md:flex">
              <span className="px-2 font-medium text-slate-500">Portals:</span>
              <button
                type="button"
                onClick={() => handleOpenAuth('candidate')}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-700 transition hover:bg-white hover:text-emerald-700 hover:shadow-sm"
              >
                <User className="h-3.5 w-3.5 text-emerald-600" /> Candidate
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('agency_admin')}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-700 transition hover:bg-white hover:text-indigo-700 hover:shadow-sm"
              >
                <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> Agency
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('super_admin')}
                className="flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium text-slate-700 transition hover:bg-white hover:text-purple-700 hover:shadow-sm"
              >
                <Shield className="h-3.5 w-3.5 text-purple-600" /> Super Admin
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
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenAuth('candidate')}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" /> Demo Switch
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('candidate')}
                className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Candidate Sign In
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth('agency_admin')}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Agency Login
              </button>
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
