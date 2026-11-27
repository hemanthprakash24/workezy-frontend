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
  AlertCircle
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
      {!isAuthenticated && (
        <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-sm">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Viewing Central Super Admin Portal in Guest Mode</p>
              <p className="text-amber-700">Sign in with administrator credentials or quick-switch persona to adjust pricing and audit platform operations.</p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="shrink-0 rounded-lg bg-purple-600 px-3.5 py-1.5 font-semibold text-white shadow hover:bg-purple-700 transition"
          >
            Sign In / Switch Persona
          </button>
        </div>
      )}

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

            {/* AI Architecture */}
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Cpu className="h-4 w-4 text-purple-600" /> Interchangeable AI Provider
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Active AI Provider:</label>
                  <select
                    value={settings?.aiProvider || 'gemini'}
                    onChange={(e) => setSettings({ ...settings, aiProvider: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
                  >
                    <option value="gemini">Google Gemini (Default)</option>
                    <option value="groq">Groq (Ultra-fast Llama 3.3)</option>
                    <option value="ollama">Ollama (Local Offline Fallback)</option>
                    <option value="openai">OpenAI (GPT-4o Mini)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Active Model Name:</label>
                  <input
                    type="text"
                    value={settings?.activeAIModel || 'gemini-1.5-flash'}
                    onChange={(e) => setSettings({ ...settings, activeAIModel: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 p-2 text-sm"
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
