import React, { useEffect, useState } from 'react';
import { candidateApi } from '../../api/candidateApi';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { AuthModal } from '../../components/AuthModal';
import {
  Upload,
  CheckCircle,
  Clock,
  Layers,
  Shield,
  Briefcase,
  AlertCircle,
  FileText,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Plus,
  Trash2,
  Edit3,
  ExternalLink
} from 'lucide-react';

export const CandidateDashboard: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'skills' | 'projects' | 'applications' | 'consent'>('skills');
  const [isJobAssistModalOpen, setIsJobAssistModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);

  // Edit Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editExperience, setEditExperience] = useState(0);
  const [editCity, setEditCity] = useState('');
  const [editSummary, setEditSummary] = useState('');

  // Add Skill Modal State
  const [isAddSkillModalOpen, setIsAddSkillModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<'current_project' | 'previous_project' | 'general'>('current_project');
  const [newSkillEvidence, setNewSkillEvidence] = useState<'strong' | 'partial' | 'weak'>('strong');
  const [newSkillYears, setNewSkillYears] = useState(2);
  const [newSkillResp, setNewSkillResp] = useState('');

  // Add Project Modal State
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjCompany, setNewProjCompany] = useState('');
  const [newProjRole, setNewProjRole] = useState('');
  const [newProjIsCurrent, setNewProjIsCurrent] = useState(true);
  const [newProjDuration, setNewProjDuration] = useState(12);
  const [newProjDesc, setNewProjDesc] = useState('');
  const [newProjResp, setNewProjResp] = useState('');
  const [newProjTech, setNewProjTech] = useState('');

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await candidateApi.getProfile();
      if (res.data.success) {
        setProfileData(res.data);
        const cand = res.data.candidate;
        if (cand) {
          setEditFullName(cand.fullName || '');
          setEditTitle(cand.currentTitle || '');
          setEditExperience(cand.totalExperienceYears || 0);
          setEditCity(cand.currentCity || '');
          setEditSummary(cand.summary || '');
        }
      }
      const appRes = await candidateApi.getApplications();
      if (appRes.data.success) {
        setApplications(appRes.data.applications);
      }
    } catch (err) {
      console.error('Failed to load candidate profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const res = await candidateApi.uploadResume(file);
      if (res.data.success) {
        alert('Resume parsed and structured profile generated!');
        loadProfile();
      }
    } catch (err: any) {
      alert(`Upload error: ${err.response?.data?.message || err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmProfile = async () => {
    try {
      const res = await candidateApi.confirmProfile();
      if (res.data.success) {
        alert('Profile successfully confirmed and activated for intelligent matching!');
        loadProfile();
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleSaveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await candidateApi.updateProfile({
        fullName: editFullName,
        currentTitle: editTitle,
        totalExperienceYears: Number(editExperience),
        currentCity: editCity,
        summary: editSummary,
      });
      if (res.data.success) {
        alert('Profile details updated!');
        setIsEditProfileModalOpen(false);
        loadProfile();
      }
    } catch (err: any) {
      alert(`Error updating profile: ${err.message}`);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName) return;
    try {
      const res = await candidateApi.addSkill({
        skillName: newSkillName,
        category: newSkillCategory,
        evidenceStrength: newSkillEvidence,
        yearsExperience: Number(newSkillYears),
        responsibilityEvidence: newSkillResp ? [newSkillResp] : [],
      });
      if (res.data.success) {
        alert('Skill added successfully!');
        setIsAddSkillModalOpen(false);
        setNewSkillName('');
        setNewSkillResp('');
        loadProfile();
      }
    } catch (err: any) {
      alert(`Error adding skill: ${err.message}`);
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    if (!window.confirm('Delete this skill?')) return;
    try {
      await candidateApi.deleteSkill(skillId);
      loadProfile();
    } catch (err: any) {
      alert(`Error deleting skill: ${err.message}`);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName || !newProjRole) return;
    try {
      const res = await candidateApi.addProject({
        projectName: newProjName,
        clientOrCompany: newProjCompany,
        role: newProjRole,
        isCurrent: newProjIsCurrent,
        durationMonths: Number(newProjDuration),
        description: newProjDesc,
        responsibilities: newProjResp ? newProjResp.split('\n').filter(Boolean) : [],
        technologiesUsed: newProjTech ? newProjTech.split(',').map((t) => t.trim()).filter(Boolean) : [],
      });
      if (res.data.success) {
        alert('Project added successfully!');
        setIsAddProjectModalOpen(false);
        setNewProjName('');
        setNewProjCompany('');
        setNewProjRole('');
        setNewProjDesc('');
        setNewProjResp('');
        setNewProjTech('');
        loadProfile();
      }
    } catch (err: any) {
      alert(`Error adding project: ${err.message}`);
    }
  };

  const handleToggleAutoApply = async () => {
    if (!profileData?.candidate) return;
    const current = profileData.candidate.consent?.allowInternalAutoApply;
    try {
      await candidateApi.toggleAutoApply(!current);
      loadProfile();
    } catch (err: any) {
      alert(`Error toggling auto-apply: ${err.message}`);
    }
  };

  const handleSubscribeJobAssist = async () => {
    try {
      const res = await candidateApi.subscribeJobAssist({ paymentId: 'PAY-DEMO-' + Date.now() });
      if (res.data.success) {
        alert('Job Assist 6-Month Subscription successfully activated!');
        setIsJobAssistModalOpen(false);
        loadProfile();
      }
    } catch (err: any) {
      alert(`Subscription error: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-r-transparent"></div>
          <p className="mt-3 text-sm font-medium text-slate-600">Loading Candidate Intelligence Profile...</p>
        </div>
      </div>
    );
  }

  const { candidate, projects, skills, subscription } = profileData || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {!isAuthenticated && (
        <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-sm">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Viewing Candidate Portal in Guest Mode</p>
              <p className="text-amber-700">Sign in to your candidate account or quick-switch to explore full project-level intelligence and editing.</p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="shrink-0 rounded-lg bg-emerald-600 px-3.5 py-1.5 font-semibold text-white shadow hover:bg-emerald-700 transition"
          >
            Sign In / Switch Persona
          </button>
        </div>
      )}

      {/* Top Profile Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-slate-900">{candidate?.fullName || 'Candidate Profile'}</h1>
              {candidate?.isProfileConfirmed ? (
                <Badge variant="success">Confirmed Profile</Badge>
              ) : (
                <Badge variant="warning">Needs Candidate Confirmation</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {candidate?.currentTitle || 'Software Engineer'} • {candidate?.totalExperienceYears || 0} years experience • {candidate?.currentCity || 'India'}
            </p>
            <p className="mt-2 text-xs text-slate-500 max-w-2xl">
              {candidate?.summary || 'No summary available. Upload resume to parse comprehensive profile.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Edit Profile Button */}
            <button
              onClick={() => setIsEditProfileModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm"
            >
              <Edit3 className="h-4 w-4 text-slate-500" /> Edit Profile
            </button>

            {/* Resume Upload Button */}
            <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm">
              <Upload className="h-4 w-4 text-slate-500" />
              {uploading ? 'Parsing AI Engine...' : 'Upload New Resume'}
              <input type="file" accept=".pdf,.docx,.doc" onChange={handleFileUpload} className="hidden" />
            </label>

            {!candidate?.isProfileConfirmed && (
              <button
                onClick={handleConfirmProfile}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition shadow-sm"
              >
                <CheckCircle className="h-4 w-4" /> Confirm Profile
              </button>
            )}

            {/* Job Assist Banner Trigger */}
            <button
              onClick={() => setIsJobAssistModalOpen(true)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition shadow-sm ${
                candidate?.hasActiveJobAssist
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {candidate?.hasActiveJobAssist ? 'Job Assist: Active' : 'Activate Job Assist (₹200)'}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 space-x-6">
        <button
          onClick={() => setActiveTab('skills')}
          className={`pb-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'skills'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          3-Category Skill Intelligence ({skills?.all?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('projects')}
          className={`pb-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'projects'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Project Experience ({projects?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`pb-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'applications'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Internal Applications ({applications.length})
        </button>
        <button
          onClick={() => setActiveTab('consent')}
          className={`pb-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'consent'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Consent & Visibility
        </button>
      </div>

      {/* Tab 1: 3-Category Skill Intelligence */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Workessy evaluates whether each skill was demonstrated in your current project, previous projects, or general knowledge.
            </p>
            <button
              onClick={() => setIsAddSkillModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
            >
              <Plus className="h-4 w-4" /> Add Skill
            </button>
          </div>

          {/* Category 1: Current Project Skills */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Category 1: Current Project Skills
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skills actually demonstrated in active current projects with verified responsibility evidence.
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {skills?.currentProjectSkills?.length || 0} Skills
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills?.currentProjectSkills?.map((sk: any) => (
                <div key={sk._id} className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{sk.skillName}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={sk.evidenceStrength}>{sk.evidenceStrength} evidence</Badge>
                      <button onClick={() => handleDeleteSkill(sk._id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{sk.yearsExperience} yrs verified experience</p>
                  {sk.responsibilityEvidence?.length > 0 && (
                    <div className="mt-2.5 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-emerald-100">
                      <span className="font-semibold text-emerald-700">Responsibility evidence:</span> "{sk.responsibilityEvidence[0]}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Category 2: Previous Project Skills */}
          <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500"></span> Category 2: Previous Project Skills
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skills utilized in earlier projects, confirmed through previous work deliverables.
                </p>
              </div>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                {skills?.previousProjectSkills?.length || 0} Skills
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skills?.previousProjectSkills?.map((sk: any) => (
                <div key={sk._id} className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{sk.skillName}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={sk.evidenceStrength}>{sk.evidenceStrength} evidence</Badge>
                      <button onClick={() => handleDeleteSkill(sk._id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{sk.yearsExperience} yrs experience</p>
                  {sk.responsibilityEvidence?.length > 0 && (
                    <div className="mt-2.5 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-indigo-100">
                      <span className="font-semibold text-indigo-700">Responsibility evidence:</span> "{sk.responsibilityEvidence[0]}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Category 3: General or Additional Skills */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400"></span> Category 3: General or Additional Skills
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Skills known by candidate but not demonstrated in listed project responsibilities.
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                {skills?.generalSkills?.length || 0} Skills
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills?.generalSkills?.map((sk: any) => (
                <span
                  key={sk._id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  {sk.skillName}
                  <button onClick={() => handleDeleteSkill(sk._id)} className="text-slate-400 hover:text-rose-500 ml-1">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Projects Timeline */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Your verified project deliverables and responsibilities powering Workessy intelligence.
            </p>
            <button
              onClick={() => setIsAddProjectModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
            >
              <Plus className="h-4 w-4" /> Add Project
            </button>
          </div>

          {projects?.map((proj: any) => (
            <div key={proj._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">{proj.projectName}</h4>
                    {proj.isCurrent ? (
                      <Badge variant="success">Current Project</Badge>
                    ) : (
                      <Badge variant="neutral">Previous Project</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-slate-800">{proj.role}</span>
                    <span>•</span>
                    <span>{proj.clientOrCompany || 'Enterprise Client'}</span>
                    {proj.startDate && (
                      <>
                        <span>•</span>
                        <span className="font-medium text-slate-700">
                          {new Date(proj.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}
                          {' – '}
                          {proj.endDate
                            ? new Date(proj.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
                            : proj.isCurrent ? 'Present' : 'Completed'}
                        </span>
                      </>
                    )}
                    <span>•</span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                      {proj.durationMonths >= 12
                        ? `${proj.durationMonths} months (${Math.floor(proj.durationMonths / 12)} yr${Math.floor(proj.durationMonths / 12) > 1 ? 's' : ''}${proj.durationMonths % 12 > 0 ? ` ${proj.durationMonths % 12} mos` : ''})`
                        : `${proj.durationMonths} month${proj.durationMonths > 1 ? 's' : ''}`}
                    </span>
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-600">{proj.description}</p>

              {/* Responsibilities */}
              <div className="mt-4">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Responsibilities:</h5>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {proj.responsibilities?.map((r: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-500 mt-0.5">•</span> {r}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tech Stack */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                {proj.technologiesUsed?.map((t: string, idx: number) => (
                  <span key={idx} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Internal Applications */}
      {activeTab === 'applications' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Internal Workessy Applications</h3>
          {applications.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No applications submitted yet. Activate Job Assist to have Workessy automatically match and apply your authorized profile to suitable internal openings!
            </p>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{app.requirementId?.title || 'Engineering Role'}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Applied via: <span className="font-semibold text-slate-700">{app.source}</span> • Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-emerald-700 mt-1">Match Score: {app.matchScore}%</p>
                  </div>
                  <Badge variant={app.status === 'hired' ? 'success' : 'info'}>{app.status.toUpperCase()}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Consent & Visibility */}
      {activeTab === 'consent' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900">Privacy & Recruitment Authorization</h3>
            <p className="text-xs text-slate-500 mt-1">
              You maintain total control over your profile visibility and internal application permissions.
            </p>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-900">Internal Job Assist Auto-Apply</p>
              <p className="text-xs text-slate-500">
                Allows Workessy to automatically submit your authorized profile to matching internal vacancies.
              </p>
            </div>
            <button
              onClick={handleToggleAutoApply}
              className="text-emerald-600 hover:text-emerald-700"
            >
              {candidate?.consent?.allowInternalAutoApply ? (
                <ToggleRight className="h-8 w-8 text-emerald-600" />
              ) : (
                <ToggleLeft className="h-8 w-8 text-slate-400" />
              )}
            </button>
          </div>

          <div className="py-2">
            <p className="text-xs text-slate-500 font-mono">
              Consent recorded: {candidate?.consent?.consentTimestamp ? new Date(candidate.consent.consentTimestamp).toLocaleString() : 'N/A'}
            </p>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        title="Edit Profile Information"
        subtitle="Review and update your core professional details"
      >
        <form onSubmit={handleSaveProfileDetails} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name:</label>
            <input
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Title:</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Experience (Years):</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={editExperience}
                onChange={(e) => setEditExperience(parseFloat(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current City:</label>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Professional Summary:</label>
            <textarea
              rows={3}
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Save Profile Details
          </button>
        </form>
      </Modal>

      {/* Add Skill Modal */}
      <Modal
        isOpen={isAddSkillModalOpen}
        onClose={() => setIsAddSkillModalOpen(false)}
        title="Add Technical Skill"
        subtitle="Specify category and evidence strength"
      >
        <form onSubmit={handleAddSkill} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Skill Name:</label>
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g. Docker, Kafka, Java"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Skill Category:</label>
            <select
              value={newSkillCategory}
              onChange={(e: any) => setNewSkillCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            >
              <option value="current_project">Category 1: Current Project Skill</option>
              <option value="previous_project">Category 2: Previous Project Skill</option>
              <option value="general">Category 3: General Skill (Non-project)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Evidence Strength:</label>
              <select
                value={newSkillEvidence}
                onChange={(e: any) => setNewSkillEvidence(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              >
                <option value="strong">Strong (Explicit responsibility)</option>
                <option value="partial">Partial (In project stack)</option>
                <option value="weak">Weak (Mentioned only)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Years of Exp:</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={newSkillYears}
                onChange={(e) => setNewSkillYears(parseFloat(e.target.value) || 1)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Responsibility Evidence (Deliverable quote):</label>
            <textarea
              rows={2}
              value={newSkillResp}
              onChange={(e) => setNewSkillResp(e.target.value)}
              placeholder="e.g. Engineered event stream message consumers using Kafka."
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Add Skill
          </button>
        </form>
      </Modal>

      {/* Add Project Modal */}
      <Modal
        isOpen={isAddProjectModalOpen}
        onClose={() => setIsAddProjectModalOpen(false)}
        title="Add Project Experience"
        subtitle="Provide project details and responsibility bullet points"
      >
        <form onSubmit={handleAddProject} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Project Name:</label>
            <input
              type="text"
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              placeholder="e.g. Payment Gateway Orchestrator"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Company / Client:</label>
              <input
                type="text"
                value={newProjCompany}
                onChange={(e) => setNewProjCompany(e.target.value)}
                placeholder="e.g. Standard Chartered Bank"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Role:</label>
              <input
                type="text"
                value={newProjRole}
                onChange={(e) => setNewProjRole(e.target.value)}
                placeholder="e.g. Senior Java Developer"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Project Status:</label>
              <select
                value={newProjIsCurrent ? 'true' : 'false'}
                onChange={(e) => setNewProjIsCurrent(e.target.value === 'true')}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              >
                <option value="true">Current Active Project</option>
                <option value="false">Previous Completed Project</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration (Months):</label>
              <input
                type="number"
                min="1"
                value={newProjDuration}
                onChange={(e) => setNewProjDuration(parseInt(e.target.value) || 12)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Responsibilities (One bullet per line):</label>
            <textarea
              rows={3}
              value={newProjResp}
              onChange={(e) => setNewProjResp(e.target.value)}
              placeholder="Engineered microservices with Spring Boot&#10;Implemented Kafka consumer pipelines&#10;Tuned SQL queries"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Technologies Used (Comma separated):</label>
            <input
              type="text"
              value={newProjTech}
              onChange={(e) => setNewProjTech(e.target.value)}
              placeholder="Java, Spring Boot, Microservices, SQL, Docker"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Save Project
          </button>
        </form>
      </Modal>

      {/* Job Assist Modal */}
      <Modal
        isOpen={isJobAssistModalOpen}
        onClose={() => setIsJobAssistModalOpen(false)}
        title="Candidate Job Assist Service"
        subtitle="Intelligent automated application assistant for internal openings"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-200">
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-black text-emerald-900">₹200</span>
              <span className="text-xs font-semibold text-emerald-700">6 Months Validity (+ 18% GST)</span>
            </div>
            <p className="mt-2 text-xs text-emerald-800 leading-relaxed">
              Unlimited relevant eligible applications strictly within the Workessy internal job ecosystem. Never applies to external portals.
            </p>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600" /> Continuous evaluation of new verified IT openings
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600" /> Mandatory technical skill compliance verification
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600" /> Full duplicate application prevention
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600" /> Pause or withdraw auto-apply consent anytime
            </div>
          </div>

          <button
            onClick={handleSubscribeJobAssist}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/20"
          >
            Activate 6-Month Job Assist (Pay ₹236 incl. GST)
          </button>
        </div>
      </Modal>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          loadProfile();
        }}
        initialRole="candidate"
      />
    </div>
  );
};
