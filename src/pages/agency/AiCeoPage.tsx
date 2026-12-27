import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { workezzy3Api } from '../../api/workezzy3Api';
import { Brain, Target, CheckCircle2, AlertTriangle, ShieldAlert, Users, MessageSquareWarning, Award } from 'lucide-react';

export const AiCeoPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState(12000000);
  const [achieved, setAchieved] = useState(2000000);
  const [avgFee, setAvgFee] = useState(100000);
  const [offerRate, setOfferRate] = useState(50);
  const [interviewRate, setInterviewRate] = useState(35);

  // Employee Directory form
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDept, setEmpDept] = useState('recruitment');
  const [empRole, setEmpRole] = useState('');
  const [empManager, setEmpManager] = useState('Founder / CEO');
  const [empSalary, setEmpSalary] = useState(40000);
  const [empMetric, setEmpMetric] = useState('CVs Submitted');
  const [empTarget, setEmpTarget] = useState(5);

  // Daily Standup form
  const [standupEmpId, setStandupEmpId] = useState('');
  const [standupSummary, setStandupSummary] = useState('');
  const [standupAchieved, setStandupAchieved] = useState(0);
  const [standupLeads, setStandupLeads] = useState(0);
  const [standupSubmissions, setStandupSubmissions] = useState(0);

  // Manager assignment form
  const [assignTitle, setAssignTitle] = useState('');
  const [assignEmpId, setAssignEmpId] = useState('');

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
      if (data.employees?.length > 0) {
        if (!standupEmpId) setStandupEmpId(data.employees[0]._id);
        if (!assignEmpId) setAssignEmpId(data.employees[0]._id);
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

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await workezzy3Api.upsertAiCeoEmployee({
        fullName: empName,
        email: empEmail,
        department: empDept,
        roleTitle: empRole,
        reportingManagerName: empManager,
        monthlySalaryRupees: empSalary,
        dailyTargetMetric: empMetric,
        dailyTargetCount: empTarget,
      });
      setEmpName('');
      setEmpEmail('');
      setEmpRole('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save employee.');
    }
  };

  const handleAssignWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignEmpId || !assignTitle.trim()) return;
    setError(null);
    try {
      await workezzy3Api.createAiCeoAssignment({
        managerName: 'Reporting Lead',
        assigneeEmployeeId: assignEmpId,
        assignmentTitle: assignTitle,
      });
      setAssignTitle('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not assign daily requirement.');
    }
  };

  const handleSubmitStandup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!standupEmpId || !standupSummary.trim()) return;
    setError(null);
    try {
      await workezzy3Api.submitAiCeoStandup({
        employeeId: standupEmpId,
        completedSummary: standupSummary,
        achievedCount: standupAchieved,
        leadsBroughtCount: standupLeads,
        submissionsCount: standupSubmissions,
      });
      setStandupSummary('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not submit daily standup.');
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
            AI CEO — Full Company Command &amp; Daily Monitoring
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Monitors yearly targets, all departments (Recruitment, BD/Sales, Marketing, CFO/Payroll, CTO), manager assignments, and daily EOD standups with automated praise &amp; accountability questions.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {dashboard?.companyPulse && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Total Employees</div>
              <div className="text-xl font-bold text-slate-900 mt-1">{dashboard.companyPulse.headcount}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="text-xs text-slate-500">Monthly Payroll</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                ₹{Number(dashboard.companyPulse.totalMonthlyPayrollRupees || 0).toLocaleString('en-IN')}
              </div>
            </div>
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
          {dashboard?.goalPlan && (
            <div className="rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900">
              <div className="font-semibold">{dashboard.goalPlan.formulaSummary}</div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddEmployee} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Users className="h-4 w-4 text-indigo-600" />
              Add Employee (Roles, Salary &amp; Daily Target)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input required value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="Full Name" className="rounded-xl border border-slate-200 px-3 py-2" />
              <input required type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} placeholder="Work Email" className="rounded-xl border border-slate-200 px-3 py-2" />
              <select value={empDept} onChange={(e) => setEmpDept(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2">
                <option value="recruitment">Recruitment</option>
                <option value="bd_sales">BD / Sales</option>
                <option value="marketing">Marketing</option>
                <option value="finance_cfo">Finance / CFO</option>
                <option value="tech_cto">Tech / CTO</option>
                <option value="leadership">Leadership</option>
                <option value="operations">Operations</option>
              </select>
              <input required value={empRole} onChange={(e) => setEmpRole(e.target.value)} placeholder="Role Title (e.g. BD Manager)" className="rounded-xl border border-slate-200 px-3 py-2" />
              <input value={empManager} onChange={(e) => setEmpManager(e.target.value)} placeholder="Reporting Manager" className="rounded-xl border border-slate-200 px-3 py-2" />
              <input type="number" value={empSalary} onChange={(e) => setEmpSalary(Number(e.target.value))} placeholder="Monthly Salary (₹)" className="rounded-xl border border-slate-200 px-3 py-2" />
              <input value={empMetric} onChange={(e) => setEmpMetric(e.target.value)} placeholder="Daily KPI (e.g. Leads)" className="rounded-xl border border-slate-200 px-3 py-2" />
              <input type="number" min={1} value={empTarget} onChange={(e) => setEmpTarget(Number(e.target.value))} placeholder="Daily Target Count" className="rounded-xl border border-slate-200 px-3 py-2" />
            </div>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
              Save Employee to AI CEO
            </button>
          </form>

          <div className="space-y-4">
            <form onSubmit={handleAssignWork} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <div className="text-sm font-bold text-slate-900">Manager / Lead Daily Requirement Assignment</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select value={assignEmpId} onChange={(e) => setAssignEmpId(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2">
                  <option value="">Select Employee</option>
                  {(dashboard?.employees || []).map((emp: any) => (
                    <option key={emp._id} value={emp._id}>{emp.fullName} ({emp.department})</option>
                  ))}
                </select>
                <input value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} placeholder="Requirement / Daily Task Assigned" className="rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800">
                Assign Daily Mandate
              </button>
            </form>

            <form onSubmit={handleSubmitStandup} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <div className="text-sm font-bold text-slate-900">Employee Daily EOD Status Update</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select value={standupEmpId} onChange={(e) => setStandupEmpId(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2">
                  <option value="">Select Employee</option>
                  {(dashboard?.employees || []).map((emp: any) => (
                    <option key={emp._id} value={emp._id}>{emp.fullName} ({emp.dailyTargetMetric}: {emp.dailyTargetCount})</option>
                  ))}
                </select>
                <input type="number" min={0} value={standupAchieved} onChange={(e) => setStandupAchieved(Number(e.target.value))} placeholder="Target Achieved Today" className="rounded-xl border border-slate-200 px-3 py-2" />
                <input type="number" min={0} value={standupLeads} onChange={(e) => setStandupLeads(Number(e.target.value))} placeholder="Leads Brought Today" className="rounded-xl border border-slate-200 px-3 py-2" />
                <input type="number" min={0} value={standupSubmissions} onChange={(e) => setStandupSubmissions(Number(e.target.value))} placeholder="CV Submissions Today" className="rounded-xl border border-slate-200 px-3 py-2" />
              </div>
              <input value={standupSummary} onChange={(e) => setStandupSummary(e.target.value)} placeholder="Today's work summary & blockers..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">
                Submit EOD &amp; Run AI CEO Review
              </button>
            </form>
          </div>
        </div>

        {dashboard && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">AI CEO Daily Standup Reviews</h2>
              {(dashboard.standups || []).length === 0 && <p className="text-xs text-slate-400">No standups logged today yet.</p>}
              {(dashboard.standups || []).map((s: any) => (
                <div key={s._id} className={`rounded-xl border p-3 text-xs space-y-1 ${s.ceoFeedbackType === 'appreciation' ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
                  <div className="font-bold flex items-center gap-1.5 text-slate-900">
                    {s.ceoFeedbackType === 'appreciation' ? <Award className="h-4 w-4 text-emerald-600" /> : <MessageSquareWarning className="h-4 w-4 text-amber-600" />}
                    {s.employeeName} ({s.department})
                  </div>
                  <div className="text-slate-700">{s.ceoMessage}</div>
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
