import {DailyCheckin} from './DailyCheckin';
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { workezzy3Api } from '../api/workezzy3Api';
import {
  LayoutDashboard,
  Blocks,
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
  ChevronDown,
  TrendingUp,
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
  const [allowedFeatures, setAllowedFeatures] = useState<string[] | null>(null);

  useEffect(() => {
    workezzy3Api
      .getSidebarPermissions()
      .then((res) => {
        if (Array.isArray(res?.effectiveFeatures)) {
          setAllowedFeatures(res.effectiveFeatures);
        }
      })
      .catch(() => undefined);
  }, []);

  const canShow = (key: string) => allowedFeatures === null || allowedFeatures.includes(key);
  const path = location.pathname;
  const search = location.search;
  const [menuOpen, setMenuOpen] = useState(false);
  React.useEffect(() => setMenuOpen(false), [path, search, activeSection]);

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const toggleGroup = (key: string) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  const itemClass = (isActive: boolean) =>
    `w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition text-left ${
      isActive
        ? 'bg-indigo-50 text-[#4F46E5]'
        : 'text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]'
    }`;

  const GroupHeader: React.FC<{ id: string; label: string }> = ({ id, label }) => (
    <button
      type="button"
      aria-expanded={!collapsed[id]}
      onClick={() => toggleGroup(id)}
      className="w-full flex items-center justify-between px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-slate-600"
    >
      <span>{label}</span>
      <ChevronDown
        className={`h-3 w-3 transition-transform ${collapsed[id] ? '-rotate-90' : ''}`}
      />
    </button>
  );

  const isDashboardOverview =
    path === '/agency' && (!search || search.includes('tab=overview')) && (!activeSection || activeSection === 'overview');
  const isRequirementsActive =
    activeSection === 'requirements' || (path === '/agency' && search.includes('tab=requirements'));
  const isClientsActive =
    activeSection === 'clients' ||
    path === '/agency/clients' ||
    (path === '/agency' && search.includes('tab=clients'));

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <DailyCheckin/>
      <button type="button" aria-controls="hiresmart-menu" aria-expanded={menuOpen}
        onClick={() => setMenuOpen(open => !open)}
        className="flex w-full items-center justify-between rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 lg:hidden">
        HireSmart Workspace
        <span className="flex items-center gap-2 text-indigo-700">{menuOpen ? 'Close menu' : 'Menu'} <ChevronDown className={menuOpen ? 'h-4 w-4 rotate-180' : 'h-4 w-4'} /></span>
      </button>
      <div id="hiresmart-menu" onClick={event => {
        if ((event.target as HTMLElement).closest('a,button:not([aria-expanded])')) setMenuOpen(false);
      }} className={`${menuOpen ? 'block' : 'hidden'} lg:block rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-20 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto space-y-4`}>
        {/* Workspace Identity */}
        <div className="hidden lg:block rounded-xl bg-gradient-to-br from-indigo-50 via-white to-slate-50 border border-indigo-100 px-3 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-tight text-slate-900">
              HireSmart Workspace
            </span>
            <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
              RaaS
            </span>
          </div>
          <p className="mt-0.5 text-[11px] font-medium text-slate-500">
            Workezzy 2.0 · Intelligence behind every hire
          </p>
        </div>


        {/* WORKSPACE */}
        <div>
          <GroupHeader id="workspace" label="Workspace" />
          {!collapsed.workspace && (
            <nav className="space-y-1">
              {onSelectDashboardTab ? (
                <button
                  type="button"
                  onClick={() => onSelectDashboardTab('overview')}
                  className={itemClass(activeSection === 'overview')}
                >
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  <span>Dashboard</span>
                </button>
              ) : (
                <Link to="/agency" className={itemClass(isDashboardOverview)}>
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  <span>Dashboard</span>
                </Link>
              )}

              <Link to="/agency/my-work" className={itemClass(path === '/agency/my-work')}>
                <Briefcase className="h-4 w-4 shrink-0" />
                <span>My Work Portal</span>
              </Link>
              <Link to="/agency/addons" className={itemClass(path.startsWith('/agency/addons'))}>
                <Blocks className="h-4 w-4 shrink-0" />
                <span>Add-ons</span>
              </Link>
              {canShow('my_growth') && (
                <Link to="/agency/my-growth" className={itemClass(path === '/agency/my-growth')}>
                  <Target className="h-4 w-4 shrink-0" />
                  <span>My Growth &amp; Daily Hub</span>
                </Link>
              )}

              {canShow('team_ops') && (
                <Link to="/agency/team-ops" className={itemClass(path === '/agency/team-ops')}>
                  <Users className="h-4 w-4 shrink-0" />
                  <span>Team Ops &amp; Targets</span>
                </Link>
              )}

              {canShow('services') && (
                <Link to="/agency/services" className={itemClass(path === '/agency/services')}>
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>HireSmart Services</span>
                </Link>
              )}

              {onSelectDashboardTab ? (
                <button
                  type="button"
                  onClick={() => onSelectDashboardTab('requirements')}
                  className={itemClass(activeSection === 'requirements')}
                >
                  <Briefcase className="h-4 w-4 shrink-0" />
                  <span>Job Requirements</span>
                </button>
              ) : (
                <Link to="/agency?tab=requirements" className={itemClass(isRequirementsActive)}>
                  <Briefcase className="h-4 w-4 shrink-0" />
                  <span>Job Requirements</span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* RECRUITMENT INTELLIGENCE */}
        <div>
          <GroupHeader id="intelligence" label="Recruitment Intelligence" />
          {!collapsed.intelligence && (
            <nav className="space-y-1">
              <Link
                to="/agency/requirements/new"
                className={itemClass(path === '/agency/requirements/new')}
              >
                <Search className="h-4 w-4 shrink-0" />
                <span>Talent Search</span>
              </Link>
              <Link
                to="/agency/application-screening"
                className={itemClass(path === '/agency/application-screening')}
              >
                <Link2 className="h-4 w-4 shrink-0" />
                <span>Application Screening</span>
              </Link>
              <Link
                to="/agency/private-cvs"
                className={itemClass(path === '/agency/private-cvs')}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>Private CV Screening</span>
              </Link>
              <Link to="/agency/mailer" className={itemClass(path === '/agency/mailer')}>
                <Mail className="h-4 w-4 shrink-0" />
                <span className="flex-1 leading-tight">Mailer Intelligence</span>
                <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
                  Coming Soon
                </span>
              </Link>
              <Link
                to="/agency/feasibility"
                className={itemClass(path === '/agency/feasibility')}
              >
                <Target className="h-4 w-4 shrink-0" />
                <span>Requirement Feasibility</span>
              </Link>
              <Link
                to="/agency/job-postings/new"
                className={itemClass(path === '/agency/job-postings/new')}
              >
                <Megaphone className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Free Job Posting</span>
              </Link>
            </nav>
          )}
        </div>

        {/* HIRING MANAGEMENT */}
        <div>
          <GroupHeader id="hiring" label="Hiring Management" />
          {!collapsed.hiring && (
            <nav className="space-y-1">
              <Link to="/agency/pipeline" className={itemClass(path === '/agency/pipeline')}>
                <GitBranch className="h-4 w-4 shrink-0" />
                <span>Hiring Pipeline</span>
              </Link>
              <Link to="/agency/outcomes" className={itemClass(path === '/agency/outcomes')}>
                <BarChart3 className="h-4 w-4 shrink-0" />
                <span>Hiring Outcomes</span>
              </Link>
              <Link to="/agency/client-dna" className={itemClass(path === '/agency/client-dna')}>
                <Dna className="h-4 w-4 shrink-0" />
                <span>Client Hiring DNA</span>
              </Link>
              <Link to="/agency/revenue" className={itemClass(path === '/agency/revenue')}>
                <IndianRupee className="h-4 w-4 shrink-0" />
                <span>Revenue Intelligence</span>
              </Link>
              <Link to="/agency/exchange" className={itemClass(path === '/agency/exchange')}>
                <GitBranch className="h-4 w-4 shrink-0" />
                <span>Workezzy Exchange</span>
              </Link>
              <Link to="/agency/ai-ceo" className={itemClass(path === '/agency/ai-ceo')}>
                <BarChart3 className="h-4 w-4 shrink-0" />
                <span>AI CEO</span>
              </Link>
              <Link to="/agency/ai-cso" className={itemClass(path === '/agency/ai-cso')}>
                <TrendingUp className="h-4 w-4 shrink-0" />
                <span>AI Chief Sales Officer</span>
              </Link>
            </nav>
          )}
        </div>

        {/* ORGANIZATION */}
        <div>
          <GroupHeader id="organization" label="Organization" />
          {!collapsed.organization && (
            <nav className="space-y-1">
              {onSelectDashboardTab ? (
                <button
                  type="button"
                  onClick={() => onSelectDashboardTab('clients')}
                  className={itemClass(activeSection === 'clients')}
                >
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>Clients</span>
                </button>
              ) : (
                <Link to="/agency/clients" className={itemClass(isClientsActive)}>
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>Clients</span>
                </Link>
              )}

              <Link to="/agency/team" className={itemClass(path === '/agency/team')}>
                <Users className="h-4 w-4 shrink-0" />
                <span>Team Management</span>
              </Link>

              <Link to="/agency/billing" className={itemClass(path === '/agency/billing')}>
                <CreditCard className="h-4 w-4 shrink-0" />
                <span>Credits &amp; Billing</span>
              </Link>

              <Link
                to="/agency/settings/pipeline"
                className={itemClass(path === '/agency/settings/pipeline')}
              >
                <Settings className="h-4 w-4 shrink-0" />
                <span>Pipeline Settings</span>
              </Link>

              <Link to="/contact" className={itemClass(path === '/contact')}>
                <HelpCircle className="h-4 w-4 shrink-0" />
                <span>Support</span>
              </Link>
            </nav>
          )}
        </div>
      </div>
    </aside>
  );
};
