import React, { useState } from 'react';
import {
  LayoutDashboard,
  User,
  Briefcase,
  Layers,
  FolderGit2,
  Sparkles,
  Compass,
  FileText,
  Shield,
  Edit3,
  Upload,
  CheckCircle,
  MapPin,
  Clock,
  GraduationCap,
  Award,
  Search,
  Plus,
  Trash2,
  ChevronRight,
  Menu,
  X,
  Phone,
  Mail,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
} from 'lucide-react';
import { Badge } from '../Badge';
import { CandidateInsightsPanel } from './CandidateInsightsPanel';
import { candidateApi } from '../../api/candidateApi';

export type CandidateTab =
  | 'overview'
  | 'profile'
  | 'career'
  | 'skills'
  | 'projects'
  | 'insights'
  | 'applications'
  | 'consent';

interface CandidateRedesignedShellProps {
  candidate: any;
  skills: any;
  projects: any[];
  applications: any[];
  activeTab: CandidateTab;
  setActiveTab: (t: CandidateTab) => void;
  uploading: boolean;
  hasSkillsOrResume: boolean;
  formattedName: string;
  displayEmail: string;
  summaryText: string;
  roleSpecializationLabel: string;
  naturalExperience: string;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onConfirmProfile: () => void;
  onOpenEditProfile: () => void;
  onOpenAddSkill: () => void;
  onDeleteSkill: (id: string) => void;
  onOpenAddProject: () => void;
  onOpenJobAssist: () => void;
  onToggleAutoApply: () => void;
  onNavigateJobs: () => void;
  onReloadProfile: () => Promise<void>;
}

export const CandidateRedesignedShell: React.FC<CandidateRedesignedShellProps> = ({
  candidate,
  skills,
  projects,
  applications,
  activeTab,
  setActiveTab,
  uploading,
  hasSkillsOrResume,
  formattedName,
  displayEmail,
  summaryText,
  roleSpecializationLabel,
  naturalExperience,
  onFileUpload,
  onConfirmProfile,
  onOpenEditProfile,
  onOpenAddSkill,
  onDeleteSkill,
  onOpenAddProject,
  onOpenJobAssist,
  onToggleAutoApply,
  onNavigateJobs,
  onReloadProfile,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [skillCatFilter, setSkillCatFilter] = useState<'all' | 'current_project' | 'previous_project' | 'general'>('all');
  const [expandedEvidenceId, setExpandedEvidenceId] = useState<string | null>(null);
  const [showFullSummary, setShowFullSummary] = useState(false);

  const initials = formattedName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w: string) => w[0].toUpperCase())
    .join('') || 'C';

  const allSkills: any[] = Array.isArray(skills?.all) ? skills.all : [];
  const currentProjectSkills: any[] = Array.isArray(skills?.currentProject) ? skills.currentProject : [];
  const previousProjectSkills: any[] = Array.isArray(skills?.previousProject) ? skills.previousProject : [];
  const generalSkills: any[] = Array.isArray(skills?.general) ? skills.general : [];

  const employmentEntries: any[] = Array.isArray(candidate?.resumeIntelligence?.entries)
    ? candidate.resumeIntelligence.entries.filter((e: any) => e.employment)
    : [];
  const reviewItems: any[] = Array.isArray(candidate?.resumeIntelligence?.review)
    ? candidate.resumeIntelligence.review
    : [];

  const navItems: Array<{ id: CandidateTab | 'browse' | 'job_assist'; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'profile', label: 'My Profile', icon: <User className="h-4 w-4" /> },
    { id: 'career', label: 'Career Journey', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'skills', label: 'Skill Intelligence', icon: <Layers className="h-4 w-4" />, badge: allSkills.length },
    { id: 'projects', label: 'Projects', icon: <FolderGit2 className="h-4 w-4" />, badge: projects.length },
    { id: 'insights', label: 'Resume Insights', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'browse', label: 'Browse Jobs', icon: <Compass className="h-4 w-4" /> },
    { id: 'applications', label: 'My Applications', icon: <FileText className="h-4 w-4" />, badge: applications.length },
    { id: 'job_assist', label: 'Job Assist', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'consent', label: 'Settings & Privacy', icon: <Shield className="h-4 w-4" /> },
  ];

  const handleNavClick = (id: CandidateTab | 'browse' | 'job_assist') => {
    setMobileNavOpen(false);
    if (id === 'browse') {
      onNavigateJobs();
      return;
    }
    if (id === 'job_assist') {
      onOpenJobAssist();
      return;
    }
    setActiveTab(id);
  };

  const formatPeriod = (start?: string, end?: string, isCurrent?: boolean) => {
    if (!start && !end) return 'Dates not specified';
    const fmt = (d: string) => {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return d;
      return dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    };
    const s = start ? fmt(start) : '';
    const e = isCurrent ? 'Present' : end ? fmt(end) : '';
    return s && e ? `${s} – ${e}` : s || e;
  };

  const formatDurationLabel = (months?: number) => {
    if (!months || months <= 0) return '';
    const yrs = Math.floor(months / 12);
    const mos = months % 12;
    if (yrs === 0) return `${mos} mo${mos === 1 ? '' : 's'}`;
    if (mos === 0) return `${yrs} yr${yrs === 1 ? '' : 's'}`;
    return `${yrs} yr${yrs === 1 ? '' : 's'} ${mos} mo${mos === 1 ? '' : 's'}`;
  };

  const filteredSkills = allSkills.filter((sk) => {
    const matchesCat = skillCatFilter === 'all' || sk.category === skillCatFilter;
    const q = skillSearch.trim().toLowerCase();
    const matchesSearch = !q || (sk.skillName || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Mobile Navigation Bar */}
      <div className="w-full lg:hidden flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <span className="text-sm font-bold text-slate-900">
          {navItems.find((n) => n.id === activeTab)?.label || 'Overview'}
        </span>
        <button
          type="button"
          onClick={() => setMobileNavOpen((p) => !p)}
          aria-label="Toggle candidate menu"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
        >
          {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />} Menu
        </button>
      </div>

      {/* Left Sidebar Navigation */}
      <aside
        className={`${
          mobileNavOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-60 shrink-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-6`}
      >
        <nav aria-label="Candidate navigation" className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className={isActive ? 'text-emerald-600' : 'text-slate-400'}>{item.icon}</span>
                  {item.label}
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content + Right Insights Panel */}
      <div className="flex-1 min-w-0 w-full space-y-6">
        {/* Premium Deep-Navy Profile Header */}
        <section className="rounded-2xl bg-slate-900 text-white p-6 sm:p-7 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <div className="h-16 w-16 shrink-0 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xl font-extrabold text-emerald-400">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {formattedName}
                  </h1>
                  {candidate?.isProfileConfirmed ? (
                    <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      Confirmed Profile
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                      Needs Review
                    </span>
                  )}
                </div>
                <p className="text-base text-slate-200 font-medium mt-1">
                  {candidate?.currentTitle || 'Professional Profile'}
                  {roleSpecializationLabel ? ` • ${roleSpecializationLabel}` : ''}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {candidate?.currentCity || 'Location not specified'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <Briefcase className="h-3.5 w-3.5 text-emerald-400" />
                    {naturalExperience}
                  </span>
                  {candidate?.preferences?.noticePeriodDays !== undefined &&
                    candidate?.preferences?.noticePeriodDays !== null && (
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                        <Clock className="h-3.5 w-3.5" />
                        {candidate.preferences.noticePeriodDays === 0
                          ? 'Available immediately'
                          : `Notice: ${candidate.preferences.noticePeriodDays} days`}
                      </span>
                    )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-emerald-400 transition shadow-sm"
              >
                <Edit3 className="h-4 w-4" /> Edit Profile
              </button>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-slate-700 transition">
                <Upload className="h-4 w-4 text-emerald-400" />
                {uploading ? 'Parsing...' : 'Update Resume'}
                <input type="file" accept=".pdf,.docx,.doc" onChange={onFileUpload} className="hidden" />
              </label>
              {!candidate?.isProfileConfirmed && (
                <button
                  type="button"
                  onClick={() => setActiveTab('insights')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-300 hover:bg-emerald-500/20 transition"
                >
                  <CheckCircle className="h-4 w-4" /> Review Profile
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 3-Card KPI Strip + Centralized Confirmation Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Experience</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{naturalExperience}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Projects &amp; Roles</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{projects.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Skills Detected</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{allSkills.length}</p>
          </div>
        </div>

        {!candidate?.isProfileConfirmed && (
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className="w-full flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-left hover:bg-amber-50 transition shadow-sm"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">Let&apos;s complete your profile</p>
                <p className="text-xs text-slate-600">
                  {reviewItems.length > 0
                    ? `${reviewItems.length} detail(s) need your confirmation before recruiter matching.`
                    : 'Review your extracted profile and confirm to activate recruiter matching.'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
          </button>
        )}

        {/* Main Content Grid (Main Area + Contextual Right Insights Panel on xl) */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          <div className="xl:col-span-2 space-y-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <>
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-2">About me</h2>
                  <p className={`text-sm leading-relaxed text-slate-600 ${!showFullSummary && summaryText.length > 260 ? 'line-clamp-3' : ''}`}>
                    {summaryText}
                  </p>
                  {summaryText.length > 260 && (
                    <button
                      type="button"
                      onClick={() => setShowFullSummary((p) => !p)}
                      className="mt-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                    >
                      {showFullSummary ? 'Show less' : 'Read full summary'}
                    </button>
                  )}
                  {allSkills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {allSkills.slice(0, 8).map((s: any) => (
                        <span
                          key={s._id}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          {s.skillName}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900">Career Journey</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('career')}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
                    >
                      View full timeline →
                    </button>
                  </div>
                  {employmentEntries.length === 0 && projects.length === 0 ? (
                    <p className="text-sm text-slate-500">Upload a resume to populate your career timeline.</p>
                  ) : (
                    <div className="space-y-3">
                      {(employmentEntries.length > 0 ? employmentEntries : projects.slice(0, 2)).map((e: any, idx: number) => (
                        <div key={idx} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{e.role || e.projectName}</p>
                            <p className="text-xs text-slate-600 mt-0.5">{e.company || e.clientOrCompany || 'Employer details'}</p>
                          </div>
                          <span className="text-xs font-semibold text-slate-500 shrink-0">
                            {e.months ? formatDurationLabel(e.months) : formatDurationLabel(e.durationMonths)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Education & Certifications Preview */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">Education &amp; Certifications</h2>
                  {(!Array.isArray(candidate?.education) || candidate.education.length === 0) &&
                  (!Array.isArray(candidate?.certifications) || candidate.certifications.length === 0) ? (
                    <p className="text-sm text-slate-500">No education or certifications recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {Array.isArray(candidate?.education) &&
                        candidate.education.map((edu: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                            <GraduationCap className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {edu.degree}
                                {edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ''}
                              </p>
                              <p className="text-xs text-slate-600">
                                {edu.institution || 'Institution not specified'}
                                {edu.graduationYear ? ` • ${edu.graduationYear}` : ''}
                              </p>
                            </div>
                          </div>
                        ))}
                      {Array.isArray(candidate?.certifications) && candidate.certifications.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-2">
                          {candidate.certifications.map((cert: string, i: number) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800"
                            >
                              <Award className="h-3.5 w-3.5" /> {cert}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* MY PROFILE TAB */}
            {activeTab === 'profile' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">My Profile &amp; Preferences</h2>
                    <p className="text-xs text-slate-500">Personal contact details and private salary/relocation preferences.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenEditProfile}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Edit Details
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-500">Email</p>
                    <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                      <Mail className="h-4 w-4 text-slate-400" /> {displayEmail || 'Not provided'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-500">Phone</p>
                    <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                      <Phone className="h-4 w-4 text-slate-400" /> {candidate?.phone || 'Not provided'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-500">Preferred Work Locations</p>
                    <p className="font-semibold text-slate-900 mt-1">
                      {Array.isArray(candidate?.preferences?.targetLocations) && candidate.preferences.targetLocations.length > 0
                        ? candidate.preferences.targetLocations.join(', ')
                        : 'Open / Not specified'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-500">Compensation (Private)</p>
                    <p className="font-semibold text-slate-900 mt-1">
                      Current: {candidate?.preferences?.currentSalaryLPA != null ? `₹${candidate.preferences.currentSalaryLPA} LPA` : 'Not set'} • Expected:{' '}
                      {candidate?.preferences?.expectedSalaryLPA != null ? `₹${candidate.preferences.expectedSalaryLPA} LPA` : 'Not set'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* CAREER JOURNEY TAB */}
            {activeTab === 'career' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 mb-4">Employment Timeline</h2>
                  {employmentEntries.length === 0 ? (
                    <p className="text-sm text-slate-500">No employment entries extracted yet. Check Projects for academic or independent work.</p>
                  ) : (
                    <div className="space-y-4">
                      {employmentEntries.map((e: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-slate-200 p-5 bg-white">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-bold text-slate-900">{e.company || e.name}</h3>
                              <p className="text-sm font-semibold text-emerald-700">{e.role || 'Role not specified'}</p>
                            </div>
                            <div className="text-right">
                              <Badge variant={e.current ? 'success' : 'neutral'}>{e.current ? 'Current' : 'Completed'}</Badge>
                              <p className="text-xs text-slate-500 mt-1">
                                {e.start || 'Start'} – {e.current ? 'Present' : e.end || 'End'}
                                {e.months ? ` • ${formatDurationLabel(e.months)}` : ''}
                              </p>
                            </div>
                          </div>
                          {Array.isArray(e.source) && e.source.length > 1 && (
                            <ul className="mt-3 space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                              {e.source.slice(1, 6).map((s: any) => (
                                <li key={s.line}>{s.text}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Education & Certifications */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900">Education &amp; Certifications</h2>
                    <button type="button" onClick={onOpenEditProfile} className="text-xs font-bold text-emerald-700">
                      Edit Education
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.isArray(candidate?.education) &&
                      candidate.education.map((edu: any, idx: number) => (
                        <div key={idx} className="rounded-xl border border-slate-200 p-4 bg-slate-50">
                          <p className="text-sm font-bold text-slate-900">{edu.degree}</p>
                          {edu.fieldOfStudy && <p className="text-xs text-slate-600 mt-0.5">{edu.fieldOfStudy}</p>}
                          <p className="text-xs font-semibold text-slate-700 mt-1">{edu.institution || 'Institution'}</p>
                          {edu.graduationYear && <p className="text-xs text-slate-500 mt-0.5">Completed: {edu.graduationYear}</p>}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* SKILL INTELLIGENCE TAB */}
            {activeTab === 'skills' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Search skills..."
                      className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: `All (${allSkills.length})` },
                      { id: 'current_project', label: `Current (${currentProjectSkills.length})` },
                      { id: 'previous_project', label: `Previous (${previousProjectSkills.length})` },
                      { id: 'general', label: `General (${generalSkills.length})` },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSkillCatFilter(cat.id as any)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          skillCatFilter === cat.id
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={onOpenAddSkill}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Plus className="h-4 w-4" /> Add Skill
                    </button>
                  </div>
                </div>

                {filteredSkills.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No matching skills found. Upload your resume or click + Add Skill.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredSkills.map((sk: any) => {
                      const isExpanded = expandedEvidenceId === sk._id;
                      const firstEvidence = Array.isArray(sk.responsibilityEvidence) ? sk.responsibilityEvidence[0] : '';
                      return (
                        <div key={sk._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">{sk.skillName}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                {sk.category === 'current_project'
                                  ? 'Current Project'
                                  : sk.category === 'previous_project'
                                  ? 'Previous Project / Employment'
                                  : 'General Skill'}{' '}
                                • {sk.yearsExperience > 0 ? `${sk.yearsExperience} yrs` : 'Duration unknown'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={
                                  sk.evidenceStrength === 'strong'
                                    ? 'success'
                                    : sk.evidenceStrength === 'partial'
                                    ? 'info'
                                    : 'neutral'
                                }
                              >
                                {sk.evidenceStrength}
                              </Badge>
                              <button
                                type="button"
                                onClick={() => onDeleteSkill(sk._id)}
                                aria-label={`Delete ${sk.skillName}`}
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          {firstEvidence && (
                            <div className="mt-2.5">
                              <button
                                type="button"
                                onClick={() => setExpandedEvidenceId(isExpanded ? null : sk._id)}
                                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                              >
                                {isExpanded ? 'Hide evidence' : 'View supporting evidence'}
                              </button>
                              {isExpanded && (
                                <p className="mt-1.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-100">
                                  {firstEvidence}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* PROJECTS TAB */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Projects &amp; Deliverables</h2>
                    <p className="text-xs text-slate-500">Project title first, with verified employer associations where available.</p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenAddProject}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Plus className="h-4 w-4" /> Add Project
                  </button>
                </div>

                {projects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                    No projects extracted yet.
                  </div>
                ) : (
                  projects.map((proj: any) => (
                    <div key={proj._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">{proj.projectName}</h3>
                          <p className="text-xs text-slate-600 mt-1">
                            {proj.clientOrCompany || 'Projects — employer association pending'}
                            {proj.role ? ` • ${proj.role}` : ''}
                            {(proj.startDate || proj.endDate) ? ` • ${formatPeriod(proj.startDate, proj.endDate, proj.isCurrent)}` : ''}
                            {proj.durationMonths > 0 ? ` (${formatDurationLabel(proj.durationMonths)})` : ''}
                          </p>
                        </div>
                        <Badge variant={proj.isCurrent ? 'success' : 'neutral'}>
                          {proj.isCurrent ? 'Current' : 'Completed'}
                        </Badge>
                      </div>
                      {Array.isArray(proj.responsibilities) && proj.responsibilities.length > 0 && (
                        <ul className="mt-3 space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                          {proj.responsibilities.map((r: string, i: number) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      )}
                      {Array.isArray(proj.technologiesUsed) && proj.technologiesUsed.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {proj.technologiesUsed.map((t: string, i: number) => (
                            <span key={i} className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* RESUME INSIGHTS & CENTRALIZED CONFIRMATION CENTER */}
            {activeTab === 'insights' && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Centralized Profile Confirmation Center</h2>
                      <p className="text-xs text-slate-500">
                        Resolve any flagged discrepancies below, then confirm your profile for recruiter matching.
                      </p>
                    </div>
                    {!candidate?.isProfileConfirmed && (
                      <button
                        type="button"
                        onClick={onConfirmProfile}
                        disabled={!hasSkillsOrResume}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400"
                      >
                        <CheckCircle className="h-4 w-4" /> Confirm Profile
                      </button>
                    )}
                  </div>

                  {reviewItems.length === 0 ? (
                    <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                      No unresolved extraction questions. Click Confirm Profile when ready.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reviewItems.map((q: any, idx: number) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-4 text-sm ${
                            q.severity === 'critical'
                              ? 'border-rose-200 bg-rose-50 text-rose-900'
                              : 'border-amber-200 bg-amber-50/60 text-slate-800'
                          }`}
                        >
                          <p className="font-bold text-xs uppercase tracking-wider mb-1">
                            {q.severity === 'critical' ? 'Action Required' : 'Recommended Check'}
                          </p>
                          <p>{q.question}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {candidate?.resumeIntelligence && (
                    <form
                      className="flex flex-wrap items-end gap-3 pt-2 border-t border-slate-100"
                      onSubmit={async (ev) => {
                        ev.preventDefault();
                        const months = Number(new FormData(ev.currentTarget).get('months'));
                        try {
                          await candidateApi.reviewHistory({ months, asOf: candidate.resumeIntelligence.asOf });
                          await onReloadProfile();
                        } catch (err: any) {
                          alert(err.response?.data?.message || 'Please refresh and try again.');
                        }
                      }}
                    >
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Total Professional Months
                        </label>
                        <input
                          key={candidate.resumeIntelligence.asOf}
                          type="number"
                          name="months"
                          required
                          min="0"
                          max="1200"
                          defaultValue={Math.round((candidate.totalExperienceYears || 0) * 12)}
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm w-36"
                        />
                      </div>
                      <button type="submit" className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
                        Confirm Total Months
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}

            {/* APPLICATIONS TAB */}
            {activeTab === 'applications' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Internal Workezzy Applications</h2>
                {applications.length === 0 ? (
                  <div className="py-6 text-center space-y-3">
                    <p className="text-sm text-slate-500">
                      No applications submitted yet. Activate Job Assist to have Workezzy automatically match and apply your authorized profile!
                    </p>
                    {!candidate?.hasActiveJobAssist && (
                      <button
                        type="button"
                        onClick={onOpenJobAssist}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <Sparkles className="h-4 w-4" /> Activate Job Assist (₹200)
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">{app.requirementId?.title || 'Role'}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Applied via {app.source} • {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={app.status === 'hired' ? 'success' : 'info'}>{app.status.toUpperCase()}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS & PRIVACY TAB */}
            {activeTab === 'consent' && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Privacy &amp; Recruitment Authorization</h2>
                  <p className="text-xs text-slate-500 mt-1">Control profile visibility and automated application permissions.</p>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-slate-100">
                  <div>
                    <p className="text-sm font-bold text-slate-900">Internal Job Assist Auto-Apply</p>
                    <p className="text-xs text-slate-500">Allows Workezzy to submit your authorized profile to matching vacancies.</p>
                  </div>
                  <button type="button" onClick={onToggleAutoApply} aria-label="Toggle auto apply">
                    {candidate?.consent?.allowInternalAutoApply ? (
                      <ToggleRight className="h-8 w-8 text-emerald-600" />
                    ) : (
                      <ToggleLeft className="h-8 w-8 text-slate-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Consent recorded: {candidate?.consent?.consentTimestamp ? new Date(candidate.consent.consentTimestamp).toLocaleString() : 'N/A'}
                </p>
              </div>
            )}
          </div>

          {/* Right Contextual Insights Panel */}
          <div className="xl:col-span-1">
            <CandidateInsightsPanel
              candidate={candidate}
              skills={allSkills}
              projects={projects}
              onNavigateTab={(t) => setActiveTab(t)}
              onConfirmProfile={onConfirmProfile}
              onOpenEditProfile={onOpenEditProfile}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
