import React, { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { AuthModal } from '../../components/AuthModal';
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
  const [activeTab, setActiveTab] = useState<'metrics' | 'settings' | 'users' | 'agencies' | 'logs'>('metrics');

  // Live AI Subsystem State
  const [aiStatus, setAiStatus] = useState<any>(null);
  const [checkingAIHealth, setCheckingAIHealth] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<any>(null);
  const [runningAITest, setRunningAITest] = useState(false);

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
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-r-transparent"></div>
          <p className="mt-3 text-sm font-medium text-slate-600">Loading Central Admin Operations...</p>
        </div>
      </div>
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
              <h1 className="text-2xl font-black text-slate-900">Workessy Super Admin Portal</h1>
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
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'settings' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          Business Pricing & AI Config
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-bold border-b-2 transition whitespace-nowrap ${
            activeTab === 'users' ? 'border-purple-600 text-purple-600' : 'border-transparent text-slate-500'
          }`}
        >
          User Accounts ({users.length})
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Candidates</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.totalCandidates || 0}</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.activeJobAssistSubscriptions || 0} active Job Assist members</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Agencies</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.totalAgencies || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Tenant isolated accounts</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Requirements</span>
              <p className="text-3xl font-black text-slate-900 mt-2">{metrics?.activeRequirements || 0}</p>
              <p className="text-xs text-slate-500 mt-1">{metrics?.totalProfileReveals || 0} candidate profiles revealed</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Estimated Revenue</span>
              <p className="text-3xl font-black text-emerald-600 mt-2">₹{metrics?.totalEstimatedRevenueRupees?.toLocaleString() || 0}</p>
              <p className="text-xs text-slate-500 mt-1">Slots + Packages + Job Assist</p>
            </div>
          </div>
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
                <label className="block text-xs font-bold text-slate-700 mb-1">Package 30 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage30PriceRupees || 999}
                  onChange={(e) => setSettings({ ...settings, profilePackage30PriceRupees: parseInt(e.target.value) || 0 })}
                  className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Package 50 Price (₹):</label>
                <input
                  type="number"
                  value={settings?.profilePackage50PriceRupees || 1260}
                  onChange={(e) => setSettings({ ...settings, profilePackage50PriceRupees: parseInt(e.target.value) || 0 })}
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
                    <div className="flex items-center gap-1.5">
                      {aiStatus.health?.primary?.healthy ? (
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                      <span>
                        Primary: <strong>{aiStatus.config?.activeProvider}</strong> ({aiStatus.config?.activeModel})
                        {aiStatus.health?.primary?.latencyMs && ` — ${aiStatus.health.primary.latencyMs}ms`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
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
                </div>
              </div>
            ))}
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
