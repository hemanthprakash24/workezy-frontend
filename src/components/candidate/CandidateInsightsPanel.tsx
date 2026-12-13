import React from 'react';
import { CheckCircle, AlertCircle, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface CandidateInsightsPanelProps {
  candidate: any;
  skills: any[];
  projects: any[];
  onNavigateTab: (tab: any) => void;
  onConfirmProfile: () => void;
  onOpenEditProfile: () => void;
}

export function computeCandidateMetrics(candidate: any, skills: any[], projects: any[]) {
  const safeSkills = Array.isArray(skills) ? skills : [];
  const safeProjects = Array.isArray(projects) ? projects : [];

  const totalSkills = safeSkills.length;
  const evidencedSkills = safeSkills.filter(
    (s) => s.category === 'current_project' || s.category === 'previous_project' || s.evidenceStrength === 'strong' || s.evidenceStrength === 'partial'
  ).length;
  const skillEvidenceCoverage = totalSkills > 0 ? Math.round((evidencedSkills / totalSkills) * 100) : 0;

  // Resume Completeness: 5 core sections (Identity/Contact, Headline/Summary, Employment/Projects, Skills, Education)
  let completenessSections = 0;
  if (candidate?.fullName && (candidate?.email || candidate?.phone)) completenessSections++;
  if (candidate?.currentTitle || candidate?.summary) completenessSections++;
  if (safeProjects.length > 0 || (candidate?.resumeIntelligence?.entries || []).some((e: any) => e.employment)) completenessSections++;
  if (totalSkills > 0) completenessSections++;
  if (Array.isArray(candidate?.education) && candidate.education.length > 0) completenessSections++;
  const resumeCompleteness = Math.round((completenessSections / 5) * 100);

  // Extraction Quality: starts at 100, deducts for unresolved review items
  const reviewItems = Array.isArray(candidate?.resumeIntelligence?.review) ? candidate.resumeIntelligence.review : [];
  const criticalCount = reviewItems.filter((q: any) => q.severity === 'critical').length;
  const recommendedCount = reviewItems.filter((q: any) => q.severity === 'recommended').length;
  const extractionQuality = Math.max(40, 100 - criticalCount * 20 - recommendedCount * 10);

  // Profile Readiness: requires completeness + confirmation + zero critical blockers
  let readinessScore = Math.round(resumeCompleteness * 0.4 + skillEvidenceCoverage * 0.35 + (candidate?.isProfileConfirmed ? 25 : 0));
  if (criticalCount > 0) readinessScore = Math.min(readinessScore, 75);
  readinessScore = Math.min(100, Math.max(0, readinessScore));

  const recommendations: Array<{ label: string; actionLabel: string; targetTab: string }> = [];
  if (!candidate?.isProfileConfirmed) {
    recommendations.push({
      label: 'Confirm your parsed profile details to activate recruiter matching.',
      actionLabel: 'Review & Confirm',
      targetTab: 'insights',
    });
  }
  if (totalSkills > 0 && skillEvidenceCoverage < 60) {
    recommendations.push({
      label: `${totalSkills - evidencedSkills} skills are listed without project responsibilities. Link them to roles or projects.`,
      actionLabel: 'Inspect Skills',
      targetTab: 'skills',
    });
  }
  if (safeProjects.some((p) => !p.clientOrCompany)) {
    recommendations.push({
      label: 'Associate standalone projects with an employer or mark as personal/academic.',
      actionLabel: 'Review Projects',
      targetTab: 'projects',
    });
  }
  if (!Array.isArray(candidate?.education) || candidate.education.length === 0) {
    recommendations.push({
      label: 'Add your education details for degree-filtered requirements.',
      actionLabel: 'Edit Profile',
      targetTab: 'edit',
    });
  }

  return {
    resumeCompleteness,
    extractionQuality,
    skillEvidenceCoverage,
    profileReadiness: readinessScore,
    evidencedSkills,
    totalSkills,
    criticalCount,
    recommendedCount,
    reviewItems,
    recommendations,
  };
}

export const CandidateInsightsPanel: React.FC<CandidateInsightsPanelProps> = ({
  candidate,
  skills,
  projects,
  onNavigateTab,
  onConfirmProfile,
  onOpenEditProfile,
}) => {
  const m = computeCandidateMetrics(candidate, skills, projects);

  const bars = [
    {
      label: 'Resume Completeness',
      value: m.resumeCompleteness,
      hint: 'Sections present (contact, summary, work, skills, education)',
      color: 'bg-emerald-500',
    },
    {
      label: 'Extraction Quality',
      value: m.extractionQuality,
      hint: m.criticalCount + m.recommendedCount === 0 ? 'No unresolved audit flags' : `${m.criticalCount + m.recommendedCount} item(s) flagged for review`,
      color: 'bg-indigo-500',
    },
    {
      label: 'Skill Evidence Coverage',
      value: m.skillEvidenceCoverage,
      hint: `${m.evidencedSkills} of ${m.totalSkills} skills backed by responsibilities`,
      color: 'bg-teal-500',
    },
    {
      label: 'Profile Readiness',
      value: m.profileReadiness,
      hint: candidate?.isProfileConfirmed ? 'Confirmed for recruiter matching' : 'Awaiting candidate confirmation',
      color: 'bg-slate-800',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Resume Insights</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {m.profileReadiness}% Ready
          </span>
        </div>

        <div className="space-y-3.5">
          {bars.map((b) => (
            <div key={b.label}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-slate-800">{b.label}</span>
                <span className="font-bold text-slate-900">{b.value}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.value}%` }} />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{b.hint}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
          {candidate?.isProfileConfirmed ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-amber-500" />
          )}
          Profile Actions
        </h4>
        {m.recommendations.length === 0 ? (
          <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            Your profile is confirmed and well-evidenced for recruiter matching.
          </p>
        ) : (
          <div className="space-y-2.5">
            {m.recommendations.map((rec, i) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs text-slate-700 leading-relaxed">{rec.label}</p>
                <button
                  type="button"
                  onClick={() => (rec.targetTab === 'edit' ? onOpenEditProfile() : onNavigateTab(rec.targetTab))}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  {rec.actionLabel} <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        {!candidate?.isProfileConfirmed && (
          <button
            type="button"
            onClick={onConfirmProfile}
            disabled={m.totalSkills === 0 && projects.length === 0}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition"
          >
            <CheckCircle className="h-4 w-4" /> Review &amp; Confirm Profile
          </button>
        )}
      </div>
    </div>
  );
};
