import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  DollarSign,
  MessageSquareWarning,
  Play,
  Plus,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';

function formatInrFromPaise(paise?: number) {
  const inr = Math.round((paise || 0) / 100);
  return `₹${inr.toLocaleString('en-IN')}`;
}

export const AiChiefSalesPage: React.FC = () => {
  const [view, setView] = useState<'owner' | 'employee'>('owner');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [configData, setConfigData] = useState<any>(null);
  const [ownerDash, setOwnerDash] = useState<any>(null);
  const [empDash, setEmpDash] = useState<any>(null);

  // Onboarding form
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Staffing & SaaS');
  const [annualTargetInr, setAnnualTargetInr] = useState(10000000);
  const [salesStrategy, setSalesStrategy] = useState('Outbound + Partner channel growth');
  const [paymentRef, setPaymentRef] = useState('');

  // Target decomposition form
  const [targetUserId, setTargetUserId] = useState('');
  const [targetName, setTargetName] = useState('');
  const [targetRole, setTargetRole] = useState<'rep' | 'manager' | 'partner_mgr'>('rep');
  const [monthlyTargetInr, setMonthlyTargetInr] = useState(500000);
  const [dailyCallTarget, setDailyCallTarget] = useState(20);
  const [dailyMeetingTarget, setDailyMeetingTarget] = useState(3);

  // Lead form
  const [leadCustomer, setLeadCustomer] = useState('');
  const [leadCompany, setLeadCompany] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadValueInr, setLeadValueInr] = useState(250000);
  const [leadStage, setLeadStage] = useState('qualified');

  // Partner form
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerChannel, setPartnerChannel] = useState<'reseller' | 'referral' | 'oem' | 'consultant'>('referral');

  // Employee pulse response
  const [responseByQ, setResponseByQ] = useState<Record<string, { response: string; action: string; due: string }>>({});

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const cfg = await api.get('/ai-cso/config').then((r) => r.data);
      setConfigData(cfg);

      if (cfg.workspace?.subscriptionStatus === 'active') {
        if (view === 'owner') {
          try {
            const ownerData = await api.get('/ai-cso/dashboard/owner').then((r) => r.data);
            setOwnerDash(ownerData);
          } catch (ownerErr: any) {
            if (ownerErr?.response?.status === 403) {
              setView('employee');
              const empData = await api.get('/ai-cso/dashboard/employee').then((r) => r.data);
              setEmpDash(empData);
            } else {
              throw ownerErr;
            }
          }
        } else {
          const empData = await api.get('/ai-cso/dashboard/employee').then((r) => r.data);
          setEmpDash(empData);
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load AI Chief Sales Officer');
    } finally {
      setLoading(false);
    }
  }, [view]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/ai-cso/onboard', {
        companyName,
        industry,
        annualRevenueTargetPaise: Math.round(annualTargetInr * 100),
        salesStrategy,
      });
      setNotice('AI CSO workspace onboarded. Activate your paid subscription below to unlock operations.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to onboard workspace');
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    try {
      await api.post('/ai-cso/activate', { paymentReference: paymentRef });
      setNotice('AI Chief Sales Officer subscription activated.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to activate subscription');
    }
  };

  const handleAddTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/ai-cso/targets', {
        employeeUserId: targetUserId.trim(),
        name: targetName.trim(),
        role: targetRole,
        monthlyTargetPaise: Math.round(monthlyTargetInr * 100),
        dailyCallTarget,
        dailyMeetingTarget,
      });
      setTargetUserId('');
      setTargetName('');
      setNotice('Employee sales target saved.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save target');
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/ai-cso/leads', {
        customerName: leadCustomer.trim(),
        company: leadCompany.trim(),
        phone: leadPhone.trim(),
        valuePaise: Math.round(leadValueInr * 100),
        stage: leadStage,
      });
      setLeadCustomer('');
      setLeadCompany('');
      setLeadPhone('');
      setNotice('CRM lead created.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create lead');
    }
  };

  const handleLogFollowup = async (leadId: string, nextStage: string) => {
    setError(null);
    try {
      const res = await api.post(`/ai-cso/leads/${leadId}/followup`, {
        stage: nextStage,
        callsLogged: 1,
        notes: `Stage updated to ${nextStage}`,
      });
      if (res.data?.approvalRequired) {
        setNotice(res.data.message);
      } else {
        setNotice('Lead follow-up logged.');
      }
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to log follow-up');
    }
  };

  const handleRunPulse = async () => {
    setError(null);
    try {
      const res = await api.post('/ai-cso/pulse/run', {});
      setNotice(
        `Sales pulse complete: ${res.data.questionsGenerated} question(s) generated, ${res.data.escalationsTriggered} escalation(s), ${res.data.deduplicatedWithAiCeoCount} AI CEO deduplication(s).`
      );
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to run sales pulse');
    }
  };

  const handleRespondPulse = async (questionId: string) => {
    const entry = responseByQ[questionId];
    if (!entry?.response?.trim()) return;
    setError(null);
    try {
      await api.post('/ai-cso/pulse/respond', {
        questionId,
        employeeResponse: entry.response,
        correctiveAction: entry.action,
        commitmentDueAt: entry.due ? new Date(entry.due).toISOString() : undefined,
      });
      setNotice('Response & commitment recorded.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to submit response');
    }
  };

  const handleDecideApproval = async (approvalId: string, decision: 'approved' | 'rejected') => {
    setError(null);
    try {
      await api.post(`/ai-cso/approvals/${approvalId}/decide`, { decision });
      setNotice(`Approval request ${decision}.`);
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to decide approval');
    }
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/ai-cso/partners', {
        partnerName: partnerName.trim(),
        contactEmail: partnerEmail.trim(),
        channelType: partnerChannel,
      });
      setPartnerName('');
      setPartnerEmail('');
      setNotice('Partner channel added.');
      await loadData();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to add partner');
    }
  };

  const workspace = configData?.workspace;
  const isEntitled = workspace?.subscriptionStatus === 'active';

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <HireSmartSidebar />
      <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              <Bot className="h-3.5 w-3.5" /> AI Chief Sales Officer
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              AI Chief Sales Officer Workspace
            </h1>
            <p className="text-sm text-slate-600">
              Target decomposition, CRM follow-ups, persistent sales pulse, forecasting & human approval gates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView('owner')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                view === 'owner'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Owner / Manager View
            </button>
            <button
              type="button"
              onClick={() => setView('employee')}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                view === 'employee'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Employee View
            </button>
            <Link
              to="/agency/ai-ceo"
              className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              Open AI CEO
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading AI Chief Sales Officer...
          </div>
        ) : !workspace || !isEntitled ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleOnboard} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">1. Onboard AI CSO Workspace</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  placeholder="Acme Staffing Pvt Ltd"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Industry</label>
                  <input
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Annual Target (₹)</label>
                  <input
                    type="number"
                    value={annualTargetInr}
                    onChange={(e) => setAnnualTargetInr(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Sales Strategy</label>
                <textarea
                  value={salesStrategy}
                  onChange={(e) => setSalesStrategy(e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
              >
                Save Workspace Setup
              </button>
            </form>

            <form onSubmit={handleActivate} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-900">2. Activate Paid AI CSO Subscription</h2>
              <p className="text-xs text-slate-600">
                100% paid plan ({formatInrFromPaise(configData?.pricing?.monthlyPricePaise || 399900)} / month). Enter
                your payment reference after checkout to activate.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Reference</label>
                <input
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  required
                  placeholder="PAY_RAZOR_..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={!workspace}
                className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                Activate Paid Subscription
              </button>
            </form>
          </div>
        ) : view === 'owner' && ownerDash ? (
          <div className="space-y-6">
            {/* Top Status & KPI Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-bold text-slate-900">{ownerDash.workspace.companyName}</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                  Paid Active
                </span>
                {ownerDash.aiCeoActive && (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-semibold text-indigo-800">
                    AI CEO Co-Active (Deduplicated)
                  </span>
                )}
                {ownerDash.schedulerState && (
                  <span className="text-slate-500">
                    Pulse Runs: {ownerDash.schedulerState.totalRuns} · Restarts Recovered:{' '}
                    {ownerDash.schedulerState.recoveredAfterRestartCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleRunPulse}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" /> Run Sales Pulse Now
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <DollarSign className="h-4 w-4 text-amber-600" /> Annual Target
                </div>
                <p className="mt-1 text-2xl font-extrabold">
                  {formatInrFromPaise(ownerDash.forecast?.annualRevenueTargetPaise)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <TrendingUp className="h-4 w-4 text-emerald-600" /> Weighted Forecast
                </div>
                <p className="mt-1 text-2xl font-extrabold">
                  {formatInrFromPaise(ownerDash.forecast?.projectedTotalPaise)}
                </p>
                <p className="text-xs text-slate-500">
                  Attainment: {ownerDash.forecast?.attainmentPct}% ({ownerDash.forecast?.pacingStatus})
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Users className="h-4 w-4 text-indigo-600" /> Active Leads
                </div>
                <p className="mt-1 text-2xl font-extrabold">{ownerDash.leads?.length || 0}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <ShieldAlert className="h-4 w-4 text-rose-600" /> Pending Approvals
                </div>
                <p className="mt-1 text-2xl font-extrabold">
                  {(ownerDash.approvals || []).filter((a: any) => a.status === 'pending').length}
                </p>
              </div>
            </div>

            {/* Forecast & Recovery Plan */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-slate-900 mb-2">Recovery Plan & Recommended Actions</h2>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {(ownerDash.recoveryPlan?.recommendedActions || []).map((act: string) => (
                  <li key={act} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Target Decomposition + CRM Leads */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900">Target Decomposition</h2>
                <form onSubmit={handleAddTarget} className="grid grid-cols-2 gap-2.5">
                  <input
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    placeholder="Employee User ID"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                    placeholder="Rep Name"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value as any)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="rep">Sales Rep</option>
                    <option value="manager">Sales Manager</option>
                    <option value="partner_mgr">Partner Manager</option>
                  </select>
                  <input
                    type="number"
                    value={monthlyTargetInr}
                    onChange={(e) => setMonthlyTargetInr(Number(e.target.value))}
                    placeholder="Monthly Target (₹)"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={dailyCallTarget}
                    onChange={(e) => setDailyCallTarget(Number(e.target.value))}
                    placeholder="Daily Calls"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={dailyMeetingTarget}
                    onChange={(e) => setDailyMeetingTarget(Number(e.target.value))}
                    placeholder="Daily Meetings"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Assign Target
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs">
                  {(ownerDash.targets || []).map((t: any) => (
                    <div key={t._id} className="py-2 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">
                          {t.name} <span className="text-slate-500">({t.role})</span>
                        </p>
                        <p className="text-slate-500">
                          Calls: {t.callsToday}/{t.dailyCallTarget} · Meetings: {t.meetingsToday}/{t.dailyMeetingTarget}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-700">{formatInrFromPaise(t.achievedRevenuePaise)}</p>
                        <p className="text-slate-500">of {formatInrFromPaise(t.monthlyTargetPaise)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900">CRM Leads & Follow-ups</h2>
                <form onSubmit={handleAddLead} className="grid grid-cols-2 gap-2.5">
                  <input
                    value={leadCustomer}
                    onChange={(e) => setLeadCustomer(e.target.value)}
                    placeholder="Customer Name"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    value={leadCompany}
                    onChange={(e) => setLeadCompany(e.target.value)}
                    placeholder="Company"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    placeholder="Phone"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    type="number"
                    value={leadValueInr}
                    onChange={(e) => setLeadValueInr(Number(e.target.value))}
                    placeholder="Deal Value (₹)"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <select
                    value={leadStage}
                    onChange={(e) => setLeadStage(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Lead
                  </button>
                </form>

                <div className="divide-y divide-slate-100 text-xs max-h-64 overflow-y-auto">
                  {(ownerDash.leads || []).map((l: any) => (
                    <div key={l._id} className="py-2 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">
                          {l.customerName} · {l.company}
                        </p>
                        <p className="text-slate-500">
                          Stage: {l.stage} · {formatInrFromPaise(l.valuePaise)}
                        </p>
                      </div>
                      {l.stage !== 'won' && (
                        <button
                          type="button"
                          onClick={() => handleLogFollowup(l._id, 'won')}
                          className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                        >
                          Mark Won
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Human Approval Queue & Partner Channels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-amber-600" /> Human Approval Queue
                </h2>
                {(ownerDash.approvals || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No consequential action approvals pending.</p>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {ownerDash.approvals.map((a: any) => (
                      <div key={a._id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-slate-900">{a.summary}</p>
                          <p className="text-slate-500">
                            Gate: {a.actionType} · Status: {a.status}
                          </p>
                        </div>
                        {a.status === 'pending' && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDecideApproval(a._id, 'approved')}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDecideApproval(a._id, 'rejected')}
                              className="rounded-lg bg-rose-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900">Partner Channels</h2>
                <form onSubmit={handleAddPartner} className="grid grid-cols-3 gap-2">
                  <input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Partner Name"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <input
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    placeholder="Email"
                    required
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                  <select
                    value={partnerChannel}
                    onChange={(e) => setPartnerChannel(e.target.value as any)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    <option value="referral">Referral</option>
                    <option value="reseller">Reseller</option>
                    <option value="oem">OEM</option>
                    <option value="consultant">Consultant</option>
                  </select>
                  <button
                    type="submit"
                    className="col-span-3 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Add Partner Channel
                  </button>
                </form>
                <div className="divide-y divide-slate-100 text-xs">
                  {(ownerDash.partners || []).map((p: any) => (
                    <div key={p._id} className="py-2 flex items-center justify-between">
                      <span className="font-bold text-slate-900">{p.partnerName}</span>
                      <span className="text-slate-500">
                        {p.channelType} · {p.commissionPct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Employee View */
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-slate-900 mb-2">My Sales Target</h2>
              {empDash?.myTarget ? (
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Monthly Target</p>
                    <p className="font-bold">{formatInrFromPaise(empDash.myTarget.monthlyTargetPaise)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Achieved</p>
                    <p className="font-bold text-emerald-700">
                      {formatInrFromPaise(empDash.myTarget.achievedRevenuePaise)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Daily Calls</p>
                    <p className="font-bold">
                      {empDash.myTarget.callsToday} / {empDash.myTarget.dailyCallTarget}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">No sales target assigned yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquareWarning className="h-4 w-4 text-amber-600" /> Auto-Questioning Inbox
              </h2>
              {(empDash?.myQuestions || []).length === 0 ? (
                <p className="text-xs text-slate-500">No open AI CSO pulse questions.</p>
              ) : (
                <div className="space-y-3">
                  {empDash.myQuestions.map((q: any) => {
                    const entry = responseByQ[q._id] || { response: '', action: '', due: '' };
                    return (
                      <div key={q._id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{q.question}</span>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">
                            {q.commitmentStatus}
                            {q.escalatedToManager ? ' · Escalated' : ''}
                          </span>
                        </div>
                        {q.employeeResponse ? (
                          <p className="text-emerald-700">Your response: {q.employeeResponse}</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                            <input
                              value={entry.response}
                              onChange={(e) =>
                                setResponseByQ((prev) => ({
                                  ...prev,
                                  [q._id]: { ...entry, response: e.target.value },
                                }))
                              }
                              placeholder="Your explanation"
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                            />
                            <input
                              value={entry.action}
                              onChange={(e) =>
                                setResponseByQ((prev) => ({
                                  ...prev,
                                  [q._id]: { ...entry, action: e.target.value },
                                }))
                              }
                              placeholder="Corrective action"
                              className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                            />
                            <button
                              type="button"
                              onClick={() => handleRespondPulse(q._id)}
                              className="rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white cursor-pointer"
                            >
                              Submit Commitment
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
