import React, { useEffect, useState } from 'react';
import { candidateApi } from '../../api/candidateApi';
import { VerifyPaymentParams } from '../../api/paymentApi';
import { startRazorpayCheckout, retryRazorpayVerification } from '../../utils/razorpayCheckout';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { AuthModal } from '../../components/AuthModal';
import { CandidateResumeAnalytics } from '../../components/CandidateResumeAnalytics';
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
  GraduationCap
} from 'lucide-react';

export const CandidateDashboard: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'skills' | 'projects' | 'applications' | 'consent'>('skills');
  const [isJobAssistModalOpen, setIsJobAssistModalOpen] = useState(false);
  const [jobAssistBusy, setJobAssistBusy] = useState(false);
  const [jobAssistFeedback, setJobAssistFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string; retryPayload?: VerifyPaymentParams } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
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
        totalExperienceYears: Number(editExperience),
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
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="flex-1 min-w-0">
                  {/* Name, Role Classification & Confirmation Status */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{formattedName}</h1>
                    {roleSpecializationLabel && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                        {roleSpecializationLabel}
                      </span>
                    )}
                    {candidate?.isProfileConfirmed ? (
                      <Badge variant="success">Confirmed Profile</Badge>
                    ) : (
                      <Badge variant="warning">Needs Candidate Confirmation</Badge>
                    )}
                  </div>

                  {/* Role, Experience, City & Notice Period */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {candidate?.currentTitle || 'Current role not specified'}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span>{candidate?.resumeIntelligence
                      ? !candidate.isProfileConfirmed && !candidate.totalExperienceYears &&
                        (candidate.resumeIntelligence.reportedYears || candidate.resumeIntelligence.entries.some((e:any)=>e.employment && e.months==null))
                        ? 'Experience needs confirmation'
                        : Math.round(candidate.totalExperienceYears * 12) + ' months of professional experience'
                      : candidate?.totalExperienceYears != null ? candidate.totalExperienceYears + ' yrs experience' : 'Experience not specified'}</span>
                    <span className="text-slate-300">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {candidate?.currentCity || 'Location not specified'}
                    </span>
                    {Array.isArray(candidate?.preferences?.targetLocations) &&
                      candidate.preferences.targetLocations.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 border border-cyan-200 px-2.5 py-0.5 text-xs font-semibold text-cyan-800">
                          Preferred: {candidate.preferences.targetLocations.join(', ')}
                        </span>
                      )}
                    {candidate?.preferences?.noticePeriodDays !== undefined &&
                      candidate?.preferences?.noticePeriodDays !== null && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                          <Clock className="h-3 w-3" />
                          Notice:{' '}
                          {candidate.preferences.noticePeriodDays === 0
                            ? 'Immediate'
                            : `${candidate.preferences.noticePeriodDays} days`}
                        </span>
                      )}
                    {(candidate?.preferences?.currentSalaryLPA !== undefined &&
                      candidate?.preferences?.currentSalaryLPA !== null) ||
                    (candidate?.preferences?.expectedSalaryLPA !== undefined &&
                      candidate?.preferences?.expectedSalaryLPA !== null) ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        CTC:{' '}
                        {candidate?.preferences?.currentSalaryLPA !== undefined &&
                        candidate?.preferences?.currentSalaryLPA !== null
                          ? `₹${candidate.preferences.currentSalaryLPA} LPA`
                          : 'N/A'}
                        {candidate?.preferences?.expectedSalaryLPA !== undefined &&
                        candidate?.preferences?.expectedSalaryLPA !== null
                          ? ` → Exp: ₹${candidate.preferences.expectedSalaryLPA} LPA`
                          : ''}
                      </span>
                    ) : null}
                  </div>

                  {/* Contact & Social Links Row */}
                  {(candidate?.phone || displayEmail || candidate?.linkedinUrl || candidate?.githubUrl) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {candidate?.phone && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {candidate.phone}
                        </span>
                      )}
                      {displayEmail && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <Mail className="h-3.5 w-3.5 text-slate-400" />
                          {displayEmail}
                        </span>
                      )}
                      {candidate?.linkedinUrl && (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition"
                        >
                          LinkedIn ↗
                        </a>
                      )}
                      {candidate?.githubUrl && (
                        <a
                          href={candidate.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200 transition"
                        >
                          GitHub ↗
                        </a>
                      )}
                    </div>
                  )}

                  {candidate?.resumeIntelligence && (
                    <section className="mt-4 space-y-2 text-sm text-slate-700">
                      <h3 className="font-bold text-slate-900">Career journey</h3>
                      <p>Target role or objective · {candidate.resumeIntelligence.target || 'Not specified'}</p>
                      {candidate.resumeIntelligence.reportedYears && <p>Reported experience · {candidate.resumeIntelligence.reportedYears} years</p>}
                      {candidate.resumeIntelligence.entries.map((item: any) => (
                        <details key={item.source[0].line} className="rounded-lg border border-slate-200 bg-white p-3">
                          <summary className="cursor-pointer break-words">
                            <strong>{item.name}</strong> · {item.role || 'Role not specified'} · {item.type}
                            <span className="block text-xs text-slate-600">
                              {item.start || 'Start not specified'} – {item.current ? 'Present' : item.end || 'End not specified'}
                              {' · '}{item.months == null ? 'Duration needs confirmation' : item.months + ' months'}
                            </span>
                          </summary>
                          {item.assignmentOrigin === 'candidate-confirmed' && <p className="text-xs text-emerald-700">Employer and role confirmed by you</p>}
                          {item.employment && !item.company && item.name.split(/\s+[-–—]\s+/).length === 2 && (
                            <fieldset className="my-2 flex flex-wrap gap-2">
                              <legend className="text-xs font-semibold">Which is the employer? The other phrase will be saved as your role.</legend>
                              {item.name.split(/\s+[-–—]\s+/).map((name:string, index:number) => (
                                <button type="button" key={index} className="rounded-lg border border-indigo-300 px-3 py-2 text-xs text-indigo-800"
                                  onClick={async () => {
                                    try {
                                      await candidateApi.reviewEmployment(candidate.resumeIntelligence.asOf, item.source[0].line, index);
                                      await loadProfile();
                                    } catch {
                                      alert('Could not save this choice. Refresh and review the entry again.');
                                    }
                                  }}>{name}</button>
                              ))}
                            </fieldset>
                          )}
                          {item.source.map((s:any) => <p className="mt-1 break-words text-xs" key={s.line}>Line {s.line} · {s.text}</p>)}
                        </details>
                      ))}
                      {!!candidate.resumeIntelligence.achievements.length && <p>Achievements · {candidate.resumeIntelligence.achievements.join(' · ')}</p>}
                      {candidate.resumeIntelligence.candidateExperience && <p>You confirmed {candidate.resumeIntelligence.candidateExperience.months} months. The document calculation was {candidate.resumeIntelligence.professionalMonths} months.</p>}
                      {candidate.resumeIntelligence.review?.map((q:any,index:number)=>
                        <section key={index} className={q.severity==='critical'?'rounded bg-rose-50 p-3 text-rose-900':'rounded bg-slate-50 p-3'}>
                          <strong>{q.severity==='critical'?'Answer required':q.severity==='recommended'?'Please check':'For your information'}</strong>
                          <p>{q.question}</p>
                          {q.source && <blockquote className="break-words text-xs">{q.source}</blockquote>}
                        </section>)}
                      {candidate.resumeIntelligence.entries.filter((e:any)=>e.employment).map((e:any)=>
                        <details key={e.source[0].line} className="rounded border p-2">
                          <summary>Edit {e.role || 'position'} at {e.company || 'unknown employer'} {e.dateOrigin && '· Dates supplied by you'}</summary>
                          <form className="grid gap-2" onSubmit={async ev=>{
                            ev.preventDefault();
                            const fields=Object.fromEntries(new FormData(ev.currentTarget));
                            if(fields.current)fields.end='present';
                            try{
                              await candidateApi.reviewHistory({...fields,asOf:candidate.resumeIntelligence.asOf,line:e.source[0].line});
                              await loadProfile();
                            }catch(err:any){alert(err.response?.data?.message||'Please refresh and try again.')}
                          }}>
                            <label>Employer <input name="company" defaultValue={e.company}/></label>
                            <label>Job title <input name="role" defaultValue={e.role}/></label>
                            <label>Start month <input type="month" name="start"/></label>
                            <label>Last month <input type="month" name="end"/></label>
                            <label><input type="checkbox" name="current"/> I still work here</label>
                            <button className="rounded bg-indigo-700 p-2 text-white">Save my corrections</button>
                          </form>
                        </details>)}
                      <form className="flex flex-wrap gap-2" onSubmit={async ev=>{
                        ev.preventDefault();
                        const months=Number(new FormData(ev.currentTarget).get('months'));
                        try{await candidateApi.reviewHistory({months,asOf:candidate.resumeIntelligence.asOf});await loadProfile()}
                        catch(err:any){alert(err.response?.data?.message||'Please refresh and try again.')}
                      }}>
                        <label>Total professional months <input key={candidate.resumeIntelligence.asOf} type="number" name="months" required min="0" max="1200" defaultValue={Math.round(candidate.totalExperienceYears*12)}/></label>
                        <button className="rounded border p-2">Confirm my total</button>
                      </form>
                    </section>
                  )}

                  {/* Education & Career Track Pills */}
                  {((Array.isArray(candidate?.education) && candidate.education.length > 0) ||
                    (Array.isArray(candidate?.experienceByTrack) && candidate.experienceByTrack.length > 1) ||
                    (typeof candidate?.technicalPercent === 'number' &&
                      candidate?.consultantRoleType &&
                      candidate.consultantRoleType !== 'standard')) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {Array.isArray(candidate?.education) &&
                        candidate.education.map((edu: any, idx: number) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 border border-slate-200"
                          >
                            <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                            {edu.degree}
                            {edu.fieldOfStudy ? ` (${edu.fieldOfStudy})` : ''}
                            {edu.institution ? ` — ${edu.institution}` : ''}
                          </span>
                        ))}
                      {Array.isArray(candidate?.experienceByTrack) &&
                        candidate.experienceByTrack.length > 1 &&
                        candidate.experienceByTrack.map((t: any, idx: number) => (
                          <span
                            key={idx}
                            className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-semibold border ${
                              t.isCurrentTrack
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {t.track}: {t.years} yrs{t.isCurrentTrack ? ' (Current Track)' : ' (Prior Track)'}
                          </span>
                        ))}
                      {candidate?.consultantRoleType &&
                        candidate.consultantRoleType !== 'standard' &&
                        typeof candidate?.technicalPercent === 'number' &&
                        typeof candidate?.clientFacingPercent === 'number' && (
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 border border-indigo-200">
                            {candidate.technicalPercent}% Technical • {candidate.clientFacingPercent}% Client-Facing
                          </span>
                        )}
                    </div>
                  )}
                </div>

                {/* Right Action Column */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                  {!candidate?.isProfileConfirmed && (
                    <button
                      onClick={handleConfirmProfile}
                      disabled={!hasSkillsOrResume}
                      title={
                        !hasSkillsOrResume
                          ? 'Upload a resume or add at least one skill to confirm'
                          : 'Confirm your extracted profile'
                      }
                      className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition shadow-sm lg:w-52 ${
                        hasSkillsOrResume
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer'
                          : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <CheckCircle className="h-4 w-4" /> Confirm Profile
                    </button>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setIsEditProfileModalOpen(true)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-slate-500" /> Edit Profile
                    </button>

                    <label
                      className={`flex items-center justify-center gap-1.5 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition shadow-sm ${
                        !hasSkillsOrResume
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Upload className={`h-3.5 w-3.5 ${!hasSkillsOrResume ? 'text-white' : 'text-slate-500'}`} />
                      {uploading ? 'Parsing...' : 'Upload New Resume'}
                      <input type="file" accept=".pdf,.docx,.doc" onChange={handleFileUpload} className="hidden" />
                    </label>
                  </div>

                  {candidate?.hasActiveJobAssist && (
                    <button
                      onClick={() => setIsJobAssistModalOpen(true)}
                      className="flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition shadow-sm bg-emerald-50 text-emerald-800 border border-emerald-300 lg:w-52"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Job Assist: Active
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Separated Summary Strip */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <p
                  className={`text-xs leading-relaxed text-slate-600 ${
                    !showFullSummary && isLongSummary ? 'line-clamp-2' : ''
                  }`}
                >
                  {summaryText}
                </p>
                {isLongSummary && (
                  <button
                    type="button"
                    onClick={() => setShowFullSummary((prev) => !prev)}
                    className="mt-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    {showFullSummary ? 'Show less' : 'Read full summary'}
                  </button>
                )}
              </div>
            </div>

            {/* Subtle Post-Confirmation Job Assist Upgrade Banner */}
            {candidate?.isProfileConfirmed && !candidate?.hasActiveJobAssist && (
              <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/80 to-teal-50/60 px-5 py-3.5">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Optional Upgrade: Activate Workezzy Job Assist
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Your profile is confirmed! Let Workezzy automatically match and apply your authorized profile to eligible openings for 6 months.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsJobAssistModalOpen(true)}
                  className="shrink-0 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition shadow-sm"
                >
                  Activate Job Assist (₹200)
                </button>
              </div>
            )}

            {/* Graphical Resume Intelligence Dashboard (shown once resume/skills exist) */}
            {hasSkillsOrResume && (
              <CandidateResumeAnalytics
                candidate={candidate}
                skills={skills || {}}
                projects={projects}
                onOpenAddSkill={() => setIsAddSkillModalOpen(true)}
                onOpenEditProfile={() => setIsEditProfileModalOpen(true)}
                onConfirmProfile={handleConfirmProfile}
              />
            )}
          </>
        );
      })()}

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
          {(candidate?.totalExperienceYears || 0) === 0 && projects?.length > 0 && projects.every((p: any) => p.clientOrCompany?.toLowerCase().includes('academic') || p.clientOrCompany?.toLowerCase().includes('lab'))
            ? `Internship / Lab Projects (${projects?.length || 0})`
            : `Project Experience (${projects?.length || 0})`}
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
              Workezzy evaluates whether each skill was demonstrated in your current project, previous projects, or general knowledge.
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
                  Skills actually demonstrated in active current projects with supporting responsibilities.
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {skills?.currentProjectSkills?.length || 0} Skills
              </span>
            </div>

            {(skills?.currentProjectSkills?.length || 0) === 0 ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/30 px-4 py-5 text-center text-xs text-slate-500">
                No skills categorized yet — upload your resume to auto-extract or click{' '}
                <button
                  type="button"
                  onClick={() => setIsAddSkillModalOpen(true)}
                  className="font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  + Add Skill
                </button>
              </div>
            ) : (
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
                    <p className="mt-1 text-xs text-slate-500">{sk.yearsExperience ? sk.yearsExperience + ' yrs experience' : 'Duration not specified'}</p>
                    {sk.responsibilityEvidence?.length > 0 && (
                      <div className="mt-2.5 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-emerald-100">
                        <span className="font-semibold text-emerald-700">Responsibility evidence:</span> "{sk.responsibilityEvidence[0]}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category 2: Previous Project Skills (or Academic / Hands-On Lab Skills for Freshers) */}
          {(() => {
            const isFresherLabOnly =
              (candidate?.totalExperienceYears || 0) === 0 &&
              projects?.length > 0 &&
              projects.every((p: any) => p.clientOrCompany?.toLowerCase().includes('academic') || p.clientOrCompany?.toLowerCase().includes('lab'));
            return (
          <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500"></span>{' '}
                  {isFresherLabOnly ? 'Category 2: Academic / Hands-On Lab Skills' : 'Category 2: Previous Project Skills'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isFresherLabOnly
                    ? 'Skills practiced in academic projects, coursework, or hands-on labs (0 yrs work experience).'
                    : 'Skills utilized in earlier projects, confirmed through previous work deliverables.'}
                </p>
              </div>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                {skills?.previousProjectSkills?.length || 0} Skills
              </span>
            </div>

            {(skills?.previousProjectSkills?.length || 0) === 0 ? (
              <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/30 px-4 py-5 text-center text-xs text-slate-500">
                No skills categorized yet — upload your resume to auto-extract or click{' '}
                <button
                  type="button"
                  onClick={() => setIsAddSkillModalOpen(true)}
                  className="font-semibold text-indigo-700 hover:underline cursor-pointer"
                >
                  + Add Skill
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skills?.previousProjectSkills?.map((sk: any) => (
                  <div key={sk._id} className="rounded-xl border border-indigo-100 bg-indigo-50/30 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{sk.skillName}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={isFresherLabOnly ? 'info' : sk.evidenceStrength}>
                          {isFresherLabOnly ? 'lab / coursework' : `${sk.evidenceStrength} evidence`}
                        </Badge>
                        <button onClick={() => handleDeleteSkill(sk._id)} className="text-slate-400 hover:text-rose-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {sk.yearsExperience === 0 ? 'Duration not specified' : `${sk.yearsExperience} yrs experience`}
                    </p>
                    {sk.responsibilityEvidence?.length > 0 && (
                      <div className="mt-2.5 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-indigo-100">
                        <span className="font-semibold text-indigo-700">Responsibility evidence:</span> "{sk.responsibilityEvidence[0]}"
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
            );
          })()}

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

            {(skills?.generalSkills?.length || 0) === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
                No skills categorized yet — upload your resume to auto-extract or click{' '}
                <button
                  type="button"
                  onClick={() => setIsAddSkillModalOpen(true)}
                  className="font-semibold text-slate-800 hover:underline cursor-pointer"
                >
                  + Add Skill
                </button>
              </div>
            ) : (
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
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Projects Timeline */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">
              Your project deliverables and responsibilities powering Workezzy intelligence.
            </p>
            <button
              onClick={() => setIsAddProjectModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
            >
              <Plus className="h-4 w-4" /> Add Project
            </button>
          </div>

          {(() => {
            // Group projects by Company so worked companies show one by one separately, with their projects listed clearly inside
            const companyGroups: Array<{ companyName: string; items: any[] }> = [];
            const normalizeComp = (name: string) =>
              (name || 'Independent / Project')
                .replace(/\b(private\s+limited|pvt\.?\s*ltd\.?|limited|ltd\.?|inc\.?|llc)\b/gi, '')
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            for (const proj of projects || []) {
              const rawComp = proj.clientOrCompany || 'Company not specified';
              const norm = normalizeComp(rawComp);
              const existing = companyGroups.find((g) => normalizeComp(g.companyName) === norm);
              if (existing) {
                existing.items.push(proj);
                if (rawComp.length > existing.companyName.length) {
                  existing.companyName = rawComp;
                }
              } else {
                companyGroups.push({ companyName: rawComp, items: [proj] });
              }
            }

            return companyGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-2.5 text-white">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm font-bold">{group.companyName}</span>
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold">
                    {group.items.length} Project{group.items.length > 1 ? 's' : ''}
                  </span>
                </div>

                {group.items.map((proj: any) => (
            <div key={proj._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              {/* 1. Company Worked & Duration FIRST */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">
                      {proj.clientOrCompany || 'Company not specified'}
                    </h4>
                    {proj.clientOrCompany?.toLowerCase().includes('academic') || proj.clientOrCompany?.toLowerCase().includes('lab') ? (
                      <Badge variant="info">Internship / Lab Project</Badge>
                    ) : proj.isCurrent ? (
                      <Badge variant="success">Current project</Badge>
                    ) : (
                      <Badge variant="neutral">{proj.endDate ? 'Completed' : 'Status not specified'}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {proj.role && <span className="font-semibold text-slate-800">{proj.role}</span>}
                    {proj.startDate && (
                      <>
                        {proj.role && <span>•</span>}
                        <span className="font-medium text-slate-700">
                          {new Date(proj.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}
                          {' – '}
                          {proj.endDate
                            ? new Date(proj.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
                            : proj.isCurrent ? 'Present' : 'Not specified'}
                        </span>
                      </>
                    )}
                    {proj.durationMonths > 0 && (
                      <>
                        <span>•</span>
                        <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                          {proj.durationMonths >= 12
                            ? `${proj.durationMonths} months (${Math.floor(proj.durationMonths / 12)} yr${Math.floor(proj.durationMonths / 12) > 1 ? 's' : ''}${proj.durationMonths % 12 > 0 ? ` ${proj.durationMonths % 12} mos` : ''})`
                            : `${proj.durationMonths} month${proj.durationMonths > 1 ? 's' : ''}`}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* 2. Responsibilities SECOND */}
              {Array.isArray(proj.responsibilities) && proj.responsibilities.length > 0 && (
                <div className="mt-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Responsibilities:</h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {proj.responsibilities.map((r: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 3. Project & Tech Stack THIRD */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Project:</h5>
                <p className="text-xs font-bold text-slate-900">{proj.projectName}</p>
                {proj.description && (
                  <p className="mt-1 text-xs text-slate-600">{proj.description}</p>
                )}
                {Array.isArray(proj.technologiesUsed) && proj.technologiesUsed.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {proj.technologiesUsed.map((t: string, idx: number) => (
                      <span key={idx} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
                ))}
              </div>
            ));
          })()}
        </div>
      )}

      {/* Tab 3: Internal Applications */}
      {activeTab === 'applications' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">Internal Workezzy Applications</h3>
          {applications.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-xs text-slate-500">
                No applications submitted yet. Activate Job Assist to have Workezzy automatically match and apply your authorized profile to suitable internal openings!
              </p>
              {!candidate?.hasActiveJobAssist && (
                <button
                  onClick={() => setIsJobAssistModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Activate Job Assist (₹200)
                </button>
              )}
            </div>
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
                Allows Workezzy to automatically submit your authorized profile to matching internal vacancies.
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Experience (Years):</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={editExperience}
                onChange={(e) => setEditExperience(parseFloat(e.target.value) || 0)}
                placeholder="e.g. 4.3"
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
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Salary (CTC in LPA):</label>
              <input
                type="number"
                step="0.1"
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
                step="0.1"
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
                step="0.1"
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
