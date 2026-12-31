import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  MessageSquare,
  PhoneCall,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { workPortalApi } from '../../api/workPortalApi';
import { AiChiefsSidebar } from '../../components/AiChiefsSidebar';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { useAuthStore } from '../../store/authStore';

type TabKey = 'my-work' | 'inbox' | 'leave' | 'lead-command' | 'org-setup';

export const MyWorkPortalPage: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<TabKey>('my-work');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const [context, setContext] = useState<any>(null);
  const [myWork, setMyWork] = useState<any>(null);
  const [threads, setThreads] = useState<any[]>([]);
  const [myLeaves, setMyLeaves] = useState<any[]>([]);
  const [morningBrief, setMorningBrief] = useState<any>(null);
  const [teamEvidence, setTeamEvidence] = useState<any>(null);
  const [coveragePlans, setCoveragePlans] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  // Forms
  const [workMode, setWorkMode] = useState<'office' | 'field' | 'remote' | 'shift'>('office');
  const [planNotes, setPlanNotes] = useState('');
  const [taskTitle, setTaskTitle] = useState('');

  // Activity Event Form
  const [evType, setEvType] = useState<'sales_call' | 'field_checkin' | 'domain_task' | 'collection_event'>('sales_call');
  const [evCustomer, setEvCustomer] = useState('');
  const [evCompany, setEvCompany] = useState('');
  const [evPhone, setEvPhone] = useState('');
  const [evOutcome, setEvOutcome] = useState('unique_connect');
  const [evStage, setEvStage] = useState('contacted');
  const [evResponse, setEvResponse] = useState('');
  const [evObjection, setEvObjection] = useState('');
  const [evCollectionStage, setEvCollectionStage] = useState('none');
  const [evValueInr, setEvValueInr] = useState('');
  const [evConsent, setEvConsent] = useState(false);
  const [evAddress, setEvAddress] = useState('');

  // EOD Form
  const [eodTomorrow, setEodTomorrow] = useState('');
  const [eodBlockers, setEodBlockers] = useState('');
  const [eodSupport, setEodSupport] = useState('');

  // Leave Form
  const [leaveTypeKey, setLeaveTypeKey] = useState('casual');
  const [leaveStart, setLeaveStart] = useState('');
  const [leaveEnd, setLeaveEnd] = useState('');
  const [leaveDuration, setLeaveDuration] = useState<'full_day' | 'first_half' | 'second_half'>('full_day');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveSensitive, setLeaveSensitive] = useState(false);

  // Thread Reply
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [commitmentText, setCommitmentText] = useState<Record<string, string>>({});

  // Org Setup Form
  const [industryPreset, setIndustryPreset] = useState('general');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [shiftStart, setShiftStart] = useState('09:30');
  const [shiftEnd, setShiftEnd] = useState('18:30');
  const [approvalLevels, setApprovalLevels] = useState<'1' | '2' | '3'>('2');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'employee' | 'lead' | 'manager' | 'hr' | 'admin'>('employee');
  const [invitePosition, setInvitePosition] = useState('Team Member');
  const [inviteIsSales, setInviteIsSales] = useState(false);
  const [inviteLead, setInviteLead] = useState('');
  const [inviteManager, setInviteManager] = useState('');
  const [createdInviteToken, setCreatedInviteToken] = useState<string | null>(null);
  const [coverageEdits, setCoverageEdits] = useState<Record<string, Record<string, string>>>({});

  const portalRole = context?.employee?.portalRole || 'employee';
  const isLeadOrAbove = ['owner', 'admin', 'hr', 'manager', 'lead'].includes(portalRole);
  const isAdminOrHr = ['owner', 'admin', 'hr'].includes(portalRole);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ctx, mw, th, lv, brief, emps] = await Promise.all([
        workPortalApi.getContext(),
        workPortalApi.getMyWork(),
        workPortalApi.listThreads(),
        workPortalApi.listMyLeaves(),
        workPortalApi.getMorningLeaveBrief(),
        workPortalApi.listEmployees(),
      ]);
      setContext(ctx);
      setMyWork(mw);
      setPlanNotes(mw?.morningPlan?.notes || '');
      setThreads(th.threads || []);
      setMyLeaves(lv.leaves || []);
      setMorningBrief(brief);
      setEmployees(emps.employees || []);

      if (ctx.orgConfig) {
        setIndustryPreset(ctx.orgConfig.industryPreset || 'general');
        setTimezone(ctx.orgConfig.timezone || 'Asia/Kolkata');
        setShiftStart(ctx.orgConfig.shiftStart || '09:30');
        setShiftEnd(ctx.orgConfig.shiftEnd || '18:30');
        setApprovalLevels(String(ctx.orgConfig.defaultLeaveApprovalChain?.length || 1) as any);
      }

      if (mw?.date) {
        setLeaveStart((prev) => prev || mw.date);
        setLeaveEnd((prev) => prev || mw.date);
      }

      const role = ctx?.employee?.portalRole || 'employee';
      if (['owner', 'admin', 'hr', 'manager', 'lead'].includes(role)) {
        const [ev, cov, rep] = await Promise.all([
          workPortalApi.getTeamEvidence(),
          workPortalApi.listCoveragePlans(),
          workPortalApi.listDailyReports(),
        ]);
        setTeamEvidence(ev);
        setCoveragePlans(cov.plans || []);
        setReports(rep.reports || []);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load My Work Portal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flash = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner(null), 5000);
  };

  const handleCheckIn = async () => {
    try {
      await workPortalApi.checkIn({ workMode });
      flash('Checked in for today.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Check-in failed.');
    }
  };

  const handleCheckOut = async () => {
    try {
      await workPortalApi.checkOut({});
      flash('Checked out for today.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Check-out failed.');
    }
  };

  const handleSaveMorningPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const savedTasks = Array.isArray(myWork?.morningPlan?.domainTasks) ? myWork.morningPlan.domainTasks : [];
      const nextTask = taskTitle.trim();
      const domainTasks = nextTask ? [...savedTasks, { id: crypto.randomUUID(), title: nextTask, completed: false }] : savedTasks;
      const savedPlan = myWork?.morningPlan || {};
      await workPortalApi.saveMorningPlan({
        notes: planNotes,
        domainTasks,
        plannedTargets: savedPlan.plannedTargets || {},
        plannedContacts: savedPlan.plannedContacts || [],
        plannedAppointments: savedPlan.plannedAppointments || [],
        expectedCollectionsPaise: savedPlan.expectedCollectionsPaise || 0,
        plannedFieldVisits: savedPlan.plannedFieldVisits || [],
      });
      setTaskTitle('');
      flash('Morning plan saved.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save morning plan.');
    }
  };

  const handleRecordActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload: Record<string, any> = {
        idempotencyKey: `ui-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        eventType: evType,
        customerName: evCustomer,
        companyName: evCompany,
        contactNumber: evPhone,
        outcome: evType === 'domain_task' ? 'task_completed' : evOutcome,
        stage: evType === 'domain_task' ? 'task_done' : evStage,
        response: evResponse,
        objections: evObjection.trim() ? [evObjection.trim()] : [],
        collectionStage: evCollectionStage,
        valuePaise: evValueInr ? Math.round(Number(evValueInr) * 100) : 0,
      };
      if (evType === 'field_checkin') {
        payload.fieldEvidence = {
          consentGiven: evConsent,
          lat: 12.9716,
          lng: 77.5946,
          addressLabel: evAddress || 'Consented Field Check-In',
        };
      }
      await workPortalApi.recordActivity(payload);
      setEvCustomer('');
      setEvCompany('');
      setEvPhone('');
      setEvResponse('');
      setEvObjection('');
      setEvValueInr('');
      flash('Activity event recorded canonically.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to record activity.');
    }
  };

  const handleSubmitEod = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await workPortalApi.submitEod({
        tomorrowPlan: eodTomorrow,
        blockerReasons: eodBlockers ? [eodBlockers] : [],
        supportNeeded: eodSupport,
      });
      flash('EOD report submitted & verified against logged events.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit EOD.');
    }
  };

  const handleRequestLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await workPortalApi.requestLeave({
        leaveTypeKey,
        startDate: leaveStart,
        endDate: leaveEnd,
        durationType: leaveDuration,
        reason: leaveReason,
        isSensitiveMedical: leaveSensitive,
      });
      setLeaveReason('');
      flash('Leave request submitted to approval chain.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Leave request failed.');
    }
  };

  const handleDecideLeave = async (id: string, decision: 'approved' | 'rejected') => {
    try {
      await workPortalApi.decideLeave(id, { decision });
      flash(`Leave ${decision}.`);
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Decision failed.');
    }
  };

  const handleCancelLeave = async (id: string) => {
    try {
      await workPortalApi.cancelLeave(id);
      flash('Leave cancelled.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Cancel failed.');
    }
  };

  const handleReplyThread = async (threadId: string, isHumanOverride = false) => {
    const msg = replyText[threadId]?.trim();
    if (!msg) return;
    try {
      await workPortalApi.replyThread(threadId, {
        message: msg,
        commitmentText: commitmentText[threadId]?.trim() || undefined,
        isHumanOverride,
      });
      setReplyText((prev) => ({ ...prev, [threadId]: '' }));
      setCommitmentText((prev) => ({ ...prev, [threadId]: '' }));
      flash('Reply sent.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Reply failed.');
    }
  };

  const handleSaveOrgConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const chain: any[] = [{ level: 1, approverRole: 'reporting_lead' }];
      if (approvalLevels === '2' || approvalLevels === '3') chain.push({ level: 2, approverRole: 'manager' });
      if (approvalLevels === '3') chain.push({ level: 3, approverRole: 'hr' });
      await workPortalApi.updateOrgConfig({
        industryPreset,
        timezone,
        shiftStart,
        shiftEnd,
        defaultLeaveApprovalChain: chain,
      });
      flash('Organization settings updated.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to update org settings.');
    }
  };

  const handleInviteEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatedInviteToken(null);
    try {
      const res = await workPortalApi.inviteEmployee({
        email: inviteEmail,
        fullName: inviteName,
        portalRole: inviteRole,
        positionTitle: invitePosition,
        isSalesRole: inviteIsSales,
        reportingLeadUserId: inviteLead || undefined,
        managerUserId: inviteManager || undefined,
      });
      setInviteEmail('');
      setInviteName('');
      setInviteLead('');
      setInviteManager('');
      if (res.inviteToken) setCreatedInviteToken(res.inviteToken);
      flash(res.integratedExistingUser ? 'Existing user integrated into Work Portal!' : 'Employee invitation created.');
      await loadAll();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invite failed.');
    }
  };

  const Sidebar = user?.productAccountType === 'ai_chiefs_only' ? AiChiefsSidebar : HireSmartSidebar;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5">
          <div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-violet-700" />
              <h1 className="text-xl font-bold text-slate-900">
                {context?.orgConfig?.companyName || 'Workezzy'} — My Work Portal
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Role: <span className="font-semibold uppercase text-violet-700">{portalRole}</span> • Industry:{' '}
              <span className="font-semibold">{context?.orgConfig?.industryPreset || 'general'}</span> • Date:{' '}
              <span>{myWork?.date || 'Today'}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Work mode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as any)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="office">Office</option>
              <option value="field">Field</option>
              <option value="remote">Remote</option>
              <option value="shift">Shift</option>
            </select>
            {!myWork?.attendance?.checkInAt ? (
              <button
                type="button"
                onClick={handleCheckIn}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 flex items-center gap-1.5"
              >
                <Clock className="h-3.5 w-3.5" /> Check In
              </button>
            ) : !myWork?.attendance?.checkOutAt ? (
              <button
                type="button"
                onClick={handleCheckOut}
                className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 flex items-center gap-1.5"
              >
                <Clock className="h-3.5 w-3.5" /> Check Out
              </button>
            ) : (
              <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700">
                Checked Out ({myWork.attendance.totalMinutes}m)
              </span>
            )}
          </div>
        </header>

        {banner && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {banner}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2">
          {(
            [
              { key: 'my-work', label: "Today's Work", icon: ClipboardList },
              { key: 'inbox', label: `AI Leadership Inbox (${threads.length})`, icon: MessageSquare },
              { key: 'leave', label: 'Leave & Calendar', icon: Calendar },
              ...(isLeadOrAbove ? [{ key: 'lead-command', label: 'Lead & Coverage Command', icon: Sparkles }] : []),
              ...(isAdminOrHr ? [{ key: 'org-setup', label: 'Org & Hierarchy', icon: Settings }] : []),
            ] as Array<{ key: TabKey; label: string; icon: any }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.key
                  ? 'bg-violet-700 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading Work Portal...
          </div>
        ) : (
          <>
            {activeTab === 'my-work' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Verified Metrics Summary */}
                <section className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Call Attempts / Tasks</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {(myWork?.verifiedMetrics?.attempts || 0) + (myWork?.verifiedMetrics?.domainTasksCompleted || 0)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Unique Connects</p>
                    <p className="text-2xl font-bold text-indigo-700 mt-1">
                      {myWork?.verifiedMetrics?.uniqueConnects || 0}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Field Check-Ins</p>
                    <p className="text-2xl font-bold text-emerald-700 mt-1">
                      {myWork?.verifiedMetrics?.fieldCheckIns || 0}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-slate-200 p-4">
                    <p className="text-xs text-slate-500">Verified Collections</p>
                    <p className="text-2xl font-bold text-violet-700 mt-1">
                      ₹{((myWork?.verifiedMetrics?.netVerifiedRevenuePaise || 0) / 100).toLocaleString('en-IN')}
                    </p>
                  </div>
                </section>

                {/* Morning Plan */}
                <form onSubmit={handleSaveMorningPlan} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">1. Morning Plan</h2>
                  {Array.isArray(myWork?.morningPlan?.domainTasks) && myWork.morningPlan.domainTasks.length > 0 && (
                    <ul aria-label="Saved morning tasks" className="space-y-1 rounded-xl bg-violet-50 px-3 py-2 text-sm text-slate-800">
                      {myWork.morningPlan.domainTasks.map((task: any, index: number) => (
                        <li key={task.id || index} className="break-words">{task.title}</li>
                      ))}
                    </ul>
                  )}
                  <input
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Add key task / visit / target for today"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <textarea
                    value={planNotes}
                    onChange={(e) => setPlanNotes(e.target.value)}
                    rows={2}
                    aria-label="Morning plan notes"
                    placeholder="Morning plan notes, expected collections, appointments..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800"
                  >
                    Save Morning Plan
                  </button>
                </form>

                {/* Log Canonical Activity Event */}
                <form onSubmit={handleRecordActivity} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <PhoneCall className="h-4 w-4 text-violet-700" /> 2. Log Work / Call / Field Check-In
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={evType}
                      onChange={(e) => setEvType(e.target.value as any)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="sales_call">Sales Call / Follow-up</option>
                      <option value="field_checkin">Field Visit Check-In</option>
                      <option value="domain_task">Domain / Ops Task</option>
                      <option value="collection_event">Collection / Booking</option>
                    </select>
                    <input
                      value={evCustomer}
                      onChange={(e) => setEvCustomer(e.target.value)}
                      required
                      placeholder="Customer / Task Subject *"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={evCompany}
                      onChange={(e) => setEvCompany(e.target.value)}
                      placeholder="Company / Site / Dept"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={evPhone}
                      onChange={(e) => setEvPhone(e.target.value)}
                      placeholder="Contact Number"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  {evType !== 'domain_task' && (
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={evOutcome}
                        onChange={(e) => setEvOutcome(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      >
                        <option value="attempt">Call Attempt</option>
                        <option value="unique_connect">Unique Connect</option>
                        <option value="qualified">Qualified Prospect</option>
                        <option value="demo_booked">Demo Booked</option>
                        <option value="demo_completed">Demo Completed</option>
                        <option value="converted">Converted / Won</option>
                        <option value="booked">Booked</option>
                        <option value="enrolled">Enrolled</option>
                      </select>
                      <select
                        value={evCollectionStage}
                        onChange={(e) => setEvCollectionStage(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      >
                        <option value="none">No Collection</option>
                        <option value="booked">Booked Value</option>
                        <option value="invoiced">Invoiced</option>
                      </select>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={evValueInr}
                      onChange={(e) => setEvValueInr(e.target.value)}
                      type="number"
                      min="0"
                      placeholder="Value (₹)"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={evObjection}
                      onChange={(e) => setEvObjection(e.target.value)}
                      placeholder="Objection (e.g. pricing)"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    value={evResponse}
                    onChange={(e) => setEvResponse(e.target.value)}
                    placeholder="Customer response / task outcome notes"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  {evType === 'field_checkin' && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                      <label className="flex items-center gap-2 text-xs font-medium text-amber-900">
                        <input
                          type="checkbox"
                          checked={evConsent}
                          onChange={(e) => setEvConsent(e.target.checked)}
                        />
                        <MapPin className="h-3.5 w-3.5" /> I consent to share my one-time check-in location
                      </label>
                      <input
                        value={evAddress}
                        onChange={(e) => setEvAddress(e.target.value)}
                        placeholder="Site / Client address label"
                        className="w-full rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Record Activity Event
                  </button>
                </form>

                {/* EOD Report */}
                <form onSubmit={handleSubmitEod} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 lg:col-span-2">
                  <h2 className="text-base font-bold text-slate-900">3. EOD Self-Report (Plan vs Verified Actual)</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      value={eodBlockers}
                      onChange={(e) => setEodBlockers(e.target.value)}
                      placeholder="Blockers faced today"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <input
                      value={eodSupport}
                      onChange={(e) => setEodSupport(e.target.value)}
                      placeholder="Support needed from lead"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <input
                      value={eodTomorrow}
                      onChange={(e) => setEodTomorrow(e.target.value)}
                      placeholder="Tomorrow's top plan"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Submit EOD Report
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'inbox' && (
              <div className="space-y-4">
                {threads.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                    No AI Leadership messages yet.
                  </div>
                ) : (
                  threads.map((t) => (
                    <div key={t._id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wide text-violet-700">
                          {t.sourceChef} • {t.topic} • {t.date}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {t.status}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {(t.messages || []).map((m: any) => (
                          <div
                            key={m.id}
                            className={`rounded-xl px-3 py-2 text-sm ${
                              m.senderType === 'employee'
                                ? 'bg-indigo-50 text-indigo-950 ml-6'
                                : 'bg-slate-50 text-slate-900 mr-6'
                            }`}
                          >
                            <span className="block text-[10px] font-bold uppercase text-slate-500 mb-0.5">
                              {m.senderType} {m.isOverride ? '(Human Override)' : ''}
                            </span>
                            {m.content}
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <input
                          value={replyText[t._id] || ''}
                          onChange={(e) => setReplyText((prev) => ({ ...prev, [t._id]: e.target.value }))}
                          placeholder="Reply with context or revised action..."
                          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                        <input
                          value={commitmentText[t._id] || ''}
                          onChange={(e) => setCommitmentText((prev) => ({ ...prev, [t._id]: e.target.value }))}
                          placeholder="Commitment (optional)"
                          className="sm:w-52 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleReplyThread(t._id, false)}
                          className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800 flex items-center gap-1"
                        >
                          <Send className="h-3.5 w-3.5" /> Reply
                        </button>
                        {isLeadOrAbove && (
                          <button
                            type="button"
                            onClick={() => handleReplyThread(t._id, true)}
                            className="rounded-xl bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                          >
                            Human Override
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'leave' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleRequestLeave} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">Request Leave</h2>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={leaveTypeKey}
                      onChange={(e) => setLeaveTypeKey(e.target.value)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      {(context?.orgConfig?.leaveTypes || []).map((lt: any) => (
                        <option key={lt.key} value={lt.key}>
                          {lt.name} (Bal: {context?.employee?.leaveBalances?.[lt.key] ?? lt.annualQuota})
                        </option>
                      ))}
                    </select>
                    <select
                      value={leaveDuration}
                      onChange={(e) => setLeaveDuration(e.target.value as any)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="full_day">Full Day</option>
                      <option value="first_half">First Half</option>
                      <option value="second_half">Second Half</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={leaveStart}
                      onChange={(e) => setLeaveStart(e.target.value)}
                      required
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      type="date"
                      value={leaveEnd}
                      onChange={(e) => setLeaveEnd(e.target.value)}
                      required
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <input
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={leaveSensitive}
                      onChange={(e) => setLeaveSensitive(e.target.checked)}
                    />
                    Protect sensitive medical details from peers & AI summaries
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800"
                  >
                    Submit Leave Request
                  </button>
                </form>

                {/* Morning Leave Brief & Pending Approvals */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">
                    Today's Availability ({morningBrief?.availableStaffCount || 0}/{morningBrief?.totalActiveStaff || 0})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Confirmed On Leave Today: {morningBrief?.onLeaveToday?.length || 0} • Pending Approvals for You:{' '}
                    {morningBrief?.myPendingApprovals?.length || 0}
                  </p>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {(morningBrief?.myPendingApprovals || []).map((req: any) => (
                      <div key={req._id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2">
                        <div className="text-xs">
                          <p className="font-semibold text-slate-900">
                            {req.employeeName} — {req.leaveTypeKey} ({req.startDate} to {req.endDate})
                          </p>
                          <p className="text-slate-500">
                            Step {req.currentStep}/{req.totalSteps} • {req.reason}
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDecideLeave(req._id, 'approved')}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDecideLeave(req._id, 'rejected')}
                            className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* My Leave History */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 lg:col-span-2">
                  <h2 className="text-base font-bold text-slate-900">My Leave Requests</h2>
                  <div className="space-y-2">
                    {myLeaves.map((l) => (
                      <div key={l._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 flex items-center justify-between">
                        <div className="text-xs">
                          <span className="font-semibold">{l.leaveTypeKey}</span> ({l.startDate} → {l.endDate}, {l.daysCount}d) —{' '}
                          <span className="uppercase font-bold text-violet-700">{l.status}</span> (Step {l.currentStep}/{l.totalSteps})
                        </div>
                        {['pending', 'approved'].includes(l.status) && (
                          <button
                            type="button"
                            onClick={() => handleCancelLeave(l._id)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'lead-command' && isLeadOrAbove && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await workPortalApi.runLeadershipPulse();
                      flash('Proactive AI Leadership pulse executed.');
                      await loadAll();
                    }}
                    className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Run Proactive AI Pulse
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await workPortalApi.runEveningReview();
                      flash('Previous-evening coverage review generated.');
                      await loadAll();
                    }}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Run Tomorrow Coverage Review
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await workPortalApi.generateDailyReports();
                      flash('AI CSO EOD & AI CEO Synthesis reports generated.');
                      await loadAll();
                    }}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Generate Daily EOD Reports
                  </button>
                </div>

                {/* Coverage Plans */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">Coverage & Handover Plans</h2>
                  {coveragePlans.map((p) => (
                    <div key={p._id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <div className="text-xs space-y-1">
                          <p className="font-bold text-slate-900">
                            {p.targetDate} ({p.planType}) — Coverage {p.availableStaffCount}/{p.totalStaffCount} ({p.coverageRatioPct}%)
                          </p>
                          <p className="text-slate-600">{p.revisedTargetNote}</p>
                        </div>
                        {!p.leadConfirmed ? (
                          <button
                            type="button"
                            onClick={async () => {
                              const edits = coverageEdits[p._id] || {};
                              const leadReassignments = Object.entries(edits)
                                .filter(([, toUid]) => Boolean(toUid))
                                .map(([leadId, reassignedToUserId]) => ({ leadId, reassignedToUserId }));
                              await workPortalApi.confirmCoveragePlan(
                                p._id,
                                leadReassignments.length > 0 ? { leadReassignments } : {}
                              );
                              flash('Coverage plan & reassignments confirmed.');
                              await loadAll();
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shrink-0"
                          >
                            Confirm Handover
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700">Confirmed</span>
                        )}
                      </div>
                      {(p.affectedLeads || []).length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-slate-100">
                          {p.affectedLeads.map((al: any) => (
                            <div key={String(al.leadId)} className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-slate-700">
                                Lead: <strong>{al.customerName}</strong> ({al.company})
                              </span>
                              {!p.leadConfirmed && (
                                <select
                                  aria-label={`Reassign ${al.customerName}`}
                                  value={coverageEdits[p._id]?.[String(al.leadId)] ?? String(al.suggestedToUserId || '')}
                                  onChange={(e) =>
                                    setCoverageEdits((prev) => ({
                                      ...prev,
                                      [p._id]: { ...(prev[p._id] || {}), [String(al.leadId)]: e.target.value },
                                    }))
                                  }
                                  className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                                >
                                  <option value="">Select teammate</option>
                                  {employees.map((emp) => (
                                    <option key={String(emp.userId)} value={String(emp.userId)}>
                                      {emp.fullName}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Team Evidence Drilldown */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="h-4 w-4" /> Team Evidence Drilldown
                  </h2>
                  <div className="space-y-2">
                    {(teamEvidence?.rows || []).map((r: any) => (
                      <div key={r.employee._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                        <p className="font-bold text-slate-900">
                          {r.employee.fullName} ({r.employee.portalRole})
                        </p>
                        <p className="text-slate-600 mt-0.5">
                          Attempts: {r.verifiedMetrics.attempts} • Unique Connects: {r.verifiedMetrics.uniqueConnects} • Domain Tasks:{' '}
                          {r.verifiedMetrics.domainTasksCompleted} • Verified Rev: ₹
                          {(r.verifiedMetrics.netVerifiedRevenuePaise / 100).toLocaleString('en-IN')}
                        </p>
                        {['owner', 'admin'].includes(portalRole) &&
                          (r.events || [])
                            .filter((ev: any) => ev.collectionStage === 'booked' || ev.collectionStage === 'invoiced')
                            .map((ev: any) => (
                              <div key={ev._id} className="mt-1.5 flex items-center justify-between bg-white rounded-lg border border-slate-200 px-2.5 py-1">
                                <span>
                                  {ev.customerName} ({ev.collectionStage}): ₹{((ev.valuePaise || 0) / 100).toLocaleString('en-IN')}
                                </span>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await workPortalApi.reconcileActivity(ev._id, {
                                      collectionStage: 'payment_verified',
                                      referenceNote: 'Verified in Work Portal',
                                    });
                                    flash('Payment verified and reconciled.');
                                    await loadAll();
                                  }}
                                  className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                                >
                                  Verify Payment
                                </button>
                              </div>
                            ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Daily Synthesis Reports */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">AI CSO EOD & AI CEO Synthesis Reports</h2>
                  {reports.map((rep) => (
                    <div key={rep._id} className="rounded-xl border border-slate-200 p-3 text-xs">
                      <p className="font-bold text-violet-800 uppercase">
                        {rep.reportType} — {rep.date}
                      </p>
                      <pre className="mt-1 text-[11px] text-slate-700 overflow-x-auto">
                        {JSON.stringify(rep.summary, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'org-setup' && isAdminOrHr && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form onSubmit={handleSaveOrgConfig} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">Organization & Leave Chain Config</h2>
                  <select
                    value={industryPreset}
                    onChange={(e) => setIndustryPreset(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="it">IT / Software</option>
                    <option value="mill">Paper / Textile / Spinning Mill</option>
                    <option value="shop">Shop / Retail</option>
                    <option value="construction">Construction & Site</option>
                    <option value="manufacturing">Manufacturing Plant</option>
                    <option value="recruiting">Recruiting Agency</option>
                    <option value="field_sales">Field Sales</option>
                    <option value="tele_sales">Tele-Sales</option>
                    <option value="education">Education / Student Counselling</option>
                    <option value="general">General Operations</option>
                  </select>
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="Timezone"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={shiftStart}
                      onChange={(e) => setShiftStart(e.target.value)}
                      placeholder="Shift Start"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                    <input
                      value={shiftEnd}
                      onChange={(e) => setShiftEnd(e.target.value)}
                      placeholder="Shift End"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <select
                    value={approvalLevels}
                    onChange={(e) => setApprovalLevels(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="1">1-Level Leave Approval (Lead)</option>
                    <option value="2">2-Level Leave Approval (Lead → Manager)</option>
                    <option value="3">3-Level Leave Approval (Lead → Manager → HR)</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Save Org Config
                  </button>
                </form>

                <form onSubmit={handleInviteEmployee} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-violet-700" /> Invite or Link Employee
                  </h2>
                  <input
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    required
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    required
                    placeholder="Work Email"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Employee role"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as any)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    >
                      <option value="employee">Employee</option>
                      <option value="lead">Reporting Lead</option>
                      <option value="manager">Manager</option>
                      <option value="hr">HR</option>
                      <option value="admin">Admin</option>
                    </select>
                    <input
                      value={invitePosition}
                      onChange={(e) => setInvitePosition(e.target.value)}
                      placeholder="Position Title"
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                  <label className="block text-xs font-semibold text-slate-700">Reporting lead
                    <select aria-label="Reporting lead" value={inviteLead} onChange={(e) => setInviteLead(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs">
                      <option value="">Use organization default</option>
                      {employees.filter((emp: any) => ['owner','admin','hr','manager','lead'].includes(emp.portalRole)).map((emp: any) => (
                        <option key={String(emp.userId)} value={String(emp.userId)}>{emp.fullName} ({emp.portalRole})</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs font-semibold text-slate-700">Reporting manager
                    <select aria-label="Reporting manager" value={inviteManager} onChange={(e) => setInviteManager(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs">
                      <option value="">Use organization default</option>
                      {employees.filter((emp: any) => ['owner','admin','hr','manager'].includes(emp.portalRole)).map((emp: any) => (
                        <option key={String(emp.userId)} value={String(emp.userId)}>{emp.fullName} ({emp.portalRole})</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={inviteIsSales}
                      onChange={(e) => setInviteIsSales(e.target.checked)}
                    />
                    Sales / Revenue-Carrying Role
                  </label>
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Send Work Portal Invite
                  </button>
                  {createdInviteToken && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2 text-[11px] font-mono break-all">
                      Invite Token: {createdInviteToken}
                    </div>
                  )}
                  <p className="text-xs text-slate-500">Active Employees: {employees.length}</p>
                </form>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
