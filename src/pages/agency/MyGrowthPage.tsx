import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { workezzy3Api } from '../../api/workezzy3Api';
import { TrendingUp, ClipboardCheck, Award, Megaphone, AlertTriangle } from 'lucide-react';

export const MyGrowthPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [summary, setSummary] = useState('');
  const [achieved, setAchieved] = useState(0);
  const [leads, setLeads] = useState(0);
  const [submissions, setSubmissions] = useState(0);
  const [reason, setReason] = useState('');
  const [shareSuperior, setShareSuperior] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (empId?: string) => {
    setError(null);
    try {
      const res = await workezzy3Api.getMyGrowthDashboard(empId || selectedEmpId || undefined);
      setData(res);
      if (res.employee?._id && !selectedEmpId) setSelectedEmpId(res.employee._id);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load your growth dashboard.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmitEod = async (e: React.FormEvent) => {
    e.preventDefault();
    const empId = data?.employee?._id || selectedEmpId;
    if (!empId || !summary.trim()) return;
    try {
      await workezzy3Api.submitAiCeoStandup({
        employeeId: empId,
        completedSummary: summary,
        achievedCount: achieved,
        leadsBroughtCount: leads,
        submissionsCount: submissions,
        atsDiscrepancyReason: reason || undefined,
        visibleToSuperior: shareSuperior,
      });
      setSummary('');
      setReason('');
      await load(empId);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not submit daily EOD.');
    }
  };

  const emp = data?.employee;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <HireSmartSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-indigo-600" />
              My Growth, Targets &amp; Daily Hub
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Your positions closed, billing, incentives, next-level promotion progress, allotted JDs, and leadership updates.
            </p>
          </div>
          {(data?.employeesList || []).length > 1 && (
            <select
              value={selectedEmpId}
              onChange={(e) => {
                setSelectedEmpId(e.target.value);
                load(e.target.value);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              {data.employeesList.map((e: any) => (
                <option key={e._id} value={e._id}>{e.fullName} ({e.roleTitle})</option>
              ))}
            </select>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {emp && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Positions Closed (Y / Q / M Target)</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {emp.positionsClosedCount ?? 0}
                <span className="text-xs font-normal text-slate-500">
                  {' '}/ {emp.yearlyPositionsTarget ?? 12}Y · {emp.quarterlyPositionsTarget ?? 3}Q · {emp.monthlyPositionsTarget ?? 1}M
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Billing Achieved vs Yearly Target</div>
              <div className="text-xl font-bold text-indigo-600 mt-1">
                ₹{Number(emp.billingAchievedRupees || 0).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-slate-500">
                Y: ₹{Number(emp.yearlyBillingTargetRupees || 0).toLocaleString('en-IN')} · M: ₹{Number(emp.monthlyBillingTargetRupees || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Incentives Earned</div>
              <div className="text-xl font-bold text-emerald-600 mt-1">
                ₹{Number(emp.incentivesEarnedRupees || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Current Level &amp; Reporting Lead</div>
              <div className="text-base font-bold text-slate-900 mt-1">{emp.currentLevel || emp.roleTitle}</div>
              <div className="text-[11px] text-slate-500">Lead: {emp.reportingManagerName}</div>
            </div>
          </div>
        )}

        {data?.nextLevelProgress && (
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm space-y-2 text-xs">
            <div className="text-sm font-bold text-emerald-950 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-emerald-600" />
              Next-Level Promotion Progress → {data.nextLevelProgress.nextLevelTitle} ({data.nextLevelProgress.overallProgressPercent}%)
            </div>
            <p className="text-emerald-900">{data.nextLevelProgress.criteriaSummary}</p>
            <div className="w-full h-2.5 rounded-full bg-emerald-200 overflow-hidden">
              <div className="h-full bg-emerald-600" style={{ width: `${data.nextLevelProgress.overallProgressPercent}%` }} />
            </div>
            <div className="text-emerald-800">
              Positions: {data.nextLevelProgress.positionsProgressPercent}% (Min {data.nextLevelProgress.minPositionsClosed}) · Billing: {data.nextLevelProgress.billingProgressPercent}% (Min ₹{Number(data.nextLevelProgress.minBillingRupees).toLocaleString('en-IN')})
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ClipboardCheck className="h-4 w-4 text-indigo-600" />
              Allotted Requirements &amp; JDs
            </h2>
            {(data?.allottedRequirements || []).length === 0 && <p className="text-slate-400">No requirements allotted yet.</p>}
            {(data?.allottedRequirements || []).map((a: any) => (
              <div key={a._id} className="rounded-xl border border-slate-200 p-3 space-y-1">
                <div className="font-bold text-slate-900">{a.requirementTitle || a.assignmentTitle}</div>
                <div className="text-slate-500">From: {a.managerName} · Target: {a.targetCount}/day</div>
                {(a.requirementSkills || []).length > 0 && <div className="text-indigo-700">Skills: {a.requirementSkills.join(', ')}</div>}
                {a.requirementDescription && <p className="text-slate-600 line-clamp-3">{a.requirementDescription}</p>}
              </div>
            ))}
          </section>

          <form onSubmit={handleSubmitEod} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-900">My Daily EOD Status Update</h2>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Achieved</span>
                <input type="number" min={0} value={achieved} onChange={(e) => setAchieved(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Leads</span>
                <input type="number" min={0} value={leads} onChange={(e) => setLeads(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">CVs Claimed</span>
                <input type="number" min={0} value={submissions} onChange={(e) => setSubmissions(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-2.5 py-1.5" />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Daily Work Summary</span>
              <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">ATS Difference Reason (if any)</span>
              <input value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <label className="inline-flex items-center gap-2 text-slate-700">
              <input type="checkbox" checked={shareSuperior} onChange={(e) => setShareSuperior(e.target.checked)} />
              <span>Share with superior above lead</span>
            </label>
            <div>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Submit Today&apos;s EOD</button>
            </div>
            {data?.todayStandup && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-slate-700">
                <strong>Lead / AI CEO Feedback:</strong> {data.todayStandup.ceoMessage}
              </div>
            )}
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Megaphone className="h-4 w-4 text-indigo-600" />
              Company &amp; Leadership Updates
            </h2>
            {(data?.announcements || []).length === 0 && <p className="text-slate-400">No announcements yet.</p>}
            {(data?.announcements || []).map((a: any) => (
              <div key={a._id} className="rounded-xl border border-slate-200 p-3 space-y-1">
                <div className="font-bold text-slate-900">{a.title}</div>
                <div className="text-[11px] text-indigo-700">{a.authorName} ({a.authorRole})</div>
                <p className="text-slate-600">{a.message}</p>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
};
