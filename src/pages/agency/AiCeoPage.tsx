import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { workezzy3Api } from '../../api/workezzy3Api';
import { Brain, Target, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';

export const AiCeoPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState(12000000);
  const [achieved, setAchieved] = useState(2000000);
  const [avgFee, setAvgFee] = useState(100000);
  const [offerRate, setOfferRate] = useState(50);
  const [interviewRate, setInterviewRate] = useState(35);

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
    try {
      await workezzy3Api.saveAiCeoGoalPlan({
        annualRevenueTargetRupees: target,
        achievedRevenueRupees: achieved,
        averageFeePerPlacementRupees: avgFee,
        offerToPlacementRatePercent: offerRate,
        interviewToOfferRatePercent: interviewRate,
        approve,
      });
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save AI CEO goal plan.');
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <HireSmartSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <Brain className="h-6 w-6 text-indigo-600" />
            AI CEO — Agency Command &amp; Goal Planner
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Backward revenue-to-activity planning, Revenue Rescue, and supportive joining-risk check-ins. Owner-approved only.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target className="h-4 w-4 text-indigo-600" />
            Backward Goal Planner (Explicit Assumptions)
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
          {dashboard?.goalPlan && (
            <div className="rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900">
              <div className="font-semibold">{dashboard.goalPlan.formulaSummary}</div>
              <div className="mt-1 text-indigo-700">
                Status: {dashboard.goalPlan.approvedByOwner ? 'Owner Approved' : 'Draft Preview'}
              </div>
            </div>
          )}
        </section>

        {dashboard && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Daily Work Queue &amp; Check-Ins</h2>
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
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Revenue Rescue (Deduplicated)</h2>
              {(dashboard.revenueRescue || []).length === 0 && <p className="text-xs text-slate-400">No revenue-at-risk alerts.</p>}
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
