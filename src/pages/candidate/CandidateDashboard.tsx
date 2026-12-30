import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { candidateApi } from '../../api/candidateApi';
import { academyApi } from '../../api/academyApi';
import { VerifyPaymentParams } from '../../api/paymentApi';
import { startRazorpayCheckout, retryRazorpayVerification } from '../../utils/razorpayCheckout';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { AuthModal } from '../../components/AuthModal';
import { CandidateRedesignedShell } from '../../components/candidate/CandidateRedesignedShell';
import { CandidateOsPanel } from '../../components/CandidateOsPanel';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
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
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  LayoutDashboard,
  User,
  Compass,
  Search,
  ChevronRight,
  Award,
  Menu,
  X
} from 'lucide-react';

function formatNaturalExperience(totalYears?: number | null): string {
  if (totalYears === undefined || totalYears === null || isNaN(Number(totalYears))) return 'Experience not specified';
  const totalMonths = Math.max(0, Math.round(Number(totalYears) * 12));
  if (totalMonths === 0) return 'Fresher';
  const yrs = Math.floor(totalMonths / 12);
  const mos = totalMonths % 12;
  if (yrs === 0) return `${mos} mo${mos === 1 ? '' : 's'}`;
  if (mos === 0) return `${yrs} yr${yrs === 1 ? '' : 's'}`;
  return `${yrs} yr${yrs === 1 ? '' : 's'} ${mos} mo${mos === 1 ? '' : 's'}`;
}

export const CandidateDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'career' | 'skills' | 'projects' | 'insights' | 'applications' | 'job_assist' | 'consent'>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<'all' | 'current_project' | 'previous_project' | 'general'>('all');
  const [isJobAssistModalOpen, setIsJobAssistModalOpen] = useState(false);
  const [jobAssistBusy, setJobAssistBusy] = useState(false);
  const [jobAssistFeedback, setJobAssistFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string; retryPayload?: VerifyPaymentParams } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [myLearning, setMyLearning] = useState<any[]>([]);
  const [showFullSummary, setShowFullSummary] = useState(false);

  // Edit Profile Modal State
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLinkedinUrl, setEditLinkedinUrl] = useState('');
  const [editGithubUrl, setEditGithubUrl] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editExperience, setEditExperience] = useState(0);
  const [editExpYears, setEditExpYears] = useState(0);
  const [editExpMonths, setEditExpMonths] = useState(0);
  const [editCity, setEditCity] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editNoticePeriod, setEditNoticePeriod] = useState<string>('30');
  const [editCurrentCtc, setEditCurrentCtc] = useState<string>('');
  const [editExpectedCtc, setEditExpectedCtc] = useState<string>('');
  const [editTargetLocations, setEditTargetLocations] = useState<string>('');
  const [editEducation, setEditEducation] = useState<Array<{ degree: string; institution: string; fieldOfStudy?: string; graduationYear?: number }>>([]);
  const [newEduDegree, setNewEduDegree] = useState('');
  const [newEduInstitution, setNewEduInstitution] = useState('');
  const [newEduField, setNewEduField] = useState('');
  const [newEduYear, setNewEduYear] = useState('');

  // Add Skill Modal State
  const [isAddSkillModalOpen, setIsAddSkillModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<'current_project' | 'previous_project' | 'general'>('current_project');
  const [newSkillEvidence, setNewSkillEvidence] = useState<'strong' | 'partial' | 'weak'>('strong');
  const [newSkillYears, setNewSkillYears] = useState(0);
  const [newSkillResp, setNewSkillResp] = useState('');

  // Add Project Modal State
  const [isAddProjectModalOpen, setIsAddProjectModalOpen] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjCompany, setNewProjCompany] = useState('');
  const [newProjRole, setNewProjRole] = useState('');
  const [newProjIsCurrent, setNewProjIsCurrent] = useState(true);
  const [newProjDuration, setNewProjDuration] = useState(0);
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
          setEditEmail(cand.email || '');
          setEditPhone(cand.phone || '');
          setEditLinkedinUrl(cand.linkedinUrl || '');
          setEditGithubUrl(cand.githubUrl || '');
          setEditTitle(cand.currentTitle || '');
          const expTotalMos = Math.max(0, Math.round((cand.totalExperienceYears || 0) * 12));
          setEditExpYears(Math.floor(expTotalMos / 12));
          setEditExpMonths(expTotalMos % 12);
          setEditExperience(cand.totalExperienceYears || 0);
          setEditCity(cand.currentCity || '');
          setEditSummary(cand.summary || '');
          setEditNoticePeriod(
            cand.preferences?.noticePeriodDays !== undefined && cand.preferences?.noticePeriodDays !== null
              ? String(cand.preferences.noticePeriodDays)
              : ''
          );
          setEditCurrentCtc(
            cand.preferences?.currentSalaryLPA !== undefined && cand.preferences?.currentSalaryLPA !== null
              ? String(cand.preferences.currentSalaryLPA)
              : ''
          );
          setEditExpectedCtc(
            cand.preferences?.expectedSalaryLPA !== undefined && cand.preferences?.expectedSalaryLPA !== null
              ? String(cand.preferences.expectedSalaryLPA)
              : ''
          );
          setEditTargetLocations(
            Array.isArray(cand.preferences?.targetLocations)
              ? cand.preferences.targetLocations.join(', ')
              : ''
          );
          setEditEducation(Array.isArray(cand.education) ? cand.education : []);
        }
      }
      const appRes = await candidateApi.getApplications();
      if (appRes.data.success) {
        setApplications(appRes.data.applications);
      }
      const acadRes = await academyApi.getMyLearning().catch(() => null);
      if (acadRes?.data?.success) {
        setMyLearning(acadRes.data.enrollments || []);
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

  const pollUploadJob = async (jobId: string) => {
    localStorage.setItem('workezzy_pending_resume_job', jobId);
    for (let attempt = 0; attempt < 40; attempt++) {
      await new Promise((r) => setTimeout(r, 2500));
      const statusRes = await candidateApi.getUploadStatus(jobId);
      const st = statusRes.data?.status;
      if (st === 'completed') {
        localStorage.removeItem('workezzy_pending_resume_job');
        await loadProfile();
        return true;
      }
      if (st === 'failed' || st === 'cancelled' || st === 'superseded') {
        localStorage.removeItem('workezzy_pending_resume_job');
        throw new Error(statusRes.data?.errorMessage || 'Resume processing failed. Please retry.');
      }
    }
    return false;
  };

  useEffect(() => {
    const pendingJob = localStorage.getItem('workezzy_pending_resume_job');
    if (pendingJob) {
      setUploading(true);
      void pollUploadJob(pendingJob).catch(() => undefined).finally(() => setUploading(false));
    }
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const res = await candidateApi.uploadResume(file, { async: true });
      if (res.data?.async && res.data?.jobId) {
        const done = await pollUploadJob(res.data.jobId);
        if (done) {
          alert('Resume parsed and structured profile generated!');
        } else {
          alert('Your resume is queued for AI analysis. You can safely continue browsing and return shortly.');
        }
        return;
      }
      if (res.data.success) {
        await loadProfile();
        const prefs = res.data.candidate?.preferences || {};
        const missingNotice = prefs.noticePeriodDays === undefined || prefs.noticePeriodDays === null;
        const missingCurrentCtc = prefs.currentSalaryLPA === undefined || prefs.currentSalaryLPA === null;
        const missingExpectedCtc = prefs.expectedSalaryLPA === undefined || prefs.expectedSalaryLPA === null;
        const missingPrefLocs = !Array.isArray(prefs.targetLocations) || prefs.targetLocations.length === 0;
        if (missingNotice || missingCurrentCtc || missingExpectedCtc || missingPrefLocs) {
          alert('Resume parsed! Please enter your Notice Period, Current/Expected CTC, and Preferred Locations.');
          setIsEditProfileModalOpen(true);
        } else {
          alert('Resume parsed and structured profile generated!');
        }
      }
    } catch (err: any) {
      alert(`Upload error: ${err.response?.data?.message || err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmProfile = async () => {
    try {
      const profile = profileData?.candidate;
      const resume = profile?.resumeIntelligence;
      if (resume?.review?.some((q:any)=>q.severity==='critical')) {
        alert('Please answer the highlighted questions under Career journey before confirming.');
        return;
      }
      if (resume?.review?.some((q:any)=>q.severity==='recommended') ?? resume?.issues?.length) {
        const months = Math.round(profile.totalExperienceYears * 12);
        const reported = resume.reportedYears ? ' Your resume reports ' + resume.reportedYears + ' years.' : '';
        if (!window.confirm('Your profile lists ' + months + ' months of professional experience.' + reported +
          '\n\nReview the flagged items in Career journey. Choose Cancel to edit your profile, or OK to confirm you reviewed the details and they are correct.')) return;
      }
      const res = await candidateApi.confirmProfile(resume ? {
        asOf: resume.asOf, experienceYears: profile.totalExperienceYears, reviewed: true
      } : undefined);
      if (res.data.success) {
        alert('Profile successfully confirmed and activated for intelligent matching!');
        loadProfile();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleSaveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await candidateApi.updateProfile({
        asOf:profileData?.candidate?.resumeIntelligence?.asOf,
        fullName: editFullName,
        email: editEmail,
        phone: editPhone,
        linkedinUrl: editLinkedinUrl,
        githubUrl: editGithubUrl,
        currentTitle: editTitle,
        experienceYears: Number(editExpYears),
        experienceMonths: Number(editExpMonths),
        totalExperienceYears: Math.round(((Number(editExpYears) * 12 + Number(editExpMonths)) / 12) * 100) / 100,
        currentCity: editCity,
        summary: editSummary,
        noticePeriodDays: editNoticePeriod === '' ? undefined : Number(editNoticePeriod),
        currentSalaryLPA: editCurrentCtc === '' ? undefined : Number(editCurrentCtc),
        expectedSalaryLPA: editExpectedCtc === '' ? undefined : Number(editExpectedCtc),
        targetLocations: editTargetLocations
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        education: editEducation,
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
    if (!newProjName) return;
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
    if (jobAssistBusy) return;
    setJobAssistBusy(true);
    setJobAssistFeedback(null);

    await startRazorpayCheckout({
      orderParams: { itemType: 'job_assist' },
      description: 'Job Assist (₹200 / 6 Months Automated Matching)',
      themeColor: '#059669',
      prefill: {
        name: profileData?.candidate?.fullName,
        email: profileData?.candidate?.email,
        contact: profileData?.candidate?.phone,
      },
      onSuccess: async (verifyRes) => {
        setJobAssistBusy(false);
        setJobAssistFeedback({ type: 'success', message: verifyRes?.message || 'Job Assist 6-Month Subscription activated!' });
        setIsJobAssistModalOpen(false);
        await loadProfile();
      },
      onCancel: () => {
        setJobAssistBusy(false);
        setJobAssistFeedback({ type: 'info', message: 'Razorpay checkout was cancelled. Subscription was not charged.' });
      },
      onError: (msg, retryPayload) => {
        setJobAssistBusy(false);
        setJobAssistFeedback({ type: 'error', message: msg, retryPayload });
      },
    });
  };

  const handleRetryJobAssistVerification = async () => {
    if (!jobAssistFeedback?.retryPayload || jobAssistBusy) return;
    setJobAssistBusy(true);
    await retryRazorpayVerification(
      jobAssistFeedback.retryPayload,
      async (verifyRes) => {
        setJobAssistBusy(false);
        setJobAssistFeedback({ type: 'success', message: verifyRes?.message || 'Job Assist 6-Month Subscription activated!' });
        setIsJobAssistModalOpen(false);
        await loadProfile();
      },
      (msg, retryPayload) => {
        setJobAssistBusy(false);
        setJobAssistFeedback({ type: 'error', message: msg, retryPayload });
      }
    );
  };

  if (loading) {
    return (
      <GlobalLoadingModal
        isOpen={true}
        title="Unlocking Your Achievements..."
        context="profile"
      />
    );
  }

  const { candidate, projects, skills, subscription } = profileData || {};

  return (
    <div className="mx-auto w-[95%] max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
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

      <GlobalLoadingModal
        isOpen={uploading}
        title="Unlocking Your Achievements..."
        context="resume"
      />

      {/* Top Profile Header */}
      {(() => {
        const hasSkillsOrResume =
          (skills?.all?.length || 0) > 0 ||
          projects.length > 0 ||
          Boolean(candidate?.originalFileName);
        const formattedName = candidate?.fullName
          ? candidate.fullName.replace(/\b\w/g, (c: string) => c.toUpperCase())
          : 'Candidate Profile';
        const displayEmail = candidate?.email
          ? String(candidate.email).replace(/^mailto:?/i, '').trim()
          : '';
        const summaryText =
          candidate?.summary ||
          'No summary available. Upload your resume to extract your skills and project history.';
        const isLongSummary = summaryText.length > 220;
        const roleSpecializationLabel = (() => {
          if (candidate?.roleSpecialization) return candidate.roleSpecialization;
          const titleStr = String(candidate?.currentTitle || '');
          const skillsList = Array.isArray(skills?.all)
            ? skills.all
            : Array.isArray(skills)
            ? skills
            : [];
          const combined = `${titleStr} ${summaryText} ${skillsList
            .map((s: any) => s.skillName)
            .join(' ')}`;
          if (/\b(sdet|test\s+automation\s+engineer)\b/i.test(combined)) return 'SDET';
          if (/\b(qa|quality\s+assurance|manual\s+testing|software\s+tester|test\s+engineer)\b/i.test(titleStr))
            return 'Testing / QA';
          if (/\b(devops|sre|site\s+reliability|cloud\s+engineer|platform\s+engineer)\b/i.test(titleStr))
            return 'DevOps / Cloud';
          if (
            /\b(developer|software\s+engineer|full[\s\-]*stack|backend|frontend|python|java|react|node)\b/i.test(
              combined
            )
          ) {
            const hasCoreCs =
              /\b(oops?|object[\s\-]oriented|data\s+structures?|algorithms?|dsa|linked\s+list|binary\s+tree|graph\s+theory|hash\s*map|dynamic\s+programming|recursion|multithreading|concurrency|system\s+design|design\s+patterns?)\b/i.test(
                combined
              );
            return hasCoreCs ? 'Development • Core Developer' : 'Development';
          }
          return '';
        })();

        return (
          <>
            <CandidateRedesignedShell
              candidate={candidate}
              skills={skills}
              projects={projects}
              applications={applications}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              uploading={uploading}
              hasSkillsOrResume={hasSkillsOrResume}
              formattedName={formattedName}
              displayEmail={displayEmail}
              summaryText={summaryText}
              roleSpecializationLabel={roleSpecializationLabel}
              naturalExperience={formatNaturalExperience(candidate?.totalExperienceYears)}
              onFileUpload={handleFileUpload}
              onConfirmProfile={handleConfirmProfile}
              onOpenEditProfile={() => setIsEditProfileModalOpen(true)}
              onOpenAddSkill={() => setIsAddSkillModalOpen(true)}
              onDeleteSkill={handleDeleteSkill}
              onOpenAddProject={() => setIsAddProjectModalOpen(true)}
              onOpenJobAssist={() => setIsJobAssistModalOpen(true)}
              onToggleAutoApply={handleToggleAutoApply}
              onNavigateJobs={() => navigate('/jobs')}
              onNavigateAcademy={() => navigate('/academy')}
              onReloadProfile={loadProfile}
            />

            <div className="mx-auto max-w-6xl px-4 py-4 grid gap-3 sm:grid-cols-2">
              <button type="button" className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" onClick={() => navigate('/resume-readiness')}>
                <strong className="text-indigo-700">Resume Readiness &amp; ATS Preview</strong>
                <p className="text-xs text-slate-600">Review your existing resume and improve the structure for free.</p>
              </button>
              <button type="button" className="text-left rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" onClick={() => navigate('/candidate/career-agent')}>
                <strong className="text-indigo-700">AI Career Agent &amp; Interview Practice</strong>
                <p className="text-xs text-slate-600">Explore your role preferences, opportunities and interview preparation.</p>
              </button>
            </div>
            {/* Workezzy 2.0 Candidate Skill Passport, Intent & Consistency */}
            <div className="mx-auto max-w-6xl px-4 pb-6">
              <CandidateOsPanel />
            </div>

            {/* My Learning (Workezzy Academy) */}
            <div className="mx-auto max-w-6xl px-4 pb-10">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">My Learning (Workezzy Academy)</h2>
                    <p className="text-xs text-slate-500">Optional self-paced career courses, progress tracking &amp; completion certificates.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/academy')}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    Browse Academy Courses
                  </button>
                </div>
                {myLearning.length === 0 ? (
                  <p className="text-xs text-slate-500">You have not enrolled in any Academy courses yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myLearning.map((item: any) => (
                      <div key={item.enrollmentId} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{item.course?.title}</h3>
                            <span className="text-xs font-bold text-emerald-700">{item.progress?.progressPercent || 0}%</span>
                          </div>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-emerald-600" style={{ width: `${item.progress?.progressPercent || 0}%` }} />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs pt-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/academy/learn/${item.course?.slug}`)}
                            className="font-bold text-indigo-600 hover:underline"
                          >
                            Continue Learning →
                          </button>
                          {item.certificate?.certificateId && (
                            <button
                              type="button"
                              onClick={() => navigate(`/academy/verify/${item.certificate.certificateId}`)}
                              className="font-semibold text-emerald-700 hover:underline"
                            >
                              View Certificate
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        );
      })()}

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
            <label className="block text-xs font-bold text-slate-700 mb-1">Email ID:</label>
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              placeholder="e.g. name@example.com"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number:</label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder="e.g. +91 9876543210"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn URL:</label>
              <input
                type="url"
                value={editLinkedinUrl}
                onChange={(e) => setEditLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">GitHub URL:</label>
              <input
                type="url"
                value={editGithubUrl}
                onChange={(e) => setEditGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Experience (Years):</label>
              <input
                type="number"
                min="0"
                max="50"
                step="1"
                value={editExpYears}
                onChange={(e) => setEditExpYears(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Months (0–11):</label>
              <select
                value={editExpMonths}
                onChange={(e) => setEditExpMonths(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm bg-white"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((m) => (
                  <option key={m} value={m}>
                    {m} month{m === 1 ? '' : 's'}
                  </option>
                ))}
              </select>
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Salary (CTC in LPA):</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={editCurrentCtc}
                onChange={(e) => setEditCurrentCtc(e.target.value)}
                placeholder="e.g. 8.5"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Expected CTC (LPA):</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={editExpectedCtc}
                onChange={(e) => setEditExpectedCtc(e.target.value)}
                placeholder="e.g. 12.0"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Preferred Work / Relocation Locations (comma-separated):
            </label>
            <input
              type="text"
              value={editTargetLocations}
              onChange={(e) => setEditTargetLocations(e.target.value)}
              placeholder="e.g. Bengaluru, Chennai, Hyderabad"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notice Period:</label>
            <select
              value={editNoticePeriod}
              onChange={(e) => setEditNoticePeriod(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm bg-white"
            >
              <option value="">Select Notice Period</option>
              <option value="0">Immediate Joiner (0 Days)</option>
              <option value="15">15 Days</option>
              <option value="30">30 Days</option>
              <option value="45">45 Days</option>
              <option value="60">60 Days</option>
              <option value="90">90 Days</option>
            </select>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Education (Auto-parsed from Resume or Add Manually):
            </label>
            {editEducation.length > 0 && (
              <div className="space-y-1.5">
                {editEducation.map((edu, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs border border-slate-200">
                    <span className="truncate">
                      <strong>{edu.degree}</strong>
                      {edu.fieldOfStudy ? ` (${edu.fieldOfStudy})` : ''}
                      {edu.institution ? ` • ${edu.institution}` : ''}
                      {edu.graduationYear ? ` • ${edu.graduationYear}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditEducation(editEducation.filter((_, i) => i !== idx))}
                      className="text-rose-600 hover:text-rose-800 font-bold shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newEduDegree}
                onChange={(e) => setNewEduDegree(e.target.value)}
                placeholder="Degree (e.g. B.Tech, MBA)"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newEduField}
                onChange={(e) => setNewEduField(e.target.value)}
                placeholder="Specialization (e.g. CS, Finance)"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={newEduInstitution}
                onChange={(e) => setNewEduInstitution(e.target.value)}
                placeholder="University / College"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={newEduYear}
                  onChange={(e) => setNewEduYear(e.target.value)}
                  placeholder="Year"
                  className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newEduDegree.trim()) return;
                    setEditEducation([
                      ...editEducation,
                      {
                        degree: newEduDegree.trim(),
                        institution: newEduInstitution.trim(),
                        fieldOfStudy: newEduField.trim() || undefined,
                        graduationYear: newEduYear ? parseInt(newEduYear, 10) : undefined,
                      },
                    ]);
                    setNewEduDegree('');
                    setNewEduInstitution('');
                    setNewEduField('');
                    setNewEduYear('');
                  }}
                  className="flex-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  + Add
                </button>
              </div>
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
                step="0.01"
                value={newSkillYears}
                onChange={(e) => setNewSkillYears(parseFloat(e.target.value) || 0)}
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Role (optional)</label>
              <input
                type="text"
                value={newProjRole}
                onChange={(e) => setNewProjRole(e.target.value)}
                placeholder="e.g. Senior Java Developer"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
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
                min="0"
                value={newProjDuration}
                onChange={(e) => setNewProjDuration(parseInt(e.target.value) || 0)}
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
              Unlimited relevant eligible applications strictly within the Workezzy internal job ecosystem. Never applies to external portals.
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

          <div className="py-2 border-t border-slate-100 space-y-1 text-xs text-slate-700">
            <div className="flex justify-between">
              <span>Subscription Price (6 Months):</span>
              <span>₹200.00</span>
            </div>
            <div className="flex justify-between">
              <span>GST (18%):</span>
              <span>₹36.00</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
              <span>Total Payable:</span>
              <span>₹236.00</span>
            </div>
          </div>

          {jobAssistFeedback && (
            <div className={`rounded-xl p-3 text-xs ${jobAssistFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : jobAssistFeedback.type === 'info' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              <p>{jobAssistFeedback.message}</p>
              {jobAssistFeedback.retryPayload && (
                <button onClick={handleRetryJobAssistVerification} disabled={jobAssistBusy} className="mt-2 font-bold underline">
                  Retry Verification
                </button>
              )}
            </div>
          )}

          <button
            onClick={handleSubscribeJobAssist}
            disabled={jobAssistBusy}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/20 disabled:opacity-50"
          >
            {jobAssistBusy ? 'Processing Checkout...' : 'Activate 6-Month Job Assist (Pay ₹236 incl. GST)'}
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
