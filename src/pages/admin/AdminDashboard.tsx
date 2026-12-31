import React, { useEffect, useState } from 'react';
import { ResumeQualityPanel } from '../../components/ResumeQualityPanel';
import { adminApi } from '../../api/adminApi';
import { academyApi } from '../../api/academyApi';
import { workezzy3Api } from '../../api/workezzy3Api';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { AuthModal } from '../../components/AuthModal';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Briefcase,
  Coins,
  Cpu,
  Layers,
  Settings,
  History,
  CheckCircle,
  Play,
  AlertCircle,
  Activity,
  Terminal,
  XCircle,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Receipt,
  FileText,
  DollarSign,
  RefreshCw,
  Check,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [metrics, setMetrics] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [agencies, setAgencies] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | 'metrics'
    | 'candidates'
    | 'requirements'
    | 'applications'
    | 'payments'
    | 'users'
    | 'agencies'
    | 'settings'
    | 'academy'
    | 'support_refunds'
    | 'logs'
  >('metrics');

  const [refundRequestsList, setRefundRequestsList] = useState<any[]>([]);
  const [supportTicketsList, setSupportTicketsList] = useState<any[]>([]);
  const [supportRefundsLoading, setSupportRefundsLoading] = useState(false);

  // Dedicated View 1: Candidates Oversight State
  const [candidatesList, setCandidatesList] = useState<any[]>([]);
  const [candidatesTotal, setCandidatesTotal] = useState(0);
  const [candidatesPage, setCandidatesPage] = useState(1);
  const [candidatesTotalPages, setCandidatesTotalPages] = useState(1);
  const [candidatesSearch, setCandidatesSearch] = useState('');
  const [candidatesConfirmedFilter, setCandidatesConfirmedFilter] = useState('all');
  const [candidatesJobAssistFilter, setCandidatesJobAssistFilter] = useState('all');
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [candidatesError, setCandidatesError] = useState<string | null>(null);

  // Dedicated View 2: Requirements Oversight State
  const [requirementsList, setRequirementsList] = useState<any[]>([]);
  const [requirementsTotal, setRequirementsTotal] = useState(0);
  const [requirementsPage, setRequirementsPage] = useState(1);
  const [requirementsTotalPages, setRequirementsTotalPages] = useState(1);
  const [requirementsSearch, setRequirementsSearch] = useState('');
  const [requirementsStatusFilter, setRequirementsStatusFilter] = useState('all');
  const [requirementsLoading, setRequirementsLoading] = useState(false);
  const [requirementsError, setRequirementsError] = useState<string | null>(null);

  // Dedicated View 3: Applications Oversight State
  const [applicationsList, setApplicationsList] = useState<any[]>([]);
  const [applicationsTotal, setApplicationsTotal] = useState(0);
  const [applicationsPage, setApplicationsPage] = useState(1);
  const [applicationsTotalPages, setApplicationsTotalPages] = useState(1);
  const [applicationsStatusFilter, setApplicationsStatusFilter] = useState('all');
  const [applicationsSourceFilter, setApplicationsSourceFilter] = useState('all');
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [applicationsError, setApplicationsError] = useState<string | null>(null);

  // Dedicated View 4: Financial Ledger & Payments Oversight State
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [paymentsTotal, setPaymentsTotal] = useState(0);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [paymentsTotalPages, setPaymentsTotalPages] = useState(1);
  const [paymentsStatusFilter, setPaymentsStatusFilter] = useState('all');
  const [paymentsItemTypeFilter, setPaymentsItemTypeFilter] = useState('all');
  const [paymentsSummary, setPaymentsSummary] = useState<any>(null);
  const [launchControls, setLaunchControls] = useState<any>(null);
  const [savingLaunchControls, setSavingLaunchControls] = useState(false);
  const [workezzy3Config, setWorkezzy3Config] = useState<any>(null);
  const [savingWorkezzy3, setSavingWorkezzy3] = useState(false);
  const [aiCeoRentals, setAiCeoRentals] = useState<any[]>([]);
  const [savingRentalId, setSavingRentalId] = useState<string | null>(null);
  const [academyOverview, setAcademyOverview] = useState<any>(null);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState<string | null>(null);

  // Live AI Subsystem State
  const [aiStatus, setAiStatus] = useState<any>(null);
  const [checkingAIHealth, setCheckingAIHealth] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<any>(null);
  const [runningAITest, setRunningAITest] = useState(false);

  // Dedicated Loaders
  const loadCandidates = async (page = 1) => {
    try {
      setCandidatesLoading(true);
      setCandidatesError(null);
      const params: any = { page, limit: 15 };
      if (candidatesSearch.trim()) params.search = candidatesSearch.trim();
      if (candidatesConfirmedFilter !== 'all') params.isConfirmed = candidatesConfirmedFilter === 'true';
      if (candidatesJobAssistFilter !== 'all') params.hasJobAssist = candidatesJobAssistFilter === 'true';

      const res = await adminApi.getCandidates(params);
      if (res.data.success) {
        setCandidatesList(res.data.candidates || []);
        setCandidatesTotal(res.data.total || 0);
        setCandidatesPage(res.data.page || 1);
        setCandidatesTotalPages(res.data.totalPages || 1);
      }
    } catch (err: any) {
      setCandidatesError(err.response?.data?.message || err.message || 'Failed to load candidates.');
    } finally {
      setCandidatesLoading(false);
    }
  };

  const loadRequirements = async (page = 1) => {
    try {
      setRequirementsLoading(true);
      setRequirementsError(null);
      const params: any = { page, limit: 15 };
      if (requirementsSearch.trim()) params.search = requirementsSearch.trim();
      if (requirementsStatusFilter !== 'all') params.status = requirementsStatusFilter;

      const res = await adminApi.getRequirements(params);
      if (res.data.success) {
        setRequirementsList(res.data.requirements || []);
        setRequirementsTotal(res.data.total || 0);
        setRequirementsPage(res.data.page || 1);
        setRequirementsTotalPages(res.data.totalPages || 1);
      }
    } catch (err: any) {
      setRequirementsError(err.response?.data?.message || err.message || 'Failed to load requirements.');
    } finally {
      setRequirementsLoading(false);
    }
  };

  const loadApplications = async (page = 1) => {
    try {
      setApplicationsLoading(true);
      setApplicationsError(null);
      const params: any = { page, limit: 15 };
      if (applicationsStatusFilter !== 'all') params.status = applicationsStatusFilter;
      if (applicationsSourceFilter !== 'all') params.source = applicationsSourceFilter;

      const res = await adminApi.getApplications(params);
      if (res.data.success) {
        setApplicationsList(res.data.applications || []);
        setApplicationsTotal(res.data.total || 0);
        setApplicationsPage(res.data.page || 1);
        setApplicationsTotalPages(res.data.totalPages || 1);
      }
    } catch (err: any) {
      setApplicationsError(err.response?.data?.message || err.message || 'Failed to load applications.');
    } finally {
      setApplicationsLoading(false);
    }
  };

  const loadPayments = async (page = 1) => {
    try {
      setPaymentsLoading(true);
      setPaymentsError(null);
      const params: any = { page, limit: 15 };
      if (paymentsStatusFilter !== 'all') params.status = paymentsStatusFilter;
      if (paymentsItemTypeFilter !== 'all') params.itemType = paymentsItemTypeFilter;

      const res = await adminApi.getPayments(params);
      if (res.data.success) {
        setPaymentsList(res.data.payments || []);
        setPaymentsTotal(res.data.total || 0);
        setPaymentsPage(res.data.page || 1);
        setPaymentsTotalPages(res.data.totalPages || 1);
        setPaymentsSummary(res.data.revenueSummary || res.data.summary || null);
      }
    } catch (err: any) {
      setPaymentsError(err.response?.data?.message || err.message || 'Failed to load payments.');
    } finally {
      setPaymentsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'candidates') loadCandidates(1);
    if (activeTab === 'requirements') loadRequirements(1);
    if (activeTab === 'applications') loadApplications(1);
    if (activeTab === 'payments') loadPayments(1);
    if (activeTab === 'academy') {
      academyApi.getAdminOverview().then((res) => setAcademyOverview(res.data)).catch(() => undefined);
    }
    if (activeTab === 'support_refunds') {
      setSupportRefundsLoading(true);
      Promise.all([adminApi.getRefundRequests(), adminApi.getSupportTickets()])
        .then(([refRes, supRes]) => {
          setRefundRequestsList(refRes.data?.refundRequests || []);
          setSupportTicketsList(supRes.data?.tickets || []);
        })
        .catch(() => undefined)
        .finally(() => setSupportRefundsLoading(false));
    }
  }, [activeTab]);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [metRes, setRes, usrRes, agRes, logRes] = await Promise.all([
        adminApi.getOverviewMetrics(),
        adminApi.getPricingSettings(),
        adminApi.getUsers(),
        adminApi.getAgencies(),
        adminApi.getAuditLogs(),
      ]);

      if (metRes.data.success) setMetrics(metRes.data.metrics);
      if (setRes.data.success) setSettings(setRes.data.settings);
      if (usrRes.data.success) setUsers(usrRes.data.users);
      if (agRes.data.success) setAgencies(agRes.data.agencies);
      if (logRes.data.success) setAuditLogs(logRes.data.logs);
    } catch (err) {
      console.error('Super Admin load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await adminApi.updatePricingSettings(settings);
      if (res.data.success) {
        alert(res.data.message);
        loadAll();
      }
    } catch (err: any) {
      alert(`Settings update error: ${err.message}`);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await adminApi.updateUserStatus(userId, nextStatus);
      loadAll();
    } catch (err: any) {
      alert(`Error updating user status: ${err.message}`);
    }
  };

  const handleTriggerJobAssist = async () => {
    try {
      const res = await adminApi.triggerJobAssistCycle();
      if (res.data.success) {
        alert(`Job Assist cycle executed! Processed ${res.data.candidatesProcessed} candidates, submitted ${res.data.newApplicationsSubmitted} new applications.`);
        loadAll();
      }
    } catch (err: any) {
      alert(`Job Assist batch trigger error: ${err.message}`);
    }
  };

  const checkAIHealth = async () => {
    try {
      setCheckingAIHealth(true);
      const res = await adminApi.getAIStatus();
      if (res.data.success) {
        setAiStatus(res.data);
      }
    } catch (err: any) {
      alert(`AI Health Check failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setCheckingAIHealth(false);
    }
  };

  const runAITest = async () => {
    try {
      setRunningAITest(true);
      setAiTestResult(null);
      const res = await adminApi.testAIProvider({
        provider: settings?.aiProvider || 'ollama',
        model: settings?.activeAIModel || 'qwen2.5:3b',
        baseUrl: settings?.ollamaBaseUrl || 'http://127.0.0.1:11434',
        timeoutMs: settings?.ollamaTimeoutMs || 30000,
      });
      if (res.data.success) {
        setAiTestResult(res.data);
      }
    } catch (err: any) {
      alert(`AI Test failed: ${err.response?.data?.message || err.message}`);
    } finally {
      setRunningAITest(false);
    }
  };

  if (loading) {
    return (
      <GlobalLoadingModal
        isOpen={true}
        title="Loading Control Console..."
        context="default"
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-black text-slate-900">Workezzy Super Admin Portal</h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Central business configuration, pricing rules, AI provider orchestration & platform audit trails.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleTriggerJobAssist}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-emerald-700 hover:to-teal-700 transition"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Trigger Job Assist Auto-Apply Cycle
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 space-x-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('metrics')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'metrics' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Executive Metrics
        </button>
        <a href="/admin/cybershield" className="pb-3 text-sm font-bold whitespace-nowrap text-purple-700 hover:underline">Cyber THaD</a>
        <a href="/admin/growth" className="pb-3 text-sm font-bold whitespace-nowrap text-purple-700 hover:underline">
          Growth Command Centre
        </a>
        <a href="/admin/partners" className="pb-3 text-sm font-bold whitespace-nowrap text-purple-700 hover:underline">
          Partners &amp; Commissions
        </a>
        <button
          onClick={() => setActiveTab('candidates')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'candidates' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Candidates ({candidatesTotal || 0})
        </button>
        <button
          onClick={() => setActiveTab('requirements')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'requirements' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Requirements ({requirementsTotal || 0})
        </button>
        <button
          onClick={() => setActiveTab('applications')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'applications' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Applications ({applicationsTotal || 0})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'payments' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Financial Ledger ({paymentsTotal || 0})
        </button>
        <button
          onClick={() => setActiveTab('agencies')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'agencies' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Agencies ({agencies.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'users' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'settings' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Pricing & AI Config
        </button>
        <button
          onClick={() => setActiveTab('academy')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'academy' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Academy
        </button>
        <button
          onClick={() => setActiveTab('support_refunds')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'support_refunds' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Support &amp; Refunds
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'logs' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* Tab 1: Executive Metrics */}
      {activeTab === 'metrics' && (
        <div className="space-y-6">
          {metrics?.resumeMetrics === null && <p role="status">Resume quality history is temporarily unavailable.</p>}
          {metrics?.resumeMetrics && <ResumeQualityPanel data={metrics.resumeMetrics} />}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Candidates</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.totalCandidates || 0}</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.activeJobAssistSubscriptions || 0} active Job Assist members</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Agencies</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.totalAgencies || 0}</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.payingAgenciesCount || 0} paying recruiters • {metrics?.activeCandidates || 0} active candidates (30d)</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Requirements</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.activeRequirements || 0}</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.totalProfileReveals || 0} candidate profiles revealed</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Cash Collections (Excl. Wallet Debits)</span>
              <p className="text-3xl font-black text-emerald-600 mt-2">₹{(metrics?.totalCashCollectedRupees ?? metrics?.totalEstimatedRevenueRupees ?? 0).toLocaleString()}</p>
              <p className="text-xs text-slate-500 mt-1">GST: ₹{(metrics?.totalGstCollectedRupees || 0).toLocaleString()} • Refunds: ₹{(metrics?.refundedRupees || 0).toLocaleString()}</p>
            </div>
          </div>

          {/* Commercial Financial & Sales Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Commercial Ledger, Wallet Liabilities &amp; Sales Velocity</h3>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 font-semibold">Daily Sales</span>
                <p className="text-base font-black text-slate-900 mt-1">₹{(metrics?.salesPeriods?.dailySalesRupees || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 font-semibold">Weekly Sales</span>
                <p className="text-base font-black text-slate-900 mt-1">₹{(metrics?.salesPeriods?.weeklySalesRupees || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 font-semibold">Monthly Sales</span>
                <p className="text-base font-black text-emerald-700 mt-1">₹{(metrics?.salesPeriods?.monthlySalesRupees || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 font-semibold">Wallet Top-ups</span>
                <p className="text-base font-black text-indigo-700 mt-1">₹{(metrics?.walletTopupRupees || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 font-semibold">Wallet Consumed</span>
                <p className="text-base font-black text-slate-900 mt-1">₹{(metrics?.walletConsumedRupees || 0).toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
                <span className="text-amber-800 font-semibold">Wallet Liability</span>
                <p className="text-base font-black text-amber-950 mt-1">₹{(metrics?.outstandingWalletLiabilityRupees || 0).toLocaleString()}</p>
              </div>
            </div>
            {Array.isArray(metrics?.revenueByProduct) && metrics.revenueByProduct.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs pt-1">
                {metrics.revenueByProduct.map((p: any) => (
                  <div key={p._id} className="rounded-lg border border-slate-200 px-3 py-2">
                    <span className="text-[10px] font-bold uppercase text-slate-500">{String(p._id).replace(/_/g, ' ')}</span>
                    <p className="text-sm font-extrabold text-slate-900">₹{(p.collectedRupees || 0).toLocaleString()} ({p.count})</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unified AI Gateway & Extraction Queue Telemetry */}
          {(metrics?.aiGatewayMetrics || metrics?.extractionQueue) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">Platform AI Gateway &amp; Extraction Queue (7-Day)</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-500 font-semibold">AI Requests / Cache Hits</span>
                  <p className="text-lg font-black text-slate-900 mt-1">
                    {metrics?.aiGatewayMetrics?.totals?.totalRequests || 0} /{' '}
                    <span className="text-emerald-600">{metrics?.aiGatewayMetrics?.totals?.cacheHits || 0}</span>
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-500 font-semibold">Total Tokens (Reasoning)</span>
                  <p className="text-lg font-black text-slate-900 mt-1">
                    {(metrics?.aiGatewayMetrics?.totals?.totalTokens || 0).toLocaleString()}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({(metrics?.aiGatewayMetrics?.totals?.reasoningTokens || 0).toLocaleString()})
                    </span>
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-500 font-semibold">Rate Limits / Failures</span>
                  <p className="text-lg font-black text-rose-600 mt-1">
                    {metrics?.aiGatewayMetrics?.totals?.rateLimitErrors || 0} / {metrics?.aiGatewayMetrics?.totals?.failures || 0}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="text-slate-50 p-0 text-slate-500 font-semibold">Queue (Queued / Waiting)</span>
                  <p className="text-lg font-black text-indigo-600 mt-1">
                    {metrics?.extractionQueue?.queued || 0} / {metrics?.extractionQueue?.waitingForCapacity || 0}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Business Pricing & AI Settings */}
      {activeTab === 'settings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm max-w-3xl">
          <h2 className="text-lg font-bold text-slate-900 mb-1">Dynamic Business & Pricing Configuration</h2>
          <p className="text-xs text-slate-500 mb-6">
            Modify commercial rules without altering code. Existing purchases retain their locked terms.
          </p>

          <form onSubmit={handleSaveSettings} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Requirement Slot Price (₹):</label>
                <input
                  type="number"
                  value={settings?.requirementSlotPriceRupees || 2500}
                  onChange={(e) => setSettings({ ...settings, requirementSlotPriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GST Rate (%):</label>
                <input
                  type="number"
                  value={settings?.gstRatePercent || 18}
                  onChange={(e) => setSettings({ ...settings, gstRatePercent: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CV Reveal Starter 10 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage10PriceRupees ?? 399}
                  onChange={(e) => setSettings({ ...settings, profilePackage10PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CV Reveal Growth 30 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage30PriceRupees ?? 999}
                  onChange={(e) => setSettings({ ...settings, profilePackage30PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CV Reveal Pro 50 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage50PriceRupees ?? 1249}
                  onChange={(e) => setSettings({ ...settings, profilePackage50PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">CV Reveal Agency 100 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage100PriceRupees ?? 1999}
                  onChange={(e) => setSettings({ ...settings, profilePackage100PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Screening 50 CVs Price (₹):</label>
                <input
                  type="number"
                  value={settings?.screeningPackage50PriceRupees ?? 499}
                  onChange={(e) => setSettings({ ...settings, screeningPackage50PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Screening 100 CVs Price (₹):</label>
                <input
                  type="number"
                  value={settings?.screeningPackage100PriceRupees ?? 799}
                  onChange={(e) => setSettings({ ...settings, screeningPackage100PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Screening 250 CVs Price (₹):</label>
                <input
                  type="number"
                  value={settings?.screeningPackage250PriceRupees ?? 1499}
                  onChange={(e) => setSettings({ ...settings, screeningPackage250PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Screening 500 CVs Price (₹):</label>
                <input
                  type="number"
                  value={settings?.screeningPackage500PriceRupees ?? 2499}
                  onChange={(e) => setSettings({ ...settings, screeningPackage500PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Screening 1,000 CVs Price (₹):</label>
                <input
                  type="number"
                  value={settings?.screeningPackage1000PriceRupees ?? 3999}
                  onChange={(e) => setSettings({ ...settings, screeningPackage1000PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Assist Price (₹):</label>
                <input
                  type="number"
                  value={settings?.jobAssistPriceRupees || 200}
                  onChange={(e) => setSettings({ ...settings, jobAssistPriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Slot Validity (Days):</label>
                <input
                  type="number"
                  value={settings?.defaultSlotValidityDays || 30}
                  onChange={(e) => setSettings({ ...settings, defaultSlotValidityDays: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>
            </div>

            {/* AI Architecture & Ollama Orchestration */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-purple-600" /> AI Provider & Fallback Engine
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={checkAIHealth}
                    disabled={checkingAIHealth}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                  >
                    <Activity className={`h-3.5 w-3.5 ${checkingAIHealth ? 'animate-spin' : 'text-slate-600'}`} />
                    {checkingAIHealth ? 'Probing...' : 'Check Health'}
                  </button>
                  <button
                    type="button"
                    onClick={runAITest}
                    disabled={runningAITest}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 transition border border-purple-200"
                  >
                    <Terminal className={`h-3.5 w-3.5 ${runningAITest ? 'animate-pulse' : 'text-purple-600'}`} />
                    {runningAITest ? 'Testing...' : 'Test Inference'}
                  </button>
                </div>
              </div>

              {/* Health and Test Results Banner */}
              {aiStatus && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Live Health Status:</span>
                    <span className="text-slate-500 text-[10px]">Active Host Checked</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {aiStatus.health?.primary?.healthy ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                        )}
                        <span>
                          Primary: <strong>{aiStatus.config?.activeProvider}</strong> ({aiStatus.config?.activeModel})
                          {aiStatus.health?.primary?.latencyMs !== undefined && ` — ${aiStatus.health.primary.latencyMs}ms`}
                        </span>
                      </div>
                      {!aiStatus.health?.primary?.healthy && aiStatus.health?.primary?.error && (
                        <p className="text-[11px] text-rose-700 pl-5">{aiStatus.health.primary.error}</p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        {aiStatus.health?.fallback?.healthy ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                        )}
                        <span>
                          Fallback: <strong>{aiStatus.config?.fallbackProvider}</strong> ({aiStatus.config?.fallbackModel})
                          {aiStatus.health?.fallback?.latencyMs !== undefined && ` — ${aiStatus.health.fallback.latencyMs}ms`}
                        </span>
                      </div>
                      {!aiStatus.health?.fallback?.healthy && aiStatus.health?.fallback?.error && (
                        <p className="text-[11px] text-rose-700 pl-5">{aiStatus.health.fallback.error}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 sm:col-span-2">
                      <span className={`inline-block h-2 w-2 rounded-full ${aiStatus.health?.ollamaLocalDetected ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                      <span>Local Ollama Daemon: {aiStatus.health?.ollamaLocalDetected ? 'Online & Listening' : 'Not Detected'}</span>
                    </div>
                  </div>
                </div>
              )}

              {aiTestResult && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between text-emerald-900 font-bold">
                    <span>Inference Test Succeeded ({aiTestResult.latencyMs}ms)</span>
                    <span className="text-[10px] text-emerald-700">Model: {aiTestResult.model}</span>
                  </div>
                  <pre className="text-[11px] font-mono bg-white/80 p-2 rounded border border-emerald-200 overflow-x-auto text-slate-800">
                    {JSON.stringify(aiTestResult.output, null, 2)}
                  </pre>
                </div>
              )}

              {/* Primary Provider Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary AI Provider:</label>
                  <select
                    value={settings?.aiProvider || 'ollama'}
                    onChange={(e) => setSettings({ ...settings, aiProvider: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                  >
                    <option value="ollama">Ollama (Local / Dedicated VPS - Primary)</option>
                    <option value="gemini">Google Gemini (Cloud)</option>
                    <option value="groq">Groq Llama 3.3 (High-Speed Cloud)</option>
                    <option value="openai">OpenAI (GPT-4o Mini)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Primary Model Name:</label>
                  <input
                    type="text"
                    value={settings?.activeAIModel || 'qwen2.5:3b'}
                    onChange={(e) => setSettings({ ...settings, activeAIModel: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                    placeholder="e.g. qwen2.5:3b or gemini-1.5-flash"
                  />
                </div>
              </div>

              {/* Ollama Endpoint Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ollama Base URL:</label>
                  <input
                    type="text"
                    value={settings?.ollamaBaseUrl || 'http://127.0.0.1:11434'}
                    onChange={(e) => setSettings({ ...settings, ollamaBaseUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                    placeholder="http://127.0.0.1:11434"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Use http://127.0.0.1:11434 locally. Use authenticated remote URL for production.</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Ollama Timeout (ms):</label>
                  <input
                    type="number"
                    value={settings?.ollamaTimeoutMs || 30000}
                    onChange={(e) => setSettings({ ...settings, ollamaTimeoutMs: parseInt(e.target.value) || 30000 })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                    placeholder="30000"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Abort request after this timeout and engage secondary fallback.</p>
                </div>
              </div>

              {/* Secondary Fallback Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Secondary Fallback Provider:</label>
                  <select
                    value={settings?.aiFallbackProvider || 'gemini'}
                    onChange={(e) => setSettings({ ...settings, aiFallbackProvider: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                  >
                    <option value="none">None (Degrade directly to Rule Engine)</option>
                    <option value="gemini">Google Gemini 1.5 Flash</option>
                    <option value="groq">Groq (Llama 3.3)</option>
                    <option value="openai">OpenAI (GPT-4o Mini)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Fallback Model Name:</label>
                  <input
                    type="text"
                    value={settings?.aiFallbackModel || 'gemini-1.5-flash'}
                    onChange={(e) => setSettings({ ...settings, aiFallbackModel: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                    placeholder="e.g. gemini-1.5-flash or llama-3.3-70b-versatile"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white hover:bg-purple-700 transition"
            >
              {savingSettings ? 'Saving Configuration...' : 'Save & Publish Business Settings'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Public Launch &amp; Operational Controls</h3>
                <p className="text-xs text-slate-500">Emergency admission &amp; processing controls (audited in AuditLog).</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await adminApi.getLaunchControls();
                  setLaunchControls(res.data.launchControls);
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {launchControls ? 'Refresh Controls' : 'Load Controls'}
              </button>
            </div>
            {launchControls && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { key: 'paidScreeningEnabled', label: 'Enable Paid Screening Credit Packages' },
                    { key: 'recruitmentPaymentsEnabled', label: 'Enable Recruitment Payments' },
                    { key: 'allowResumeUploads', label: 'Allow New Resume Uploads' },
                    { key: 'pauseResumeProcessing', label: 'Pause Resume AI Processing' },
                    { key: 'pauseJdProcessing', label: 'Pause Agency JD AI Processing' },
                    { key: 'pauseJobAssistProcessing', label: 'Pause Job Assist Cycle' },
                    { key: 'pauseNewPayments', label: 'Pause New Payments' },
                    { key: 'recruitmentPaymentsEnabled', label: 'Enable Recruitment & Talent Search Payments' },
                    { key: 'paidScreeningEnabled', label: 'Enable Paid Screening Packages' },
                    { key: 'maintenanceMode', label: 'Maintenance Mode' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-slate-50 cursor-pointer">
                      <span className="font-semibold text-slate-800">{item.label}</span>
                      <input
                        type="checkbox"
                        disabled={savingLaunchControls}
                        checked={Boolean(launchControls[item.key])}
                        onChange={async (e) => {
                          setSavingLaunchControls(true);
                          try {
                            const res = await adminApi.updateLaunchControls({
                              [item.key]: e.target.checked,
                              reason: `Admin toggled ${item.key} to ${e.target.checked}`,
                            });
                            setLaunchControls(res.data.launchControls);
                          } finally {
                            setSavingLaunchControls(false);
                          }
                        }}
                      />
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Free Requirements / Day Limit:</label>
                    <input
                      type="number"
                      value={launchControls.freeRequirementsPerDayLimit ?? 25}
                      onChange={async (e) => {
                        const val = parseInt(e.target.value) || 25;
                        const res = await adminApi.updateLaunchControls({ freeRequirementsPerDayLimit: val });
                        setLaunchControls(res.data.launchControls);
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Free JD Analyses / Day Limit:</label>
                    <input
                      type="number"
                      value={launchControls.freeJdsPerDayLimit ?? 30}
                      onChange={async (e) => {
                        const val = parseInt(e.target.value) || 30;
                        const res = await adminApi.updateLaunchControls({ freeJdsPerDayLimit: val });
                        setLaunchControls(res.data.launchControls);
                      }}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Workezzy 3.0 Feature Controls */}
            <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Workezzy 3.0 Feature Controls (AI CEO, Exchange, Career Agent)</h3>
                  <p className="text-xs text-slate-500">All new Workezzy 3.0 modules default to OFF until enabled here by Super Admin.</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await workezzy3Api.getAdminWorkezzy3Config();
                    setWorkezzy3Config(res.workezzy3 || {});
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {workezzy3Config ? 'Refresh Workezzy 3.0 Flags' : 'Load Workezzy 3.0 Flags'}
                </button>
              </div>
              {workezzy3Config && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {[
                    { key: 'aiCeoEnabled', label: 'AI CEO (Company Command)' },
                    { key: 'exchangeEnabled', label: 'Workezzy Exchange (Master)' },
                    { key: 'exchangeDiscoveryEnabled', label: 'Exchange Discovery' },
                    { key: 'exchangeRequestsEnabled', label: 'Exchange Requests' },
                    { key: 'exchangeMessagingEnabled', label: 'Exchange Messaging' },
                    { key: 'careerAgentEnabled', label: 'AI Career Agent' },
                    { key: 'careerAgentAutoApplyEnabled', label: 'Career Agent Auto-Apply' },
                    { key: 'careerAgentReverseRecruitmentEnabled', label: 'Reverse Recruitment' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{item.label}</span>
                      <input
                        type="checkbox"
                        disabled={savingWorkezzy3}
                        checked={Boolean(workezzy3Config[item.key])}
                        onChange={async (e) => {
                          const next = { ...workezzy3Config, [item.key]: e.target.checked };
                          setSavingWorkezzy3(true);
                          try {
                            const res = await workezzy3Api.updateAdminWorkezzy3Config(next);
                            setWorkezzy3Config(res.workezzy3);
                          } finally {
                            setSavingWorkezzy3(false);
                          }
                        }}
                      />
                    </label>
                  ))}
                </div>
              )}

              {/* Standalone AI CEO Rental Licensing (Per Company) */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Standalone AI CEO Rental Licensing (Per Company)</h4>
                    <p className="text-xs text-slate-500">
                      Rent AI CEO alone to any company without enabling Talent Search, Screening, or Exchange.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await workezzy3Api.getAdminAiCeoRentals();
                      setAiCeoRentals(res.agencies || []);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {aiCeoRentals.length > 0 ? 'Refresh Company Rentals' : 'Load Company Rentals'}
                  </button>
                </div>
                {aiCeoRentals.length > 0 && (
                  <div className="space-y-2">
                    {aiCeoRentals.map((ag: any) => {
                      const rental = ag.aiCeoRental || {};
                      return (
                        <div key={ag._id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                          <div>
                            <div className="font-bold text-slate-900">{ag.name} ({ag.officialEmail})</div>
                            <div className="text-slate-600">
                              Status: <strong>{rental.enabled ? 'ACTIVE RENTAL' : 'NOT RENTED'}</strong>
                              {rental.standaloneOnly ? ' · AI CEO Only Mode' : ''}
                              {rental.monthlyPriceRupees ? ` · ₹${rental.monthlyPriceRupees}/mo` : ''}
                              {rental.maxEmployees ? ` · Max ${rental.maxEmployees} employees` : ''}
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={savingRentalId === ag._id}
                              onClick={async () => {
                                setSavingRentalId(ag._id);
                                try {
                                  const res = await workezzy3Api.updateAdminAiCeoRental(ag._id, {
                                    enabled: !rental.enabled,
                                    standaloneOnly: true,
                                    planName: 'AI CEO Standalone',
                                    monthlyPriceRupees: rental.monthlyPriceRupees || 2999,
                                    maxEmployees: rental.maxEmployees || 25,
                                    durationDays: 30,
                                  });
                                  setAiCeoRentals((prev) => prev.map((x) => (x._id === ag._id ? res.agency : x)));
                                } finally {
                                  setSavingRentalId(null);
                                }
                              }}
                              className={`rounded-lg px-3 py-1.5 font-semibold text-white ${rental.enabled ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                            >
                              {rental.enabled ? 'Pause AI CEO Rental' : 'Enable AI CEO Only (30d)'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Academy Management & Separate Revenue */}
      {activeTab === 'academy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-500">Academy Gross Revenue</span>
              <p className="text-2xl font-black text-emerald-600 mt-1">₹{academyOverview?.revenue?.grossRevenueRupees || 0}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-500">GST Collected</span>
              <p className="text-2xl font-black text-slate-900 mt-1">₹{academyOverview?.revenue?.gstCollectedRupees || 0}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-500">Active Enrollments</span>
              <p className="text-2xl font-black text-indigo-600 mt-1">{academyOverview?.totalEnrollments || 0}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase text-slate-500">Certificates Issued</span>
              <p className="text-2xl font-black text-slate-900 mt-1">{academyOverview?.totalCertificates || 0}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4">Academy Courses</h3>
            <div className="space-y-3">
              {(academyOverview?.courses || []).map((c: any) => (
                <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs">
                  <div>
                    <p className="font-bold text-slate-900">{c.title}</p>
                    <p className="text-slate-500">₹{c.priceRupees} (+{c.gstRatePercent ?? 18}% GST) • {c.estimatedMinutes} mins</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await academyApi.togglePublishCourse(c._id, !c.isPublished);
                      const res = await academyApi.getAdminOverview();
                      setAcademyOverview(res.data);
                    }}
                    className={`rounded-lg px-3 py-1.5 font-bold ${
                      c.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.isPublished ? 'Published' : 'Unpublished'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Dedicated View: Candidates Oversight */}
      {activeTab === 'candidates' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Candidate Profiles Oversight ({candidatesTotal})
              </h2>
              <p className="text-xs text-slate-500">
                Cross-platform registered talent, profile extraction status & Job Assist enrolment
              </p>
            </div>
            <button
              onClick={() => loadCandidates(candidatesPage)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {/* Search & Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
            <div className="sm:col-span-2 relative">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={candidatesSearch}
                onChange={(e) => setCandidatesSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadCandidates(1)}
                placeholder="Search candidates by name, email, title, city..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>
            <div>
              <select
                value={candidatesConfirmedFilter}
                onChange={(e) => {
                  setCandidatesConfirmedFilter(e.target.value);
                }}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="all">All Extraction States</option>
                <option value="true">Confirmed Profiles</option>
                <option value="false">Needs Confirmation</option>
              </select>
            </div>
            <div className="flex gap-2">
              <select
                value={candidatesJobAssistFilter}
                onChange={(e) => {
                  setCandidatesJobAssistFilter(e.target.value);
                }}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="all">All Job Assist</option>
                <option value="true">Active Job Assist</option>
                <option value="false">Standard Free</option>
              </select>
              <button
                onClick={() => loadCandidates(1)}
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 transition"
              >
                Search
              </button>
            </div>
          </div>

          {candidatesError && (
            <div className="rounded-xl bg-rose-50 p-4 border border-rose-200 text-rose-700 text-xs mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {candidatesError}
            </div>
          )}

          {candidatesLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-purple-600" />
              Loading candidate records...
            </div>
          ) : candidatesList.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <Users className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No candidate profiles found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your search terms or filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Candidate</th>
                    <th className="py-3 px-3">Current Role & Exp</th>
                    <th className="py-3 px-3">Location</th>
                    <th className="py-3 px-3">Confirmation</th>
                    <th className="py-3 px-3">Job Assist</th>
                    <th className="py-3 px-3">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {candidatesList.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{c.fullName}</p>
                        <p className="font-mono text-slate-400 text-[11px]">{c.email}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800">{c.currentTitle || 'N/A'}</p>
                        <p className="text-slate-400 text-[11px]">{c.totalExperienceYears} yrs experience</p>
                      </td>
                      <td className="py-3 px-3">{c.currentCity || 'India'}</td>
                      <td className="py-3 px-3">
                        {c.isProfileConfirmed ? (
                          <Badge variant="success">Confirmed</Badge>
                        ) : (
                          <Badge variant="neutral">Pending Confirmation</Badge>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {c.hasActiveJobAssist ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active (₹200)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-slate-50 text-slate-500 border border-slate-200">
                            Free Tier
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {candidatesTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-xs text-slate-500">
              <span>
                Page <strong className="text-slate-800">{candidatesPage}</strong> of{' '}
                <strong className="text-slate-800">{candidatesTotalPages}</strong> ({candidatesTotal} total candidates)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={candidatesPage <= 1}
                  onClick={() => loadCandidates(candidatesPage - 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button
                  disabled={candidatesPage >= candidatesTotalPages}
                  onClick={() => loadCandidates(candidatesPage + 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dedicated View: Requirements Oversight */}
      {activeTab === 'requirements' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Job Requirements Oversight ({requirementsTotal})
              </h2>
              <p className="text-xs text-slate-500">
                Cross-agency requirement status, slot allocations & client assignments
              </p>
            </div>
            <button
              onClick={() => loadRequirements(requirementsPage)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div className="sm:col-span-2 relative">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={requirementsSearch}
                onChange={(e) => setRequirementsSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadRequirements(1)}
                placeholder="Search requirements by job title or location..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={requirementsStatusFilter}
                onChange={(e) => {
                  setRequirementsStatusFilter(e.target.value);
                }}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="all">All Requirement Statuses</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
                <option value="draft">Draft</option>
              </select>
              <button
                onClick={() => loadRequirements(1)}
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 transition"
              >
                Search
              </button>
            </div>
          </div>

          {requirementsError && (
            <div className="rounded-xl bg-rose-50 p-4 border border-rose-200 text-rose-700 text-xs mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {requirementsError}
            </div>
          )}

          {requirementsLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-purple-600" />
              Loading job requirements...
            </div>
          ) : requirementsList.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <Briefcase className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No job requirements found</p>
              <p className="text-xs text-slate-400 mt-1">Try adjusting your search terms or status filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Requirement Title</th>
                    <th className="py-3 px-3">Agency Owner</th>
                    <th className="py-3 px-3">Client</th>
                    <th className="py-3 px-3">Location & Exp</th>
                    <th className="py-3 px-3">Openings</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requirementsList.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3 font-bold text-slate-900">{r.title}</td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800">{r.agencyId?.name || 'N/A'}</p>
                        <p className="text-slate-400 text-[11px]">{r.agencyId?.email}</p>
                      </td>
                      <td className="py-3 px-3">{r.clientId?.clientName || r.clientName || 'Confidential'}</td>
                      <td className="py-3 px-3">
                        <p className="text-slate-800">{r.location}</p>
                        <p className="text-slate-400 text-[11px]">{r.minExperienceYears}–{r.maxExperienceYears} yrs</p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{r.openingsCount}</td>
                      <td className="py-3 px-3">
                        <Badge variant={r.status === 'active' ? 'success' : 'neutral'}>
                          {r.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px]">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {requirementsTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-xs text-slate-500">
              <span>
                Page <strong className="text-slate-800">{requirementsPage}</strong> of{' '}
                <strong className="text-slate-800">{requirementsTotalPages}</strong> ({requirementsTotal} total requirements)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={requirementsPage <= 1}
                  onClick={() => loadRequirements(requirementsPage - 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button
                  disabled={requirementsPage >= requirementsTotalPages}
                  onClick={() => loadRequirements(requirementsPage + 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dedicated View: Applications Oversight */}
      {activeTab === 'applications' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Platform-Wide Applications Oversight ({applicationsTotal})
              </h2>
              <p className="text-xs text-slate-500">
                Candidate submissions across direct applications, Job Assist auto-apply cycles & agency pipeline statuses
              </p>
            </div>
            <button
              onClick={() => loadApplications(applicationsPage)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div>
              <select
                value={applicationsStatusFilter}
                onChange={(e) => {
                  setApplicationsStatusFilter(e.target.value);
                }}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="all">All Pipeline Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="hired">Hired</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex gap-2">
              <select
                value={applicationsSourceFilter}
                onChange={(e) => {
                  setApplicationsSourceFilter(e.target.value);
                }}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
              >
                <option value="all">All Submission Sources</option>
                <option value="job_assist_auto">Job Assist (Automated)</option>
                <option value="candidate_manual">Candidate Manual Apply</option>
                <option value="recruiter_sourced">Recruiter Sourced</option>
              </select>
              <button
                onClick={() => loadApplications(1)}
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 transition"
              >
                Filter
              </button>
            </div>
          </div>

          {applicationsError && (
            <div className="rounded-xl bg-rose-50 p-4 border border-rose-200 text-rose-700 text-xs mb-4 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {applicationsError}
            </div>
          )}

          {applicationsLoading ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-purple-600" />
              Loading application submissions...
            </div>
          ) : applicationsList.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <FileText className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No applications found</p>
              <p className="text-xs text-slate-400 mt-1">Try selecting different status or source filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-3">Candidate</th>
                    <th className="py-3 px-3">Applied Requirement</th>
                    <th className="py-3 px-3">Match Score</th>
                    <th className="py-3 px-3">Source</th>
                    <th className="py-3 px-3">Pipeline Status</th>
                    <th className="py-3 px-3">Applied Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applicationsList.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{app.candidateId?.fullName || 'Candidate'}</p>
                        <p className="font-mono text-slate-400 text-[11px]">{app.candidateId?.email}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800">{app.requirementId?.title || 'Job Opening'}</p>
                        <p className="text-slate-400 text-[11px]">{app.requirementId?.location}</p>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">{app.matchScore}%</td>
                      <td className="py-3 px-3">
                        {app.source === 'job_assist_auto' ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-50 text-purple-700 border border-purple-100">
                            Job Assist
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-slate-50 text-slate-600 border border-slate-100">
                            Direct
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <Badge
                          variant={
                            app.status === 'hired'
                              ? 'success'
                              : app.status === 'rejected'
                              ? 'danger'
                              : app.status === 'interview'
                              ? 'strong'
                              : 'neutral'
                          }
                        >
                          {app.status.toUpperCase().replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px]">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {applicationsTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-xs text-slate-500">
              <span>
                Page <strong className="text-slate-800">{applicationsPage}</strong> of{' '}
                <strong className="text-slate-800">{applicationsTotalPages}</strong> ({applicationsTotal} total applications)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={applicationsPage <= 1}
                  onClick={() => loadApplications(applicationsPage - 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Previous
                </button>
                <button
                  disabled={applicationsPage >= applicationsTotalPages}
                  onClick={() => loadApplications(applicationsPage + 1)}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dedicated View: Financial Ledger & Payments */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          {/* Verified Revenue & GST Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Verified Paid Revenue
                </span>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-950 mt-2">
                ₹{(paymentsSummary?.totalCollected || 0).toLocaleString()}
              </p>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 mt-1">
                <Check className="h-3.5 w-3.5" /> Verified Paid Only
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                Pre-Tax Base Revenue
              </span>
              <p className="text-2xl font-black text-indigo-950 mt-2">
                ₹{(paymentsSummary?.totalBase || 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-indigo-600 mt-1">Excludes GST</p>
            </div>

            <div className="rounded-2xl border border-purple-200 bg-purple-50/60 p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-800">
                18% GST Collected
              </span>
              <p className="text-2xl font-black text-purple-950 mt-2">
                ₹{(paymentsSummary?.totalGst || 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-purple-600 mt-1">Statutory Tax Ledger</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Settled Transactions
              </span>
              <p className="text-2xl font-black text-slate-900 mt-2">
                {paymentsSummary?.paidCount || 0}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Paid Invoices</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Financial Ledger & Invoice Logs ({paymentsTotal})
                </h2>
                <p className="text-xs text-slate-500">
                  Statutory GST invoice trail, Razorpay order bindings & monetization transactions
                </p>
              </div>
              <button
                onClick={() => loadPayments(paymentsPage)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Refresh
              </button>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              <div>
                <select
                  value={paymentsStatusFilter}
                  onChange={(e) => {
                    setPaymentsStatusFilter(e.target.value);
                  }}
                  className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
                >
                  <option value="all">All Payment Statuses</option>
                  <option value="paid">Verified Paid</option>
                  <option value="created">Created / Pending</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
              <div className="flex gap-2">
                <select
                  value={paymentsItemTypeFilter}
                  onChange={(e) => {
                    setPaymentsItemTypeFilter(e.target.value);
                  }}
                  className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-600"
                >
                  <option value="all">All Item Types</option>
                  <option value="job_assist">Job Assist (Candidate)</option>
                  <option value="profile_package">Profile Reveal Package (Agency)</option>
                  <option value="requirement_slots">Requirement Slot Purchase</option>
                  <option value="wallet_topup">Agency Wallet Top-up</option>
                </select>
                <button
                  onClick={() => loadPayments(1)}
                  className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 transition"
                >
                  Filter
                </button>
              </div>
            </div>

            {paymentsError && (
              <div className="rounded-xl bg-rose-50 p-4 border border-rose-200 text-rose-700 text-xs mb-4 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {paymentsError}
              </div>
            )}

            {paymentsLoading ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-purple-600" />
                Loading ledger records...
              </div>
            ) : paymentsList.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <Receipt className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-700">No payment records found</p>
                <p className="text-xs text-slate-400 mt-1">Try selecting different status or item filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                    <tr>
                      <th className="py-3 px-3">Invoice #</th>
                      <th className="py-3 px-3">Payer / Agency</th>
                      <th className="py-3 px-3">Item Type</th>
                      <th className="py-3 px-3">Base (₹)</th>
                      <th className="py-3 px-3">18% GST (₹)</th>
                      <th className="py-3 px-3">Total (₹)</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {paymentsList.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-3 font-bold text-purple-700">{p.invoiceNumber}</td>
                        <td className="py-3 px-3 font-sans">
                          <p className="font-bold text-slate-900">{p.agencyId?.name || p.userId?.fullName || 'User'}</p>
                          <p className="text-slate-400 font-mono text-[10px]">{p.userId?.email || p.orderId}</p>
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-slate-100 text-slate-700">
                            {p.itemType.toUpperCase().replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-700">₹{p.amountRupees}</td>
                        <td className="py-3 px-3 text-slate-500">₹{p.gstAmountRupees}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">₹{p.totalAmountRupees}</td>
                        <td className="py-3 px-3 font-sans">
                          {p.status === 'paid' ? (
                            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              PAID
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-slate-100 text-slate-600">
                              {p.status.toUpperCase()}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-slate-400 text-[10px]">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {paymentsTotalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-6 text-xs text-slate-500">
                <span>
                  Page <strong className="text-slate-800">{paymentsPage}</strong> of{' '}
                  <strong className="text-slate-800">{paymentsTotalPages}</strong> ({paymentsTotal} total records)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={paymentsPage <= 1}
                    onClick={() => loadPayments(paymentsPage - 1)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </button>
                  <button
                    disabled={paymentsPage >= paymentsTotalPages}
                    onClick={() => loadPayments(paymentsPage + 1)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Users */}
      {activeTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Platform User Governance</h2>
          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{u.fullName}</p>
                  <p className="text-slate-500">{u.email} • Role: {u.role}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status.toUpperCase()}</Badge>
                  <button
                    onClick={() => handleToggleUserStatus(u._id, u.status)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Agencies */}
      {activeTab === 'agencies' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Verified Recruitment Agency Tenants</h2>
          <div className="divide-y divide-slate-100">
            {agencies.map((a) => (
              <div key={a._id} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-slate-900">{a.name}</p>
                  <p className="text-slate-500">{a.officialEmail} • {a.city} • GST: {a.gstNumber || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-700">{a.availableSlots} Available Slots</span>
                  <Badge variant="success">{a.verificationStatus.toUpperCase()}</Badge>
                  <button
                    type="button"
                    onClick={async () => {
                      const nextEmail = window.prompt(`Update official login email for ${a.name}:`, a.officialEmail);
                      if (!nextEmail || nextEmail.trim().toLowerCase() === a.officialEmail) return;
                      try {
                        const r = await adminApi.updateAgencyEmail(a._id, nextEmail.trim().toLowerCase());
                        setAgencies((prev) =>
                          prev.map((ag) => (ag._id === a._id ? { ...ag, officialEmail: nextEmail.trim().toLowerCase() } : ag))
                        );
                        window.alert(r.data?.message || 'Agency email updated.');
                      } catch (err: any) {
                        window.alert(err?.response?.data?.message || 'Failed to update agency email.');
                      }
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50"
                  >
                    Edit Email
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Support & Refunds */}
      {activeTab === 'support_refunds' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Customer Refund Requests</h2>
            {supportRefundsLoading ? (
              <p className="text-xs text-slate-500">Loading refund requests...</p>
            ) : refundRequestsList.length === 0 ? (
              <p className="text-xs text-slate-500">No refund requests submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {refundRequestsList.map((r) => (
                  <div key={r._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {r.referenceNumber} • Order {r.orderId} ({r.itemType})
                      </p>
                      <p className="text-slate-600">
                        {r.customerName} ({r.customerEmail}) • Requested: ₹{r.requestedAmountRupees} / Captured: ₹{r.capturedAmountRupees}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Eligibility: {r.eligibilitySummary?.ruleNotes}
                      </p>
                      <p className="text-slate-700 mt-0.5">Reason: {r.reason}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={r.status === 'refund_completed' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}>
                        {r.status}
                      </Badge>
                      {['pending_review', 'approved'].includes(r.status) && (
                        <>
                          <button
                            onClick={async () => {
                              const reason = window.prompt('Enter refund approval/execution reason:', 'Verified eligible under policy');
                              if (!reason) return;
                              await adminApi.reviewRefundRequest(r._id, { action: 'initiate', decisionReason: reason });
                              const res = await adminApi.getRefundRequests();
                              setRefundRequestsList(res.data?.refundRequests || []);
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve &amp; Initiate
                          </button>
                          <button
                            onClick={async () => {
                              const reason = window.prompt('Enter rejection reason:');
                              if (!reason) return;
                              await adminApi.reviewRefundRequest(r._id, { action: 'reject', decisionReason: reason });
                              const res = await adminApi.getRefundRequests();
                              setRefundRequestsList(res.data?.refundRequests || []);
                            }}
                            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Support &amp; Grievance Tickets</h2>
            {supportTicketsList.length === 0 ? (
              <p className="text-xs text-slate-500">No support tickets submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {supportTicketsList.map((t) => (
                  <div key={t._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-900">
                        {t.referenceNumber} {t.isGrievance ? '[GRIEVANCE]' : ''} • {t.subject}
                      </p>
                      <p className="text-slate-600">
                        {t.name} ({t.email}) • Category: {t.category} {t.orderId ? `• Order: ${t.orderId}` : ''}
                      </p>
                      <p className="text-slate-500 mt-0.5">{t.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={t.status === 'resolved' || t.status === 'closed' ? 'success' : 'warning'}>
                        {t.status}
                      </Badge>
                      {t.status !== 'resolved' && (
                        <button
                          onClick={async () => {
                            await adminApi.updateSupportTicket(t._id, { status: 'resolved' });
                            const res = await adminApi.getSupportTickets();
                            setSupportTicketsList(res.data?.tickets || []);
                          }}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Audit Logs */}
      {activeTab === 'logs' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Immutable Platform Audit Logs</h2>
          <div className="divide-y divide-slate-100 font-mono text-xs">
            {auditLogs.map((log) => (
              <div key={log._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-purple-700">[{log.action}]</span> {log.entityType} ({log.entityId})
                </div>
                <span className="text-slate-400 text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          loadAll();
        }}
        initialRole="super_admin"
      />
    </div>
  );
};
