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
  Mail,
  Target,
  GitBranch,
  BarChart3,
  Dna,
  IndianRupee,
  Users,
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

        {/* RECRUITMENT INTELLIGENCE */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Recruitment Intelligence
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
            <Link to="/agency/mailer" className={itemClass(path === '/agency/mailer')}>
              <Mail className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate">Mailer Intelligence</span>
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                Coming Soon
              </span>
            </Link>
            <Link to="/agency/feasibility" className={itemClass(path === '/agency/feasibility')}>
              <Target className="h-4 w-4" /> Requirement Feasibility
            </Link>
            <Link to="/agency/job-postings/new" className={itemClass(path === '/agency/job-postings/new')}>
              <Megaphone className="h-4 w-4 text-emerald-600" /> Free Job Posting
            </Link>
          </nav>
        </div>

        {/* HIRING MANAGEMENT */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Hiring Management
          </p>
          <nav className="space-y-1">
            <Link to="/agency/pipeline" className={itemClass(path === '/agency/pipeline')}>
              <GitBranch className="h-4 w-4" /> Hiring Pipeline
            </Link>
            <Link to="/agency/outcomes" className={itemClass(path === '/agency/outcomes')}>
              <BarChart3 className="h-4 w-4" /> Hiring Outcomes
            </Link>
            <Link to="/agency/client-dna" className={itemClass(path === '/agency/client-dna')}>
              <Dna className="h-4 w-4" /> Client Hiring DNA
            </Link>
            <Link to="/agency/revenue" className={itemClass(path === '/agency/revenue')}>
              <IndianRupee className="h-4 w-4" /> Revenue Intelligence
            </Link>
          </nav>
        </div>

        {/* ORGANIZATION */}
        <div>
          <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Organization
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

            <Link to="/agency/team" className={itemClass(path === '/agency/team')}>
              <Users className="h-4 w-4" /> Team Management
            </Link>

            <Link to="/agency/billing" className={itemClass(path === '/agency/billing')}>
              <CreditCard className="h-4 w-4" /> Credits &amp; Billing
            </Link>

            <Link to="/agency/settings/pipeline" className={itemClass(path === '/agency/settings/pipeline')}>
              <Settings className="h-4 w-4" /> Pipeline Settings
            </Link>

            <Link to="/contact" className={itemClass(path === '/contact')}>
              <HelpCircle className="h-4 w-4" /> Support
            </Link>
          </nav>
        </div>
      </div>
    </aside>
  );
};
