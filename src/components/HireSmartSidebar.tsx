import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Briefcase,
  Search,
  Link2,
  FileText,
  Megaphone,
  Building2,
  CreditCard,
  Settings,
  HelpCircle,
} from 'lucide-react';

interface HireSmartSidebarProps {
  activeSection?: string;
  onSelectDashboardTab?: (tab: 'overview' | 'requirements' | 'clients' | 'settings') => void;
}

export const HireSmartSidebar: React.FC<HireSmartSidebarProps> = ({
  activeSection,
  onSelectDashboardTab,
}) => {
  const location = useLocation();
  const path = location.pathname;

  const itemClass = (isActive: boolean) =>
    `w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
      isActive
        ? 'bg-indigo-50 text-[#4F46E5]'
        : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
    }`;

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sticky top-20 space-y-4">
        {/* WORKSPACE */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <nav className="space-y-1">
            {onSelectDashboardTab ? (
              <button
                type="button"
                onClick={() => onSelectDashboardTab('overview')}
                className={itemClass(activeSection === 'overview')}
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </button>
            ) : (
              <Link to="/agency" className={itemClass(path === '/agency')}>
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
            )}

            <Link to="/agency/services" className={itemClass(path === '/agency/services')}>
              <Sparkles className="h-4 w-4" /> HireSmart Services
            </Link>

            {onSelectDashboardTab ? (
              <button
                type="button"
                onClick={() => onSelectDashboardTab('requirements')}
                className={itemClass(activeSection === 'requirements')}
              >
                <Briefcase className="h-4 w-4" /> Job Requirements
              </button>
            ) : (
              <Link to="/agency?tab=requirements" className={itemClass(false)}>
                <Briefcase className="h-4 w-4" /> Job Requirements
              </Link>
            )}
          </nav>
        </div>

        {/* RECRUITMENT SERVICES */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Recruitment Services
          </p>
          <nav className="space-y-1">
            <Link to="/agency/requirements/new" className={itemClass(path === '/agency/requirements/new')}>
              <Search className="h-4 w-4" /> Talent Search
            </Link>
            <Link to="/agency/services?focus=application_screening" className={itemClass(false)}>
              <Link2 className="h-4 w-4" /> Application Screening
            </Link>
            <Link to="/agency/private-cvs" className={itemClass(path === '/agency/private-cvs')}>
              <FileText className="h-4 w-4" /> Private CV Screening
            </Link>
            <Link to="/agency/job-postings/new" className={itemClass(path === '/agency/job-postings/new')}>
              <Megaphone className="h-4 w-4 text-emerald-600" /> Free Job Posting
            </Link>
          </nav>
        </div>

        {/* ACCOUNT MANAGEMENT */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Account Management
          </p>
          <nav className="space-y-1">
            {onSelectDashboardTab ? (
              <button
                type="button"
                onClick={() => onSelectDashboardTab('clients')}
                className={itemClass(activeSection === 'clients')}
              >
                <Building2 className="h-4 w-4" /> Clients
              </button>
            ) : (
              <Link to="/agency?tab=clients" className={itemClass(false)}>
                <Building2 className="h-4 w-4" /> Clients
              </Link>
            )}

            <Link to="/agency/billing" className={itemClass(path === '/agency/billing')}>
              <CreditCard className="h-4 w-4" /> Credits &amp; Billing
            </Link>

            {onSelectDashboardTab ? (
              <button
                type="button"
                onClick={() => onSelectDashboardTab('settings')}
                className={itemClass(activeSection === 'settings')}
              >
                <Settings className="h-4 w-4" /> Settings
              </button>
            ) : (
              <Link to="/agency?tab=settings" className={itemClass(false)}>
                <Settings className="h-4 w-4" /> Settings
              </Link>
            )}

            <Link to="/contact" className={itemClass(path === '/contact')}>
              <HelpCircle className="h-4 w-4" /> HireSmart Support
            </Link>
          </nav>
        </div>
      </div>
    </aside>
  );
};
