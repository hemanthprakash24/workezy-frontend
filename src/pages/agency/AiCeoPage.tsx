import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AiChiefsSidebar } from '../../components/AiChiefsSidebar';
import { ReferralCodeBox } from '../../components/ReferralCodeBox';
import { useAuthStore } from '../../store/authStore';
import { ExecutiveInsights } from '../../components/ExecutiveInsights';
import { workezzy3Api } from '../../api/workezzy3Api';
import { Brain, Target, CheckCircle2, AlertTriangle, ShieldAlert, MessageSquareWarning, Award } from 'lucide-react';

function computeLocalPlanPreview(
  annualTarget: number,
  achieved: number,
  avgFee: number,
  offerRate: number,
  interviewRate: number
) {
  const remainingRevenueRupees = Math.max(0, annualTarget - achieved);
  const safeAvgFee = Math.max(1, avgFee);
  const safeOfferRate = Math.min(100, Math.max(1, offerRate)) / 100;
  const safeInterviewRate = Math.min(100, Math.max(1, interviewRate)) / 100;
  const requiredPlacements = Math.ceil(remainingRevenueRupees / safeAvgFee);
  const requiredOffers = Math.ceil(requiredPlacements / safeOfferRate);
  const requiredInterviews = Math.ceil(requiredOffers / safeInterviewRate);
  const formulaSummary =
    `Remaining ₹${remainingRevenueRupees.toLocaleString('en-IN')} / ₹${safeAvgFee.toLocaleString('en-IN')} avg fee = ${requiredPlacements} placements; ` +
    `at ${offerRate}% offer-to-placement = ${requiredOffers} offers; ` +
    `at ${interviewRate}% interview-to-offer = ${requiredInterviews} interviews.`;

  return {
    remainingRevenueRupees,
    requiredPlacements,
    requiredOffers,
    requiredInterviews,
    formulaSummary,
    approvedByOwner: false,
  };
}

export const AiCeoPage: React.FC = () => {
  const {user}=useAuthStore();
  const independent=user?.productAccountType==='ai_chiefs_only';
  const [employee,setEmployee]=useState({fullName:'',email:'',department:'',roleTitle:''});
  const [rosterMsg,setRosterMsg]=useState('');
  const [dashboard, setDashboard] = useState<any>(null);
  const [previewPlan, setPreviewPlan] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState(12000000);
  const [achieved, setAchieved] = useState(2000000);
  const [avgFee, setAvgFee] = useState(100000);
  const [offerRate, setOfferRate] = useState(50);
  const [interviewRate, setInterviewRate] = useState(35);
  const [replyByStandupId, setReplyByStandupId] = useState<Record<string, string>>({});
  const [pulseSummary, setPulseSummary] = useState<any>(null);

  const load = async () => {
    setError(null);
    try {
      const data = await workezzy3Api.getAiCeoDashboard();
      setDashboard(data);
      if (data.goalPlan) {
        setTarget(data.goalPlan.annualRevenueTargetRupees);
        setAchieved(data.goalPlan.achievedRevenueRupees);
        setAvgFee(data.goalPlan.averageFeePerPlacementRupees);
        setOfferRate(data.goalPlan.offerToPlacementRatePercent);
        setInterviewRate(data.goalPlan.interviewToOfferRatePercent);
        setPreviewPlan(data.goalPlan);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'AI CEO is currently disabled or unavailable.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSavePlan = async (approve: boolean) => {
    setError(null);
    const localPreview = computeLocalPlanPreview(target, achieved, avgFee, offerRate, interviewRate);
    if (!approve) {
      setPreviewPlan(localPreview);
    }
    try {
      const res = await workezzy3Api.saveAiCeoGoalPlan({
        annualRevenueTargetRupees: target,
        achievedRevenueRupees: achieved,
        averageFeePerPlacementRupees: avgFee,
        offerToPlacementRatePercent: offerRate,
        interviewToOfferRatePercent: interviewRate,
        approve,
      });
      if (res?.goalPlan) {
        setPreviewPlan(res.goalPlan);
        setDashboard((prev: any) => ({ ...(prev || {}), goalPlan: res.goalPlan }));
      }
      if (approve) await load();
    } catch (err: any) {
      if (approve) {
        setError(err?.response?.data?.message || 'Could not save AI CEO goal plan.');
      }
    }
  };

  const handleReplyStandup = async (standupId: string) => {
    const text = (replyByStandupId[standupId] || '').trim();
    if (!text) return;
    try {
      await workezzy3Api.replyAiCeoStandup(standupId, text);
      setReplyByStandupId((p) => ({ ...p, [standupId]: '' }));
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save reply.');
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      await workezzy3Api.completeAiCeoCheckin(taskId, 'Completed by owner');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not complete check-in.');
    }
  };

  const handleRunDailyPulse = async () => {
    setError(null);
    try {
      const res = await workezzy3Api.runAiCeoDailyPulse();
      setPulseSummary(res);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not run AI CEO Daily Pulse.');
    }
  };

  const activePlan = previewPlan || dashboard?.goalPlan;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <AiChiefsSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
              <Brain className="h-6 w-6 text-indigo-600" />
              AI CEO — Executive Command &amp; Goal Planner
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Executive overview of yearly targets, company pulse, Revenue Rescue, and AI CEO daily standup reviews. Manage team roster, requirement allotments, and growth rules in{' '}
              {independent?<a href="#team-roster" className="text-indigo-600 font-semibold underline">Team roster</a>:<Link to="/agency/team-ops" className="text-indigo-600 font-semibold underline">Team Ops &amp; Targets</Link>}.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunDailyPulse}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shrink-0"
          >
            Run AI CEO Daily Pulse (Ask Missing EODs)
          </button>
        </div>

        {independent&&user?.role==='agency_admin'&&dashboard&&<section id="team-roster" className="rounded-2xl border border-violet-200 bg-white p-5 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">AI CEO team profiles</h2>
          <p className="text-sm text-slate-600">Add employee profiles to manage goals. Independent employee sign-in is not yet available.</p>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={async e=>{e.preventDefault();setRosterMsg('');try{await workezzy3Api.upsertAiCeoEmployee(employee);setEmployee({fullName:'',email:'',department:'',roleTitle:''});setRosterMsg('Employee profile saved.');await load();}catch(err:any){setRosterMsg(err?.response?.data?.message||'Unable to save employee profile.');}}}>
            {(['fullName','email','department','roleTitle'] as const).map(key=><label key={key} className="text-sm font-semibold text-slate-700">{{fullName:'Full name',email:'Work email',department:'Department',roleTitle:'Role title'}[key]}<input required type={key==='email'?'email':'text'} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" value={employee[key]} onChange={e=>setEmployee(p=>({...p,[key]:e.target.value}))}/></label>)}
            <button type="submit" className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-bold text-white">Save employee profile</button>
          </form><p role="status" className="text-sm text-slate-600">{rosterMsg}</p>
        </section>}
        {independent&&!dashboard&&error&&<div className="space-y-3"><ReferralCodeBox product="ai_chiefs" skuOrPlan="ai-ceo" /><Link to="/ai-chiefs?purchase=ai-ceo" className="inline-flex rounded-lg bg-violet-700 px-4 py-2 text-sm font-bold text-white">Review AI CEO subscription</Link></div>}
        {pulseSummary && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-950 space-y-1.5">
            <div className="font-bold">
              AI CEO Daily Pulse ({pulseSummary.date}): {pulseSummary.standupsSubmitted}/{pulseSummary.totalEmployees} EODs submitted · {pulseSummary.appreciationsCount} Appreciations · {pulseSummary.openQuestionsCount} Open Questions · {pulseSummary.missingStandupsCount} Missing Check-Ins
            </div>
            {(pulseSummary.generatedQuestions || []).map((q: any, i: number) => (
              <div key={i} className="text-indigo-900">• {q.question}</div>
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {dashboard && <ExecutiveInsights version={dashboard}/>}
        <div id="company-pulse" />
        {dashboard?.companyPulse && (
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Employees (Team Leads / IC)</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {dashboard.companyPulse.headcount}{' '}
                <span className="text-xs font-medium text-slate-500">
                  ({dashboard.companyPulse.teamHandlingCount ?? 0} Lead / {dashboard.companyPulse.icCount ?? 0} IC)
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Clients Handled</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {(dashboard.companyPulse.clientsHandled || []).length}
              </div>
            </div>
            {dashboard.companyPulse.totalMonthlyPayrollRupees !== null && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Monthly Payroll</div>
                <div className="text-xl font-bold text-slate-900 mt-1">
                  ₹{Number(dashboard.companyPulse.totalMonthlyPayrollRupees || 0).toLocaleString('en-IN')}
                </div>
              </div>
            )}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">BD/Mktg Leads Today</div>
              <div className="text-xl font-bold text-indigo-600 mt-1">{dashboard.companyPulse.totalLeadsBroughtToday}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">CV Submissions Today</div>
              <div className="text-xl font-bold text-emerald-600 mt-1">{dashboard.companyPulse.totalSubmissionsToday}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Pending EOD Check-Ins</div>
              <div className="text-xl font-bold text-amber-600 mt-1">{dashboard.companyPulse.missingStandupsCount}</div>
            </div>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target className="h-4 w-4 text-indigo-600" />
            Director Yearly Revenue Target &amp; Backward Goal Planner
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Annual Target (₹)</span>
              <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Achieved (₹)</span>
              <input type="number" value={achieved} onChange={(e) => setAchieved(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Avg Fee / Placement (₹)</span>
              <input type="number" value={avgFee} onChange={(e) => setAvgFee(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Offer → Placement (%)</span>
              <input type="number" value={offerRate} onChange={(e) => setOfferRate(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-slate-700">Interview → Offer (%)</span>
              <input type="number" value={interviewRate} onChange={(e) => setInterviewRate(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => handleSavePlan(false)} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Preview Plan
            </button>
            <button type="button" onClick={() => handleSavePlan(true)} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
              Approve &amp; Lock Targets
            </button>
          </div>
          {activePlan && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-950 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wide text-[11px] text-indigo-700">
                  {activePlan.approvedByOwner ? 'Approved & Locked Plan' : 'Plan Preview (Not Yet Locked)'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg bg-white p-2.5 border border-indigo-100">
                  <div className="text-slate-500">Remaining Revenue</div>
                  <div className="font-bold text-slate-900 text-sm">₹{Number(activePlan.remainingRevenueRupees || 0).toLocaleString('en-IN')}</div>
                </div>
                <div className="rounded-lg bg-white p-2.5 border border-indigo-100">
                  <div className="text-slate-500">Required Placements</div>
                  <div className="font-bold text-indigo-700 text-sm">{activePlan.requiredPlacements}</div>
                </div>
                <div className="rounded-lg bg-white p-2.5 border border-indigo-100">
                  <div className="text-slate-500">Required Offers</div>
                  <div className="font-bold text-indigo-700 text-sm">{activePlan.requiredOffers}</div>
                </div>
                <div className="rounded-lg bg-white p-2.5 border border-indigo-100">
                  <div className="text-slate-500">Required Interviews</div>
                  <div className="font-bold text-indigo-700 text-sm">{activePlan.requiredInterviews}</div>
                </div>
              </div>
              <div className="font-medium text-indigo-900">{activePlan.formulaSummary}</div>
            </div>
          )}
        </section>

        {dashboard && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">AI CEO Daily Standup &amp; ATS Reconciliation</h2>
              {(dashboard.standups || []).length === 0 && <p className="text-xs text-slate-400">No standups logged today yet.</p>}
              {(dashboard.standups || []).map((s: any) => (
                <div key={s._id} className={`rounded-xl border p-3 text-xs space-y-1.5 ${s.ceoFeedbackType === 'appreciation' ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
                  <div className="font-bold flex items-center gap-1.5 text-slate-900">
                    {s.ceoFeedbackType === 'appreciation' ? <Award className="h-4 w-4 text-emerald-600" /> : <MessageSquareWarning className="h-4 w-4 text-amber-600" />}
                    {s.employeeName} ({s.department}) · Lead: {s.reportingManagerName || 'Director'}
                  </div>
                  <div className="text-slate-700">{s.ceoMessage}</div>
                  {s.atsDiscrepancyCount !== 0 && (
                    <div className="rounded-lg bg-rose-100 border border-rose-200 px-2.5 py-1.5 text-rose-800">
                      <strong>ATS Mismatch:</strong> Claimed {s.submissionsCount} vs ATS {s.atsVerifiedSubmissionsCount ?? 0} (Diff: {s.atsDiscrepancyCount > 0 ? `+${s.atsDiscrepancyCount}` : s.atsDiscrepancyCount})
                      {s.atsDiscrepancyReason && <div className="mt-0.5">Reason: {s.atsDiscrepancyReason}</div>}
                    </div>
                  )}
                  {s.leadershipReply&&<div className="text-[11px] text-violet-900 bg-white/70 rounded p-1.5">Leadership reply: {s.leadershipReply}</div>}
                  {s.employeeReply ? (
                    <div className="text-[11px] text-slate-600 bg-white/70 rounded p-1.5">Reply: {s.employeeReply}</div>
                  ) : (s.ceoFeedbackType === 'question' || s.atsDiscrepancyCount !== 0) && (
                    <div className="flex gap-1.5 pt-1">
                      <input
                        value={replyByStandupId[s._id] || ''}
                        onChange={(e) => setReplyByStandupId((p) => ({ ...p, [s._id]: e.target.value }))}
                        placeholder="Explain difference / reply to lead..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px]"
                      />
                      <button type="button" onClick={() => handleReplyStandup(s._id)} className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Daily Work Queue &amp; Revenue Rescue</h2>
              {(dashboard.dailyTasks || []).map((t: any) => (
                <div key={t._id} className="rounded-xl border border-slate-200 p-3 text-xs flex items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-slate-800">{t.title}</div>
                    <div className="text-slate-500">Status: {t.status}</div>
                  </div>
                  {t.status === 'pending' && (
                    <button type="button" onClick={() => handleCompleteTask(t._id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-white font-semibold">
                      <CheckCircle2 className="h-3 w-3" /> Done
                    </button>
                  )}
                </div>
              ))}
              {(dashboard.revenueRescue || []).map((r: any) => (
                <div key={r.id} className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs">
                  <div className="font-semibold text-amber-900">{r.title}</div>
                  <div className="text-amber-800 mt-0.5">{r.evidence}</div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-indigo-600" />
                Supportive Joining-Risk Guidance
              </h2>
              <p className="text-[11px] text-slate-500">Advisory only — never auto-rejects any candidate.</p>
              {(dashboard.joiningRisks || []).length === 0 && <p className="text-xs text-slate-400">No active offer joining risks.</p>}
              {(dashboard.joiningRisks || []).map((j: any) => (
                <div key={j.pipelineId} className="rounded-xl border border-slate-200 p-3 text-xs">
                  <div className="font-semibold text-slate-800">Stage: {j.stage}</div>
                  <div className="text-slate-600 mt-0.5">{j.guidance}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
