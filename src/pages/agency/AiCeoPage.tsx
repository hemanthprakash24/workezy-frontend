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

  // Employee Directory form (Admin/Owner)
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empDept, setEmpDept] = useState('recruitment');
  const [empRole, setEmpRole] = useState('');
  const [empResp, setEmpResp] = useState('');
  const [empManagerInput, setEmpManagerInput] = useState('Director');
  const [empManagerId, setEmpManagerId] = useState('');
  const [empType, setEmpType] = useState<'ic' | 'team_lead'>('ic');
  const [empClients, setEmpClients] = useState('');
  const [empSalary, setEmpSalary] = useState(40000);

  // Manager / Lead Daily Requirement Assignment
  const [assignReqId, setAssignReqId] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignEmpId, setAssignEmpId] = useState('');
  const [taggedEmpIds, setTaggedEmpIds] = useState<string[]>([]);
  const [taggedLeadIds, setTaggedLeadIds] = useState<string[]>([]);
  const [assignIcTarget, setAssignIcTarget] = useState(5);
  const [assignTeamTarget, setAssignTeamTarget] = useState(15);

  // Employee Daily EOD Status Update
  const [standupEmpId, setStandupEmpId] = useState('');
  const [standupSummary, setStandupSummary] = useState('');
  const [standupAchieved, setStandupAchieved] = useState(0);
  const [standupLeads, setStandupLeads] = useState(0);
  const [standupSubmissions, setStandupSubmissions] = useState(0);
  const [standupDiscrepancyReason, setStandupDiscrepancyReason] = useState('');
  const [standupVisibleToSuperior, setStandupVisibleToSuperior] = useState(false);
  const [replyByStandupId, setReplyByStandupId] = useState<Record<string, string>>({});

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
      const res = await workezzy3Api.saveAiCeoGoalPlan({
        annualRevenueTargetRupees: target,
        achievedRevenueRupees: achieved,
        averageFeePerPlacementRupees: avgFee,
        offerToPlacementRatePercent: offerRate,
        interviewToOfferRatePercent: interviewRate,
        approve,
      });
      if (res?.goalPlan) {
        setDashboard((prev: any) => ({ ...(prev || {}), goalPlan: res.goalPlan }));
      }
      if (approve) await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save AI CEO goal plan.');
    }
  };

  const handleManagerInputChange = (val: string) => {
    setEmpManagerInput(val);
    const matched = (dashboard?.employees || []).find(
      (e: any) => e.fullName.toLowerCase() === val.trim().toLowerCase()
    );
    setEmpManagerId(matched ? matched._id : '');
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
        responsibilities: empResp,
        managerId: empManagerId || undefined,
        reportingManagerName: empManagerInput || 'Director',
        contributorType: empType,
        isTeamHandling: empType === 'team_lead',
        clientsHandled: empClients.split(',').map((s) => s.trim()).filter(Boolean),
        monthlySalaryRupees: empSalary,
      });
      setEmpName('');
      setEmpEmail('');
      setEmpRole('');
      setEmpResp('');
      setEmpClients('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save employee.');
    }
  };

  const toggleTaggedEmployee = (id: string) => {
    setTaggedEmpIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleTaggedLead = (id: string) => {
    setTaggedLeadIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAssignWork = async (e: React.FormEvent) => {
    e.preventDefault();
    const primaryId = taggedLeadIds[0] || taggedEmpIds[0] || assignEmpId;
    if (!primaryId || !assignTitle.trim()) return;
    setError(null);
    try {
      await workezzy3Api.createAiCeoAssignment({
        managerName: 'Reporting Lead',
        assigneeEmployeeId: primaryId,
        taggedEmployeeIds: taggedEmpIds,
        taggedTeamLeadIds: taggedLeadIds,
        requirementId: assignReqId || undefined,
        assignmentTitle: assignTitle,
        targetCount: assignIcTarget,
        teamTargetCount: assignTeamTarget,
      });
      setAssignTitle('');
      setTaggedEmpIds([]);
      setTaggedLeadIds([]);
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
        atsDiscrepancyReason: standupDiscrepancyReason || undefined,
        visibleToSuperior: standupVisibleToSuperior,
      });
      setStandupSummary('');
      setStandupDiscrepancyReason('');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not submit daily standup.');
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

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <HireSmartSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <Brain className="h-6 w-6 text-indigo-600" />
            AI CEO — Executive Command &amp; Goal Planner
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Executive view of yearly revenue targets, company pulse, Revenue Rescue, and AI CEO daily standup evaluations. Manage team roster, requirement allotments, promotion rules, and sidebar access in{' '}
            <a href="/agency/team-ops" className="text-indigo-600 font-semibold underline">Team Ops &amp; Targets</a>.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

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
              Add Employee (Admin Roster: Role, Reporting Lead &amp; Salary)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Full Name</span>
                <input required value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="e.g. Priya Sharma" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Work Email</span>
                <input required type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} placeholder="priya@company.com" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Department</span>
                <select value={empDept} onChange={(e) => setEmpDept(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                  <option value="recruitment">Recruitment</option>
                  <option value="bd_sales">BD / Sales</option>
                  <option value="marketing">Marketing</option>
                  <option value="finance_cfo">Finance / CFO</option>
                  <option value="tech_cto">Tech / CTO</option>
                  <option value="leadership">Leadership</option>
                  <option value="operations">Operations</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Role Title</span>
                <input required value={empRole} onChange={(e) => setEmpRole(e.target.value)} placeholder="e.g. Senior Recruiter / BD Lead" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Reports To (Type Lead Name to Select)</span>
                <input
                  list="ai-ceo-managers-list"
                  value={empManagerInput}
                  onChange={(e) => handleManagerInputChange(e.target.value)}
                  placeholder="Type reporting lead name..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
                <datalist id="ai-ceo-managers-list">
                  <option value="Director" />
                  {(dashboard?.employees || []).map((emp: any) => (
                    <option key={emp._id} value={emp.fullName} />
                  ))}
                </datalist>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Role Type (IC vs Team Handling)</span>
                <select value={empType} onChange={(e) => setEmpType(e.target.value as 'ic' | 'team_lead')} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                  <option value="ic">Individual Contributor (IC)</option>
                  <option value="team_lead">Team Handling Lead / Manager</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Current Monthly Salary (₹)</span>
                <input type="number" min={0} value={empSalary} onChange={(e) => setEmpSalary(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Clients Handled (Comma Separated)</span>
                <input value={empClients} onChange={(e) => setEmpClients(e.target.value)} placeholder="e.g. Acme, FinCorp" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Key Responsibilities</span>
              <input value={empResp} onChange={(e) => setEmpResp(e.target.value)} placeholder="Role responsibilities..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700">
              Save Employee to AI CEO
            </button>
          </form>

          <div className="space-y-4">
            <form onSubmit={handleAssignWork} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <div className="text-sm font-bold text-slate-900">Lead / Manager Requirement Assignment &amp; Daily Targets</div>
              <p className="text-[11px] text-slate-500">
                Reporting leads select an active Job Requirement, tag team members, and set daily IC &amp; team submission targets.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Active Job Requirement</span>
                  <select
                    value={assignReqId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setAssignReqId(id);
                      const found = (dashboard?.requirements || []).find((r: any) => r._id === id);
                      if (found && !assignTitle) setAssignTitle(found.title);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value="">General / Non-Requirement Task</option>
                    {(dashboard?.requirements || []).map((req: any) => (
                      <option key={req._id} value={req._id}>{req.title}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Assignment / Requirement Notes</span>
                  <input value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} placeholder="e.g. Source 5 Java profiles" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Individual Daily Target (IC)</span>
                  <input type="number" min={0} value={assignIcTarget} onChange={(e) => setAssignIcTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Complete Team Daily Target (if Team Lead)</span>
                  <input type="number" min={0} value={assignTeamTarget} onChange={(e) => setAssignTeamTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Tag Team Leads (Notifies Complete Team Under Lead + Shows JD)</span>
                <div className="flex flex-wrap gap-2">
                  {(dashboard?.employees || [])
                    .filter((emp: any) => emp.isTeamHandling || emp.contributorType === 'team_lead')
                    .map((lead: any) => (
                      <label key={lead._id} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 cursor-pointer text-indigo-900 font-medium">
                        <input
                          type="checkbox"
                          checked={taggedLeadIds.includes(lead._id)}
                          onChange={() => toggleTaggedLead(lead._id)}
                        />
                        <span>{lead.fullName} (Team Lead)</span>
                      </label>
                    ))}
                </div>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-slate-700">Tag Individual Employees</span>
                <div className="flex flex-wrap gap-2">
                  {(dashboard?.employees || []).map((emp: any) => (
                    <label key={emp._id} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={taggedEmpIds.includes(emp._id)}
                        onChange={() => toggleTaggedEmployee(emp._id)}
                      />
                      <span>{emp.fullName}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800">
                Assign Requirement &amp; Targets
              </button>
            </form>

            <form onSubmit={handleSubmitStandup} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <div className="text-sm font-bold text-slate-900">Employee Daily EOD Status Update (ATS Reconciled)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Employee</span>
                  <select value={standupEmpId} onChange={(e) => setStandupEmpId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                    <option value="">Select Employee</option>
                    {(dashboard?.employees || []).map((emp: any) => (
                      <option key={emp._id} value={emp._id}>{emp.fullName} (Reports to: {emp.reportingManagerName})</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Total Target Achieved Today</span>
                  <input type="number" min={0} value={standupAchieved} onChange={(e) => setStandupAchieved(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">BD / Marketing Leads Brought Today</span>
                  <input type="number" min={0} value={standupLeads} onChange={(e) => setStandupLeads(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">CV Submissions Claimed Today</span>
                  <input type="number" min={0} value={standupSubmissions} onChange={(e) => setStandupSubmissions(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Work Summary &amp; Blockers</span>
                <input value={standupSummary} onChange={(e) => setStandupSummary(e.target.value)} placeholder="Describe today's work and any blockers..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Reason if EOD Count Differs from Workezzy ATS (Optional)</span>
                <input value={standupDiscrepancyReason} onChange={(e) => setStandupDiscrepancyReason(e.target.value)} placeholder="e.g. 1 CV shared via client email, pending ATS upload" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="inline-flex items-center gap-2 text-slate-700">
                <input type="checkbox" checked={standupVisibleToSuperior} onChange={(e) => setStandupVisibleToSuperior(e.target.checked)} />
                <span>Also share EOD update with superior above reporting lead</span>
              </label>
              <div>
                <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">
                  Submit EOD &amp; Run AI CEO Review
                </button>
              </div>
            </form>
          </div>
        </div>

        {dashboard && (
          <div className="space-y-6">
            {(dashboard.assignments || []).length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Allotted Requirements &amp; JD Briefs (Visible to Tagged Leads &amp; Team)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {dashboard.assignments.map((a: any) => (
                    <div key={a._id} className="rounded-xl border border-slate-200 p-3.5 space-y-1.5 bg-slate-50/70">
                      <div className="font-bold text-slate-900">
                        {a.requirementTitle || a.assignmentTitle}
                      </div>
                      <div className="text-slate-600">
                        <strong>Assigned by:</strong> {a.managerName} · <strong>IC Target:</strong> {a.targetCount}/day
                        {a.teamTargetCount ? ` · Team Target: ${a.teamTargetCount}/day` : ''}
                      </div>
                      <div className="text-indigo-700">
                        <strong>Notified Team:</strong> {(a.taggedEmployeeNames || [a.assigneeName]).join(', ')}
                      </div>
                      {(a.requirementSkills || []).length > 0 && (
                        <div className="text-slate-700">
                          <strong>Key Skills:</strong> {a.requirementSkills.join(', ')}
                        </div>
                      )}
                      {a.requirementDescription && (
                        <p className="text-slate-600 line-clamp-3">{a.requirementDescription}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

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
          </div>
        )}
      </main>
    </div>
  );
};
