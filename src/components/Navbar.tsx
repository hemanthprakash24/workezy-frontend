import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AuthModal } from './AuthModal';
import {
  User,
  Briefcase,
  Shield,
  LogOut,
  ArrowLeft,
  Layers,
  LogIn,
  ChevronDown,
  ShieldCheck,
  Bot,
  Building2,
  Home,
  Store,
  Users,
  Search,
  Menu,
  X,
} from 'lucide-react';

const PRODUCT_DROPDOWN = [
  {
    name: 'Cyber THaD',
    sub: 'Digital safety & fraud defense',
    to: '/cybershield',
    icon: ShieldCheck,
    accent: 'text-[#064E3B] bg-[#D1FAE5]',
  },
  {
    name: 'AI Boardroom',
    sub: 'AI CEO & AI Chief Sales Officer',
    to: '/ai-chiefs',
    icon: Bot,
    accent: 'text-[#4C1D95] bg-[#F3E8FF]',
  },
  {
    name: 'Hiring',
    sub: 'Candidate jobs & HireSmart recruiter ATS',
    to: '/hiring',
    icon: Briefcase,
    accent: 'text-[#1E3A8A] bg-[#DBEAFE]',
  },
] as const;

const SOLUTIONS_DROPDOWN = [
  { name: 'For Individuals', to: '/cybershield?profile=individual', icon: User },
  { name: 'For Families', to: '/cybershield?profile=family', icon: Home },
  { name: 'For Shops', to: '/cybershield?profile=shop', icon: Store },
  { name: 'For Businesses', to: '/cybershield?profile=business', icon: Building2 },
  { name: 'For Enterprises', to: '/cybershield?profile=enterprise', icon: Shield },
  { name: 'For Recruitment Agencies', to: '/hiresmart', icon: Users },
  { name: 'For Job Seekers', to: '/jobs', icon: Search },
] as const;

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, syncPortalSession } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    syncPortalSession(location.pathname);
  }, [location.pathname, syncPortalSession]);

  useEffect(() => {
    const onFocus = () => syncPortalSession(window.location.pathname);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [syncPortalSession]);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'products' | 'solutions' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isCandidateRoute = location.pathname.startsWith('/candidate');
  const isAiChiefsRoute=/^\/agency\/ai-(ceo|cso)(\/|$)/.test(location.pathname)||location.pathname==='/ai-chiefs/login';
  const isAgencyRoute = !isAiChiefsRoute && (location.pathname.startsWith('/agency') || /^\/hiresmart\/(login|register)/.test(location.pathname));
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isDedicatedPortal = isCandidateRoute || isAgencyRoute || isAdminRoute || isAiChiefsRoute;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header ref={navRef} className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] sm:h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        {/* Left: Workezzy Original Logo */}
        <div className="flex shrink-0 items-center gap-3 lg:gap-5">
          <Link to="/" aria-label="Workezzy home" className="flex shrink-0 items-center group">
            <div className="flex h-10 sm:h-14 lg:h-16 items-center shrink-0">
              <img
                src="/workezzy-logo.png?v=3e5424f2"
                alt="Workezzy"
                className="h-full w-auto max-w-[132px] sm:max-w-[180px] lg:max-w-[192px] object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
          </Link>

          {/* Role-Aware / Route-Aware Portal Badges */}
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
                  to={isAiChiefsRoute||user.productAccountType==='ai_chiefs_only'?'/my-products':'/agency'}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 px-3 py-1 font-semibold text-indigo-800 hover:bg-indigo-100 transition"
                >
                  <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> {isAiChiefsRoute||user.productAccountType==='ai_chiefs_only'?'AI Boardroom Workspace':'HireSmart Workspace'}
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
          ) : isAiChiefsRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-violet-50 border border-violet-200 px-3 py-1 font-semibold text-xs text-violet-800 md:flex">AI Boardroom Workspace</div>
          ) : isAgencyRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200/60 px-3 py-1 font-semibold text-xs text-indigo-800 md:flex">
              <Briefcase className="h-3.5 w-3.5 text-indigo-600" /> HireSmart Workspace
            </div>
          ) : isAdminRoute ? (
            <div className="hidden items-center gap-1.5 rounded-lg bg-purple-50 border border-purple-200/60 px-3 py-1 font-semibold text-xs text-purple-800 md:flex">
              <Shield className="h-3.5 w-3.5 text-purple-600" /> Administrative Security Console
            </div>
          ) : null}
        </div>

        {/* Centre: Commercial Public Navigation */}
        {!isAuthenticated && !isDedicatedPortal && (
          <nav aria-label="Primary navigation" className="hidden min-w-0 items-center gap-1 xl:flex">
            {/* Products Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'products'}
                onClick={() => setOpenMenu(openMenu === 'products' ? null : 'products')}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
              >
                Products <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </button>
              {openMenu === 'products' && (
                <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  {PRODUCT_DROPDOWN.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.to}
                        className="flex items-start gap-3 rounded-xl p-2.5 hover:bg-slate-50 transition"
                      >
                        <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.sub}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Solutions Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'solutions'}
                onClick={() => setOpenMenu(openMenu === 'solutions' ? null : 'solutions')}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
              >
                Solutions <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </button>
              {openMenu === 'solutions' && (
                <div className="absolute left-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  {SOLUTIONS_DROPDOWN.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.name}
                        to={item.to}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#6246EA] transition"
                      >
                        <Icon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <Link
              to="/packages"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
            >
              Packages
            </Link>
            <Link
              to="/downloads"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
            >
              Downloads
            </Link>
            <Link
              to="/about"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
            >
              About Us
            </Link>
            <Link
              to="/partners"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
            >
              Partners
            </Link>
            <Link
              to="/contact"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-[#10162F] transition"
            >
              Contact
            </Link>
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-3 pr-2 text-xs">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="hidden max-w-36 truncate font-semibold text-slate-800 sm:inline">
                  {user.fullName ? user.fullName.replace(/\b\w/g, (c) => c.toUpperCase()) : ''}
                </span>
                <span className="whitespace-nowrap rounded bg-slate-200 px-1.5 py-0.5 font-medium text-slate-700">
                  {user.role === 'agency_admin'
                    ? (user.productAccountType==='ai_chiefs_only'?'Business Owner':'Agency Admin')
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
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-500" /> Back to Home
            </Link>
          ) : (
            <>
              <Link
                to="/my-products"
                className="hidden sm:inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                My Products
              </Link>
              <Link
                to="/candidate/login"
                className="hidden md:inline-flex min-h-10 items-center rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 text-xs font-semibold text-[#064E3B] hover:bg-[#D1FAE5] transition"
              >
                Candidate Login
              </Link>
              <Link
                to="/hiresmart/login"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#6246EA] px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-[#5237D6] transition"
              >
                <LogIn className="hidden sm:block h-3.5 w-3.5" aria-hidden="true" /> Login
              </Link>
              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(!mobileOpen)}
                className="inline-flex xl:hidden min-h-10 min-w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && !isAuthenticated && !isDedicatedPortal && (
        <nav aria-label="Mobile navigation" className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Products</p>
            <div className="mt-2 grid gap-2">
              {PRODUCT_DROPDOWN.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.to}
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 hover:bg-slate-100 transition"
                  >
                    <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 leading-tight">{item.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500 leading-snug">{item.sub}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Solutions</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {SOLUTIONS_DROPDOWN.map((item) => (
                <Link
                  key={item.name}
                  to={item.to}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-sm font-semibold text-slate-700">
            <Link to="/packages" className="rounded-xl px-3 py-2 hover:bg-slate-50">Packages</Link>
            <Link to="/downloads" className="rounded-xl px-3 py-2 hover:bg-slate-50">Downloads</Link>
            <Link to="/about" className="rounded-xl px-3 py-2 hover:bg-slate-50">About Us</Link>
            <Link to="/partners" className="rounded-xl px-3 py-2 hover:bg-slate-50">Partners</Link>
            <Link to="/contact" className="rounded-xl px-3 py-2 hover:bg-slate-50">Contact</Link>
            <Link to="/my-products" className="rounded-xl px-3 py-2 hover:bg-slate-50">My Products</Link>
            <Link to="/candidate/login" className="rounded-xl px-3 py-2 text-[#064E3B] hover:bg-emerald-50">Candidate Login</Link>
          </div>
        </nav>
      )}

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} initialRole="candidate" />
    </header>
  );
};
