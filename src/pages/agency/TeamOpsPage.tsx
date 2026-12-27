import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { workezzy3Api } from '../../api/workezzy3Api';
import { useAuthStore } from '../../store/authStore';
import { Users, ClipboardList, Award, Megaphone, Sliders, AlertTriangle } from 'lucide-react';

const ALL_SIDEBAR_FEATURES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'my_growth', label: 'My Growth & Daily Hub' },
  { key: 'team_ops', label: 'Team Ops & Targets' },
  { key: 'requirements', label: 'Job Requirements' },
  { key: 'services', label: 'HireSmart Services' },
  { key: 'talent_search', label: 'Talent Search' },
  { key: 'screening', label: 'Application Screening' },
  { key: 'private_cvs', label: 'Private CV Screening' },
  { key: 'feasibility', label: 'Requirement Feasibility' },
  { key: 'free_jobs', label: 'Free Job Posting' },
  { key: 'pipeline', label: 'Hiring Pipeline' },
  { key: 'outcomes', label: 'Hiring Outcomes' },
  { key: 'client_dna', label: 'Client Hiring DNA' },
  { key: 'revenue', label: 'Revenue Intelligence' },
  { key: 'exchange', label: 'Workezzy Exchange' },
  { key: 'ai_ceo', label: 'AI CEO' },
  { key: 'clients', label: 'Clients' },
  { key: 'team', label: 'Team Management' },
  { key: 'billing', label: 'Credits & Billing' },
];

export const TeamOpsPage: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'agency_admin' || user?.role === 'super_admin';
  const [dashboard, setDashboard] = useState<any>(null);
  const [perms, setPerms] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // Add Employee form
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

  // Assignment form
  const [assignReqId, setAssignReqId] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [taggedEmpIds, setTaggedEmpIds] = useState<string[]>([]);
  const [taggedLeadIds, setTaggedLeadIds] = useState<string[]>([]);
  const [assignIcTarget, setAssignIcTarget] = useState(5);
  const [assignTeamTarget, setAssignTeamTarget] = useState(15);

  // Promotion rule form
  const [fromRole, setFromRole] = useState('Recruiter');
  const [nextLevelTitle, setNextLevelTitle] = useState('Senior Recruiter');
  const [minPositions, setMinPositions] = useState(6);
  const [minBilling, setMinBilling] = useState(600000);
  const [criteriaSummary, setCriteriaSummary] = useState('Close 6 positions and achieve ₹6,00,000 billing with consistent EOD compliance.');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annScope, setAnnScope] = useState<'all' | 'team_lead' | 'department'>('all');

  const load = async () => {
    setError(null);
    try {
      const [dash, permRes] = await Promise.all([
        workezzy3Api.getAiCeoDashboard(),
        workezzy3Api.getSidebarPermissions().catch(() => null),
      ]);
      setDashboard(dash);
      if (permRes) setPerms(permRes);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load Team Operations.');
    }
  };

  useEffect(() => {
    load();
  }, []);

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
        monthlySalaryRupees: isAdmin ? empSalary : 0,
      });
      setEmpName('');
      setEmpEmail('');
      setEmpRole('');
      setEmpResp('');
      setEmpClients('');
      setSavedMsg('Employee saved.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save employee.');
    }
  };

  const handleAssignWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!taggedLeadIds.length && !taggedEmpIds.length) || !assignTitle.trim()) return;
    setError(null);
    try {
      await workezzy3Api.createAiCeoAssignment({
        managerName: user?.email?.split('@')[0] || 'Reporting Lead',
        assigneeEmployeeId: taggedLeadIds[0] || taggedEmpIds[0],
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
      setSavedMsg('Requirement & targets assigned.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not assign requirement.');
    }
  };

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await workezzy3Api.upsertPromotionRule({
        fromRole,
        nextLevelTitle,
        minPositionsClosed: minPositions,
        minBillingRupees: minBilling,
        criteriaSummary,
      });
      setSavedMsg('Promotion rule saved.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not save promotion rule.');
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    try {
      await workezzy3Api.createAnnouncement({
        authorName: user?.email?.split('@')[0] || 'Leadership',
        authorRole: user?.role || 'Lead',
        targetScope: annScope,
        title: annTitle,
        message: annMessage,
      });
      setAnnTitle('');
      setAnnMessage('');
      setSavedMsg('Update posted to employees.');
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not post update.');
    }
  };

  const toggleSidebarFeature = async (roleKey: 'recruiterFeatures' | 'teamLeadFeatures', featureKey: string) => {
    if (!perms) return;
    const current: string[] = Array.isArray(perms[roleKey]) ? perms[roleKey] : [];
    const nextList = current.includes(featureKey)
      ? current.filter((k) => k !== featureKey)
      : [...current, featureKey];
    const nextPerms = { ...perms, [roleKey]: nextList };
    setPerms(nextPerms);
    await workezzy3Api.updateSidebarPermissions({
      recruiterFeatures: nextPerms.recruiterFeatures,
      teamLeadFeatures: nextPerms.teamLeadFeatures,
      userOverrides: nextPerms.userOverrides || {},
    });
    setSavedMsg('Left-panel visibility updated.');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <HireSmartSidebar />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <Users className="h-6 w-6 text-indigo-600" />
            Team Operations, Assignments &amp; Growth Rules
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            Dedicated workspace for team setup, requirement allotment, promotion criteria, leadership updates, and left-panel access control.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {savedMsg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800">{savedMsg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddEmployee} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <div className="text-sm font-bold text-slate-900">Add Team Member / Employee</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Full Name</span>
                <input required value={empName} onChange={(e) => setEmpName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Work Email</span>
                <input required type="email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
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
                <input required value={empRole} onChange={(e) => setEmpRole(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Reports To (Type Lead Name)</span>
                <input list="team-ops-managers" value={empManagerInput} onChange={(e) => handleManagerInputChange(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                <datalist id="team-ops-managers">
                  <option value="Director" />
                  {(dashboard?.employees || []).map((emp: any) => (
                    <option key={emp._id} value={emp.fullName} />
                  ))}
                </datalist>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Role Type</span>
                <select value={empType} onChange={(e) => setEmpType(e.target.value as 'ic' | 'team_lead')} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                  <option value="ic">Individual Contributor (IC)</option>
                  <option value="team_lead">Team Handling Lead / Manager</option>
                </select>
              </label>
              {isAdmin && (
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Current Monthly Salary (₹)</span>
                  <input type="number" min={0} value={empSalary} onChange={(e) => setEmpSalary(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
              )}
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Clients Handled</span>
                <input value={empClients} onChange={(e) => setEmpClients(e.target.value)} placeholder="Acme, FinCorp" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Key Responsibilities</span>
              <input value={empResp} onChange={(e) => setEmpResp(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white">Save Member</button>
          </form>

          <form onSubmit={handleAssignWork} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4 text-indigo-600" />
              Allot Requirement &amp; Daily Targets (Lead / Manager)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Active Job Requirement</span>
                <select
                  value={assignReqId}
                  onChange={(e) => {
                    setAssignReqId(e.target.value);
                    const found = (dashboard?.requirements || []).find((r: any) => r._id === e.target.value);
                    if (found && !assignTitle) setAssignTitle(found.title);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                >
                  <option value="">General Task</option>
                  {(dashboard?.requirements || []).map((req: any) => (
                    <option key={req._id} value={req._id}>{req.title}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Assignment Notes</span>
                <input value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">IC Daily Target</span>
                <input type="number" min={0} value={assignIcTarget} onChange={(e) => setAssignIcTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Team Daily Target (if Team Lead)</span>
                <input type="number" min={0} value={assignTeamTarget} onChange={(e) => setAssignTeamTarget(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
            </div>
            <div className="space-y-1">
              <span className="font-semibold text-slate-700">Tag Team Leads (Notifies Complete Team + JD)</span>
              <div className="flex flex-wrap gap-2">
                {(dashboard?.employees || [])
                  .filter((e: any) => e.isTeamHandling || e.contributorType === 'team_lead')
                  .map((lead: any) => (
                    <label key={lead._id} className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 cursor-pointer">
                      <input type="checkbox" checked={taggedLeadIds.includes(lead._id)} onChange={() => setTaggedLeadIds((p) => p.includes(lead._id) ? p.filter((x) => x !== lead._id) : [...p, lead._id])} />
                      <span>{lead.fullName}</span>
                    </label>
                  ))}
              </div>
            </div>
            <div className="space-y-1">
              <span className="font-semibold text-slate-700">Tag Individual Employees</span>
              <div className="flex flex-wrap gap-2">
                {(dashboard?.employees || []).map((emp: any) => (
                  <label key={emp._id} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 cursor-pointer">
                    <input type="checkbox" checked={taggedEmpIds.includes(emp._id)} onChange={() => setTaggedEmpIds((p) => p.includes(emp._id) ? p.filter((x) => x !== emp._id) : [...p, emp._id])} />
                    <span>{emp.fullName}</span>
                  </label>
                ))}
              </div>
            </div>
            <button type="submit" className="rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white">Allot Requirement</button>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isAdmin && (
            <form onSubmit={handleSaveRule} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
              <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Award className="h-4 w-4 text-emerald-600" />
                Company Promotion / Next-Level Criteria (Set by Head / Admin)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Current Role</span>
                  <input value={fromRole} onChange={(e) => setFromRole(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Next Level Title</span>
                  <input value={nextLevelTitle} onChange={(e) => setNextLevelTitle(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Min Positions Closed</span>
                  <input type="number" min={0} value={minPositions} onChange={(e) => setMinPositions(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700">Min Billing Required (₹)</span>
                  <input type="number" min={0} value={minBilling} onChange={(e) => setMinBilling(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-slate-700">Promotion Criteria Summary</span>
                <input value={criteriaSummary} onChange={(e) => setCriteriaSummary(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white">Save Next-Level Rule</button>
            </form>
          )}

          <form onSubmit={handlePostAnnouncement} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Megaphone className="h-4 w-4 text-indigo-600" />
              Post Leadership / Company Update
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Title</span>
                <input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="e.g. Q1 Incentive Booster" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-slate-700">Audience</span>
                <select value={annScope} onChange={(e) => setAnnScope(e.target.value as any)} className="w-full rounded-xl border border-slate-200 px-3 py-2">
                  <option value="all">All Employees</option>
                  <option value="team_lead">Specific Team Lead Group</option>
                  <option value="department">Department</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Message</span>
              <textarea rows={2} value={annMessage} onChange={(e) => setAnnMessage(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white">Publish Update</button>
          </form>
        </div>

        {isAdmin && perms && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-xs">
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-indigo-600" />
              Agency Admin — Left-Panel Feature Visibility Controls (For Recruiters / Employees)
            </div>
            <p className="text-slate-500">
              Select which left-panel features are visible to non-admin employees/recruiters. Billing, Revenue Intelligence, and AI CEO stay hidden unless enabled here.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
              {ALL_SIDEBAR_FEATURES.map((f) => (
                <label key={f.key} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(perms.recruiterFeatures || []).includes(f.key)}
                    onChange={() => toggleSidebarFeature('recruiterFeatures', f.key)}
                  />
                  <span>{f.label}</span>
                </label>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
