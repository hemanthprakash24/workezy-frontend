import React from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Layers,
  Award,
  Plus,
  Edit3,
  CheckCircle,
} from 'lucide-react';

interface CandidateResumeAnalyticsProps {
  candidate: any;
  skills: {
    currentProjectSkills?: any[];
    previousProjectSkills?: any[];
    generalSkills?: any[];
    all?: any[];
  };
  projects: any[];
  onOpenAddSkill: () => void;
  onOpenEditProfile: () => void;
  onConfirmProfile: () => void;
}

export const CandidateResumeAnalytics: React.FC<CandidateResumeAnalyticsProps> = ({
  candidate,
  skills,
  projects,
  onOpenAddSkill,
  onOpenEditProfile,
  onConfirmProfile,
}) => {
  const currentSkills = skills?.currentProjectSkills || [];
  const previousSkills = skills?.previousProjectSkills || [];
  const generalSkills = skills?.generalSkills || [];
  const allSkills = skills?.all || [];

  const totalSkills = allSkills.length;
  const verifiedSkillsCount = currentSkills.length + previousSkills.length;
  const strongCount = allSkills.filter((s) => s.evidenceStrength === 'strong').length;
  const partialCount = allSkills.filter((s) => s.evidenceStrength === 'partial').length;
  const isFresherLabOnly =
    (candidate?.totalExperienceYears || 0) === 0 &&
    projects.length > 0 &&
    projects.every(
      (p: any) =>
        p.clientOrCompany?.toLowerCase().includes('academic') ||
        p.clientOrCompany?.toLowerCase().includes('lab')
    );

  // Compute deterministic 0-100 Profile Evidence Score from real parsed fields
  // For freshers with completed Academic/Lab projects, treat those labs as Internship/Lab project credit.
  const effectiveActiveSkillsCount = isFresherLabOnly ? previousSkills.length : currentSkills.length;
  const activeOrLabPts = effectiveActiveSkillsCount > 0 ? Math.min(25, effectiveActiveSkillsCount * 6) : 0;
  const coverageRatio = totalSkills > 0 ? verifiedSkillsCount / totalSkills : 0;
  const coveragePts = Math.round(coverageRatio * 30); // up to 30 pts for backing General Skills with Project/Lab proof
  const projectPts = projects.length > 0 ? Math.min(15, projects.length * 5) : 0;
  const summaryPts = candidate?.summary && candidate.summary.trim().length > 20 ? 10 : 0;
  const educationPts = Array.isArray(candidate?.education) && candidate.education.length > 0 ? 10 : 0;
  const confirmPts = candidate?.isProfileConfirmed ? 10 : 0;
  const finalScore = Math.min(
    100,
    Math.max(0, activeOrLabPts + coveragePts + projectPts + summaryPts + educationPts + confirmPts)
  );
  const laggingPercent = Math.max(0, 100 - finalScore);

  const verifiedPct = totalSkills > 0 ? Math.round((verifiedSkillsCount / totalSkills) * 100) : 0;
  const unverifiedPct = totalSkills > 0 ? Math.max(0, 100 - verifiedPct) : 0;

  const readinessLabel =
    finalScore >= 75 ? 'High' : finalScore >= 50 ? 'Moderate' : 'Needs Evidence';

  // Semi-circle gauge SVG math (radius 54, arc length pi * 54 ≈ 169.6)
  const radius = 54;
  const arcLen = Math.PI * radius;
  const dashOffset = arcLen - (arcLen * finalScore) / 100;

  // Missing info checks with exact point-gap explanations
  const missingItems: Array<{ label: string; gapPts?: number; detail: string; action: () => void; cta: string }> = [];
  if (generalSkills.length > 0 && coveragePts < 30) {
    const coverageGap = 30 - coveragePts;
    missingItems.push({
      label: `Back ${generalSkills.length} General Skill${generalSkills.length > 1 ? 's' : ''} with Project Proof`,
      gapPts: coverageGap,
      detail: `${generalSkills.slice(0, 3).map((s) => s.skillName).join(', ')} lack project/lab proof (${unverifiedPct}% of skills unverified).`,
      action: onOpenAddSkill,
      cta: 'Add Evidence',
    });
  }
  if (!isFresherLabOnly && currentSkills.length === 0) {
    const activeGap = 25 - activeOrLabPts;
    missingItems.push({
      label: 'Add Current Project Skills',
      gapPts: activeGap,
      detail: `Recruiters filter heavily on active current-project execution (-${activeGap}% gap).`,
      action: onOpenAddSkill,
      cta: '+ Add Skill',
    });
  }
  if (summaryPts === 0) {
    missingItems.push({
      label: 'Complete Profile Summary & Notice Period',
      gapPts: 10,
      detail: 'Helps recruiters verify availability and role alignment (-10% gap).',
      action: onOpenEditProfile,
      cta: 'Edit Profile',
    });
  }
  if (confirmPts === 0) {
    missingItems.push({
      label: 'Confirm Your Parsed Profile',
      gapPts: 10,
      detail: 'Mark your extracted skills and projects as verified (-10% gap).',
      action: onConfirmProfile,
      cta: 'Confirm',
    });
  }

  const topVisualSkills = [...currentSkills, ...previousSkills, ...generalSkills].slice(0, 7);

  return (
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header + Semi-Circular Score Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
              <Sparkles className="h-3 w-3" /> Resume Intelligence Summary
            </span>
            <h2 className="mt-2.5 text-lg font-extrabold text-slate-900">
              Know What Your Resume Shows Recruiters
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Workezzy scores your profile by how strongly your skills are backed by real current and past project responsibilities.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-slate-200/80 text-[11px]">
            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-800">
              Strong Evidence: {strongCount}
            </span>
            <span className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 font-semibold text-indigo-800">
              Partial: {partialCount}
            </span>
            <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 font-semibold text-slate-700">
              {isFresherLabOnly ? 'Internship / Labs' : 'Projects'}: {projects.length}
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 p-5 sm:p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
          <div className="flex items-center gap-5">
            {/* Semi-circle SVG Gauge */}
            <div className="relative w-32 h-20 shrink-0 flex items-end justify-center">
              <svg viewBox="0 0 128 72" className="w-full h-full overflow-visible">
                <path
                  d="M 10 64 A 54 54 0 0 1 118 64"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M 10 64 A 54 54 0 0 1 118 64"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div className="absolute bottom-0 text-center">
                <div className="text-2xl font-extrabold leading-none">{finalScore}/100</div>
                <div className="text-[10px] text-white/80 font-medium mt-0.5">Evidence Score</div>
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-wider text-white/80 font-semibold">
                Profile Readiness
              </div>
              <div className="text-xl font-extrabold mt-0.5">
                {readinessLabel} ({finalScore}%)
              </div>
              <p className="text-xs text-white/90 mt-1 max-w-xs">
                {verifiedSkillsCount} of {totalSkills} skills backed by {isFresherLabOnly ? 'academic labs' : 'project experience'} for{' '}
                <span className="font-bold">{candidate?.currentTitle || 'your target role'}</span>.
                {laggingPercent > 0 && ` (${laggingPercent}% gap shown below)`}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white/15 backdrop-blur border border-white/25 px-4 py-3 text-xs space-y-1 min-w-[165px]">
            <div className="flex justify-between gap-3">
              <span className="text-white/80">Current Project</span>
              <span className="font-bold">{currentSkills.length} skills</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-white/80">{isFresherLabOnly ? 'Internship / Labs' : 'Past Projects'}</span>
              <span className="font-bold">{previousSkills.length} skills</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-white/80">General List</span>
              <span className="font-bold">{generalSkills.length} skills</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Graphical Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Skills Strength Bars */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> Skills Evidence Visualization
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">Top {topVisualSkills.length}</span>
          </div>

          {topVisualSkills.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Upload a resume or add skills to visualize your skill strengths.
            </p>
          ) : (
            <div className="space-y-3">
              {topVisualSkills.map((sk: any) => {
                const pct =
                  sk.evidenceStrength === 'strong'
                    ? 92
                    : sk.evidenceStrength === 'partial'
                    ? 72
                    : 40;
                const barColor =
                  sk.category === 'current_project'
                    ? 'bg-emerald-500'
                    : sk.category === 'previous_project'
                    ? 'bg-indigo-500'
                    : 'bg-slate-400';
                const badgeStyle =
                  sk.category === 'current_project'
                    ? 'bg-emerald-100 text-emerald-800'
                    : sk.category === 'previous_project'
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-slate-200 text-slate-700';
                const badgeText =
                  sk.category === 'current_project'
                    ? 'Strong'
                    : sk.category === 'previous_project'
                    ? (isFresherLabOnly ? 'Lab' : 'Verified')
                    : 'Weak';

                return (
                  <div key={sk._id || sk.skillName}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        {sk.skillName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-500">
                          {sk.yearsExperience ? `${sk.yearsExperience}y` : `${pct}%`}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeStyle}`}>
                          {badgeText}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Middle: Verified vs Unverified Chart + Readiness Rings */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-slate-50/40 p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mb-4">
              <Layers className="h-4 w-4 text-indigo-600" /> Evidence Coverage Overview
            </h3>

            {/* 2-Bar Comparison Chart */}
            <div className="grid grid-cols-2 gap-4 items-end h-32 px-4 pt-4 pb-2 rounded-xl bg-white border border-slate-200">
              <div className="flex flex-col items-center h-full justify-end">
                <span className="text-xs font-extrabold text-emerald-700 mb-1">{verifiedPct}%</span>
                <div
                  className="w-12 rounded-t-lg bg-gradient-to-t from-emerald-600 to-cyan-500 transition-all duration-500"
                  style={{ height: `${Math.max(12, verifiedPct)}%` }}
                />
                <span className="mt-1.5 text-[10px] font-semibold text-slate-600 text-center">
                  Project Proof
                </span>
              </div>
              <div className="flex flex-col items-center h-full justify-end">
                <span className="text-xs font-extrabold text-slate-600 mb-1">{unverifiedPct}%</span>
                <div
                  className="w-12 rounded-t-lg bg-slate-300 transition-all duration-500"
                  style={{ height: `${Math.max(12, unverifiedPct)}%` }}
                />
                <span className="mt-1.5 text-[10px] font-semibold text-slate-500 text-center">
                  Needs Proof
                </span>
              </div>
            </div>
          </div>

          {/* 3 Severity Rings */}
          <div className="mt-4 space-y-2.5">
            <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-emerald-500 font-extrabold text-emerald-700">
                  {currentSkills.length}
                </span>
                <span className="font-semibold text-slate-800">Current Project Verified</span>
              </div>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-indigo-500 font-extrabold text-indigo-700">
                  {previousSkills.length}
                </span>
                <span className="font-semibold text-slate-800">
                  {isFresherLabOnly ? 'Internship / Lab Project Verified' : 'Previous Project Verified'}
                </span>
              </div>
              <Award className="h-4 w-4 text-indigo-600" />
            </div>

            <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-amber-500 font-extrabold text-amber-700">
                  {generalSkills.length}
                </span>
                <span className="font-semibold text-slate-800">Unverified General Skills</span>
              </div>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </div>
          </div>
        </div>

        {/* Right: Recommended Improvements */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-slate-50/40 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Boost Your Match Score
              </h3>
              {laggingPercent > 0 && (
                <span className="rounded-full bg-amber-100 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  -{laggingPercent}% Gap
                </span>
              )}
            </div>
            {missingItems.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                <p className="font-bold">Profile Ready!</p>
                <p className="mt-1">
                  Your skills, project responsibilities, and profile summary are verified and ready for recruiter matching.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {missingItems.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">{item.label}</p>
                      {item.gapPts !== undefined && (
                        <span className="shrink-0 rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          -{item.gapPts}%
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.detail}</p>
                    <button
                      type="button"
                      onClick={item.action}
                      className="mt-2 inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                    >
                      {item.cta === '+ Add Skill' && <Plus className="h-3 w-3" />}
                      {item.cta === 'Edit Profile' && <Edit3 className="h-3 w-3" />}
                      {item.cta === 'Confirm' && <CheckCircle className="h-3 w-3" />}
                      {item.cta}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
