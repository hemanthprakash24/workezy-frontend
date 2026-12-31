import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { agencyApi } from '../../api/agencyApi';
import { paymentApi, VerifyPaymentParams } from '../../api/paymentApi';
import { startRazorpayCheckout, retryRazorpayVerification } from '../../utils/razorpayCheckout';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../../components/Badge';
import { Modal } from '../../components/Modal';
import { AuthModal } from '../../components/AuthModal';
import { GlobalLoadingModal } from '../../components/GlobalLoadingModal';
import { HireSmartBrand } from '../../components/hiresmart/HireSmartBrand';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { HireSmartLoader } from '../../components/hiresmart/HireSmartLoader';
import { OwnerCommandCentrePanel } from '../../components/OwnerCommandCentrePanel';
import {
  Briefcase,
  Layers,
  Coins,
  Users,
  Plus,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  LayoutDashboard,
  Settings,
  HelpCircle,
  Search,
  FileText,
} from 'lucide-react';

type DashboardTab = 'overview' | 'requirements' | 'clients' | 'slots' | 'wallet' | 'settings';

export const AgencyDashboard: React.FC<{ initialTab?: DashboardTab }> = ({ initialTab }) => {
  const { isAuthenticated, user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [data, setData] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [walletData, setWalletData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const resolveTab = (): DashboardTab => {
    const param = searchParams.get('tab') as DashboardTab | null;
    if (param && ['overview', 'requirements', 'clients', 'slots', 'wallet', 'settings'].includes(param)) {
      return param;
    }
    if (location.pathname === '/agency/clients') return 'clients';
    return initialTab || 'overview';
  };
  const [activeTab, setActiveTab] = useState<DashboardTab>(resolveTab);

  useEffect(() => {
    setActiveTab(resolveTab());
  }, [searchParams, location.pathname, initialTab]);

  const selectTab = (t: DashboardTab) => {
    setActiveTab(t);
    if (location.pathname === '/agency') {
      setSearchParams(t === 'overview' ? {} : { tab: t });
    }
  };
  const [emailPref, setEmailPref] = useState<'immediate' | 'daily_summary' | 'disabled'>('immediate');
  const [savingEmailPref, setSavingEmailPref] = useState(false);

  // Modals
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [slotQuantity, setSlotQuantity] = useState(1);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState(2500);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutFeedback, setCheckoutFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string; retryPayload?: VerifyPaymentParams } | null>(null);

  // New Client Form State
  const [newClientName, setNewClientName] = useState('');
  const [newClientIndustry, setNewClientIndustry] = useState('Information Technology');
  const [newClientContactPerson, setNewClientContactPerson] = useState('');
  const [newClientContactEmail, setNewClientContactEmail] = useState('');
  const [newClientContactPhone, setNewClientContactPhone] = useState('');
  const [newClientCity, setNewClientCity] = useState('Bengaluru');
  const [newClientNotes, setNewClientNotes] = useState('');
  const [submittingClient, setSubmittingClient] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, reqsRes, slotsRes, clientsRes, walletRes, prefRes] = await Promise.all([
        agencyApi.getDashboardStats(),
        agencyApi.getRequirements(),
        agencyApi.getSlots().catch(() => null),
        agencyApi.getClients(),
        agencyApi.getWallet().catch(() => null),
        agencyApi.getNotificationPreferences().catch(() => null),
      ]);

      if (statsRes.data.success) setData(statsRes.data);
      if (reqsRes.data.success) setRequirements(reqsRes.data.requirements);
      if (slotsRes?.data?.success) setSlots(slotsRes.data.slots);
      if (clientsRes.data.success) setClients(clientsRes.data.clients);
      if (walletRes?.data?.success) setWalletData(walletRes.data);
      if (prefRes?.data?.success) {
        const pref =
          prefRes.data.notificationPreferences?.applicationEmails ||
          prefRes.data.applicationEmails;
        if (pref) setEmailPref(pref);
      }
    } catch (err) {
      console.error('Agency dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailPrefChange = async (
    nextPref: 'immediate' | 'daily_summary' | 'disabled'
  ) => {
    setSavingEmailPref(true);
    try {
      const res = await agencyApi.updateNotificationPreferences(nextPref);
      if (res.data?.success) {
        setEmailPref(
          res.data.notificationPreferences?.applicationEmails ||
            res.data.applicationEmails ||
            nextPref
        );
      }
    } catch (err) {
      console.error('Failed to update notification preferences:', err);
    } finally {
      setSavingEmailPref(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePurchaseSlots = async () => {
    if (checkoutBusy) return;
    setCheckoutBusy(true);
    setCheckoutFeedback(null);
    try {
      const res = await agencyApi.purchaseSlots(slotQuantity);
      if (res.data.success) {
        setCheckoutFeedback({ type: 'success', message: `Successfully purchased ${slotQuantity} slot(s) via wallet!` });
        setIsSlotModalOpen(false);
        await loadData();
      }
    } catch (err: any) {
      setCheckoutFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Slot purchase failed.' });
    } finally {
      setCheckoutBusy(false);
    }
  };

  const handlePurchaseSlotsRazorpay = async () => {
    if (checkoutBusy) return;
    setCheckoutBusy(true);
    setCheckoutFeedback(null);
    await startRazorpayCheckout({
      orderParams: { itemType: 'requirement_slots', quantity: slotQuantity },
      description: `${slotQuantity} Requirement Slot(s)`,
      themeColor: '#4f46e5',
      onSuccess: async (verifyRes) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'success', message: verifyRes?.message || `Successfully purchased ${slotQuantity} slot(s) via Razorpay!` });
        setIsSlotModalOpen(false);
        await loadData();
      },
      onCancel: () => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'info', message: 'Razorpay checkout was cancelled. No slots were charged.' });
      },
      onError: (msg, retryPayload) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'error', message: msg, retryPayload });
      },
    });
  };

  const handleExtendSlot = async (slotId: string) => {
    try {
      const res = await agencyApi.extendSlot(slotId);
      if (res.data.success) {
        alert(res.data.message);
        loadData();
      }
    } catch (err: any) {
      alert(`Extension error: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleTopupWallet = async () => {
    if (checkoutBusy) return;
    setCheckoutBusy(true);
    setCheckoutFeedback(null);
    await startRazorpayCheckout({
      orderParams: { itemType: 'wallet_topup', amountRupees: walletAmount },
      description: `Agency Wallet Recharge (₹${walletAmount})`,
      themeColor: '#059669',
      onSuccess: async (verifyRes) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'success', message: verifyRes?.message || 'Wallet recharged successfully.' });
        setIsWalletModalOpen(false);
        await loadData();
      },
      onCancel: () => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'info', message: 'Wallet recharge checkout was cancelled.' });
      },
      onError: (msg, retryPayload) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'error', message: msg, retryPayload });
      },
    });
  };

  const handleRetryPaymentVerification = async () => {
    if (!checkoutFeedback?.retryPayload || checkoutBusy) return;
    setCheckoutBusy(true);
    await retryRazorpayVerification(
      checkoutFeedback.retryPayload,
      async (verifyRes) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'success', message: verifyRes?.message || 'Payment verified and fulfilled!' });
        setIsSlotModalOpen(false);
        setIsWalletModalOpen(false);
        await loadData();
      },
      (msg, retryPayload) => {
        setCheckoutBusy(false);
        setCheckoutFeedback({ type: 'error', message: msg, retryPayload });
      }
    );
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName) {
      alert('Client name is required.');
      return;
    }
    try {
      setSubmittingClient(true);
      const res = await agencyApi.createClient({
        clientName: newClientName,
        industry: newClientIndustry,
        contactPerson: newClientContactPerson,
        contactEmail: newClientContactEmail,
        contactPhone: newClientContactPhone,
        city: newClientCity,
        notes: newClientNotes,
      });

      if (res.data.success) {
        alert('Client added successfully!');
        setIsClientModalOpen(false);
        // Reset form
        setNewClientName('');
        setNewClientContactPerson('');
        setNewClientContactEmail('');
        setNewClientContactPhone('');
        setNewClientNotes('');
        loadData();
      }
    } catch (err: any) {
      alert(`Error adding client: ${err.message}`);
    } finally {
      setSubmittingClient(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <HireSmartLoader stage="requirements" message="Loading your HireSmart Workspace…" />
      </div>
    );
  }

  const { stats, agency } = data || {};
  const recruiterName = user?.fullName?.split(' ')[0] || agency?.name || 'Recruiter';

  const sidebarItems: Array<{ id: typeof activeTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'requirements', label: `Job Requirements (${requirements.length})`, icon: <Briefcase className="h-4 w-4" /> },
    { id: 'clients', label: `Clients (${clients.length})`, icon: <Building2 className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet & Billing', icon: <Coins className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        {!isAuthenticated && (
          <div className="mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900 shadow-sm">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <p className="font-bold">Viewing HireSmart Workspace in Guest Mode</p>
                <p className="text-amber-700">Sign in to your recruiter account to manage requirements, client pipelines, and HireSmart Wallet balances.</p>
              </div>
            </div>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="shrink-0 rounded-lg bg-[#4F46E5] px-3.5 py-1.5 font-semibold text-white shadow hover:bg-indigo-700 transition"
            >
              Login to HireSmart
            </button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <HireSmartSidebar
            activeSection={activeTab}
            onSelectDashboardTab={(t) => selectTab(t)}
          />

          {/* Main Workspace Area */}
          <div className="flex-1 min-w-0 space-y-6">
            {/* Dashboard Header */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                      Good morning, {recruiterName}
                    </h1>
                    <Badge variant="success">Verified Workspace</Badge>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1">
                    Find the right talent. Make smarter hiring decisions.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link to="/agency/my-work" className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100">Attendance, leave &amp; daily work</Link>
                  <Link
                    to="/agency/job-postings/new"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    <Plus className="h-4 w-4 text-emerald-600" /> Post Free Job
                  </Link>
                  <Link
                    to="/agency/requirements/new"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Create Requirement
                  </Link>
                </div>
              </div>
            </div>

            {/* Overview Quick Actions & Recent Requirements */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <OwnerCommandCentrePanel />

                {/* Secondary Service Balances & Credits Summary */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-bold text-[#0F172A]">Service Balances &amp; RaaS Credits</h2>
                      <p className="text-xs text-[#64748B]">Available reveal credits, screening pool, and quick actions.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/agency/services"
                        className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        Explore HireSmart Services
                      </Link>
                      <Link
                        to="/agency/private-cvs"
                        className="rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Upload Private CVs
                      </Link>
                      <Link
                        to="/agency/billing"
                        className="rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Purchase Credits
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Active Requirements</span>
                      <p className="text-xl font-extrabold text-[#0F172A] mt-1">{stats?.activeRequirements || 0}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {stats?.requireSlotForRequirement ? `${stats?.availableSlots || 0} slots available` : `${stats?.shortlistedCandidates || 0} shortlisted`}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">CV Reveal Credits</span>
                      <p className="text-xl font-extrabold text-[#4F46E5] mt-1">{stats?.availableRevealCredits || 0}</p>
                      <Link to="/agency/services" className="text-[11px] font-semibold text-[#4F46E5] hover:underline mt-0.5 inline-block">
                        Explore Talent Search →
                      </Link>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Smart Screening Credits</span>
                      <p className="text-xl font-extrabold text-emerald-700 mt-1">{stats?.availableScreeningCredits || 0}</p>
                      <Link to="/agency/billing" className="text-[11px] font-semibold text-emerald-700 hover:underline mt-0.5 inline-block">
                        Credits &amp; Billing →
                      </Link>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Applications &amp; Private Pool</span>
                      <p className="text-xl font-extrabold text-[#0F172A] mt-1">
                        {stats?.applicationsReceived || 0} / {stats?.privateCvPoolCount || 0}
                      </p>
                      <p className="text-[11px] text-amber-700 mt-0.5">
                        {stats?.pendingScreeningApplications || 0} pending screening
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-bold text-[#0F172A]">Recent Job Requirements</h2>
                      <p className="text-xs text-[#64748B]">Select a requirement to review AI-matched candidates and applications.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('requirements')}
                      className="text-xs font-semibold text-[#4F46E5] hover:underline"
                    >
                      View all →
                    </button>
                  </div>
                  {requirements.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#64748B]">
                      No job requirements yet. Click <strong>Create Requirement</strong> to analyze your first JD.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {requirements.slice(0, 5).map((req) => (
                        <div key={req._id} className="py-3 flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-[#0F172A]">{req.title}</p>
                              {req.postingType === 'free_job_posting' && (
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  Free Job
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#64748B]">{req.location || 'Remote / India'} • {req.status}</p>
                          </div>
                          <Link
                            to={`/agency/requirements/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#4F46E5] hover:bg-indigo-50"
                          >
                            Open <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-sm flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">Free Job Posting</p>
                      <p className="text-xs text-[#64748B] mt-0.5">Publish a job opening for ₹0</p>
                    </div>
                    <Link
                      to="/agency/job-postings/new"
                      className="shrink-0 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Post Free Job
                    </Link>
                  </div>
                  {stats?.requireSlotForRequirement ? (
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">Requirement Slots</p>
                        <p className="text-xs text-[#64748B] mt-0.5">Purchase requirement slots (₹2,500 + GST)</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsSlotModalOpen(true)}
                        className="rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-[#4F46E5] hover:bg-indigo-100"
                      >
                        Buy Slots
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">HireSmart Services</p>
                        <p className="text-xs text-[#64748B] mt-0.5">Talent Search (₹399+) &amp; Smart Screening (₹499+)</p>
                      </div>
                      <Link
                        to="/agency/services"
                        className="rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-[#4F46E5] hover:bg-indigo-100"
                      >
                        View Services
                      </Link>
                    </div>
                  )}
                  <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">Client Organizations</p>
                      <p className="text-xs text-[#64748B] mt-0.5">Add a hiring client to your workspace</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsClientModalOpen(true)}
                      className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      Add Client
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-bold text-[#0F172A]">HireSmart Workspace Settings</h2>
                <p className="text-xs text-[#64748B]">
                  Organization: <strong>{agency?.name}</strong> • Official Email: <strong>{agency?.officialEmail}</strong> • City: <strong>{agency?.city}</strong>
                </p>
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Application Email Notification Preference
                  </label>
                  <select
                    aria-label="Application email notification preference"
                    value={emailPref}
                    disabled={savingEmailPref}
                    onChange={(e) =>
                      handleEmailPrefChange(e.target.value as 'immediate' | 'daily_summary' | 'disabled')
                    }
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#4F46E5] focus:outline-none"
                  >
                    <option value="immediate">Immediate email per application</option>
                    <option value="daily_summary">Daily application summary</option>
                    <option value="disabled">Disable application emails</option>
                  </select>
                </div>
              </div>
            )}

      {/* Tab 1: Requirements List */}
      {activeTab === 'requirements' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Active Job Requirements</h2>
              <p className="text-xs text-slate-500">Manual requirements are free within active limits.</p>
            </div>
            <Link
              to="/agency/requirements/new"
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <Plus className="h-4 w-4" /> New Requirement
            </Link>
          </div>

          {requirements.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No active requirements. Create a requirement for free.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {requirements.map((req) => (
                <div key={req._id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{req.title}</h3>
                      <Badge variant={req.status === 'active' ? 'success' : 'neutral'}>
                        {req.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Client: <span className="font-semibold text-slate-700">{req.clientId?.clientName || 'Client'}</span> • Location: {req.location} • Experience: {req.minExperienceYears}-{req.maxExperienceYears} yrs • Salary: ₹{req.minSalaryLPA}-{req.maxSalaryLPA} LPA
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/agency/requirements/${req._id}`}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm"
                    >
                      Matching Intelligence & Reveal <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Client Management */}
      {activeTab === 'clients' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Client Accounts & Hiring Partners</h2>
              <p className="text-xs text-slate-500">Manage client details and track requirement history.</p>
            </div>
            <button
              onClick={() => setIsClientModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition shadow-sm"
            >
              <Plus className="h-4 w-4" /> Add New Client
            </button>
          </div>

          {clients.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No clients added yet. Click 'Add New Client' to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clients.map((c) => (
                <div key={c._id} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{c.clientName}</h3>
                      <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {c.industry || 'IT'}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{c.city}</span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" /> Contact: {c.contactPerson || 'N/A'}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" /> {c.contactEmail || 'N/A'}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" /> {c.contactPhone || 'N/A'}
                    </p>
                  </div>

                  {c.notes && (
                    <p className="mt-2 text-[11px] text-slate-500 italic bg-white p-2 rounded border border-slate-200">
                      "{c.notes}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Requirement Slots Lifecycle */}
      {activeTab === 'slots' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Requirement Slots Lifecycle (30-Day Policy)</h2>
              <p className="text-xs text-slate-500">
                One slot enables one active client requirement. After genuine closure, the slot is released for reuse.
              </p>
            </div>
            <button
              onClick={() => setIsSlotModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm"
            >
              <Plus className="h-4 w-4" /> Purchase Slots (₹2,500)
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {slots.map((s) => (
              <div key={s._id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{s.slotCode}</span>
                    <Badge variant={s.status === 'occupied' ? 'warning' : 'success'}>
                      {s.status.toUpperCase()}
                    </Badge>
                    {s.reusableCount > 0 && (
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold">
                        Reused {s.reusableCount}x
                      </span>
                    )}
                  </div>
                  {s.expiresDate && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      Expires: {new Date(s.expiresDate).toLocaleDateString()} • Extension: {s.extensionGranted ? 'Granted (+15 days)' : 'Available'}
                    </p>
                  )}
                </div>
                <div>
                  {s.status === 'occupied' && !s.extensionGranted && (
                    <button
                      onClick={() => handleExtendSlot(s._id)}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition"
                    >
                      Apply 15-Day Extension
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Rupee Wallet & Ledger */}
      {activeTab === 'wallet' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Agency Rupee-Based Wallet & Ledger</h2>
              <p className="text-xs text-slate-500">
                Credits are maintained in separate credit lots with strict 60-day expiry dates. Deductions follow FIFO.
              </p>
            </div>
            <button
              onClick={() => setIsWalletModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm"
            >
              <Coins className="h-4 w-4" /> Add Funds
            </button>
          </div>

          <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-200 mb-6 flex justify-between items-baseline">
            <div>
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Current Balance</span>
              <div className="text-3xl font-black text-emerald-900 mt-1">₹{agency?.walletBalanceRupees || 0}</div>
            </div>
            <span className="text-xs text-emerald-700 font-semibold">FIFO Credit Ledger Active</span>
          </div>

          <h3 className="text-sm font-bold text-slate-900 mb-3">Transaction History</h3>
          <div className="divide-y divide-slate-100 font-mono text-xs">
            {walletData?.transactions?.length === 0 ? (
              <p className="py-4 text-center text-slate-400">No transactions recorded yet.</p>
            ) : (
              walletData?.transactions?.map((tx: any) => (
                <div key={tx._id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className={`font-bold ${tx.type === 'credit' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      [{tx.type.toUpperCase()}] ₹{tx.amountRupees}
                    </span>
                    <span className="text-slate-600 ml-2">({tx.description})</span>
                    {tx.expiryDate && (
                      <span className="text-[11px] text-slate-400 block sm:inline sm:ml-2">
                        Lot Expiry: {new Date(tx.expiryDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="text-slate-700 font-semibold">Balance: ₹{tx.balanceAfterRupees}</span>
                    <span className="text-[10px] text-slate-400 block">{new Date(tx.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Slot Purchase Modal */}
      <Modal
        isOpen={isSlotModalOpen}
        onClose={() => setIsSlotModalOpen(false)}
        title="Purchase Requirement Slots"
        subtitle="One slot allows one active client requirement"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-indigo-50 p-4 border border-indigo-200">
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-black text-indigo-900">₹2,500</span>
              <span className="text-xs font-semibold text-indigo-700">Per Slot (+ 18% GST = ₹2,950 total)</span>
            </div>
            <p className="mt-2 text-xs text-indigo-800">
              Each slot allows 30-day active requirement recruitment with a possible 15-day extension upon client hiring confirmation.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Quantity of Slots:</label>
            <input
              type="number"
              min={1}
              max={10}
              value={slotQuantity}
              onChange={(e) => setSlotQuantity(parseInt(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>

          <div className="py-2 border-t border-slate-100 space-y-1 text-xs text-slate-700">
            <div className="flex justify-between">
              <span>Base Price ({slotQuantity} × ₹2,500):</span>
              <span>₹{(2500 * slotQuantity).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (18%):</span>
              <span>₹{(2500 * slotQuantity * 0.18).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
              <span>Total Payable:</span>
              <span>₹{(2500 * slotQuantity * 1.18).toFixed(2)}</span>
            </div>
          </div>

          {checkoutFeedback && (
            <div className={`rounded-xl p-3 text-xs ${checkoutFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : checkoutFeedback.type === 'info' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              <p>{checkoutFeedback.message}</p>
              {checkoutFeedback.retryPayload && (
                <button onClick={handleRetryPaymentVerification} disabled={checkoutBusy} className="mt-2 font-bold underline">
                  Retry Verification
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={handlePurchaseSlots}
              disabled={checkoutBusy}
              className="w-full rounded-xl border border-indigo-600 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
            >
              {checkoutBusy ? 'Processing...' : 'Pay via Wallet'}
            </button>
            <button
              onClick={handlePurchaseSlotsRazorpay}
              disabled={checkoutBusy}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {checkoutBusy ? 'Processing...' : 'Pay via Razorpay'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Wallet Topup Modal */}
      <Modal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title="Agency Wallet Recharge"
        subtitle="Credits have a strict 60-day validity policy"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Top-up Amount (₹):</label>
            <input
              type="number"
              min={500}
              step={500}
              value={walletAmount}
              onChange={(e) => setWalletAmount(parseInt(e.target.value) || 500)}
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>
          <div className="py-2 border-t border-slate-100 space-y-1 text-xs text-slate-700">
            <div className="flex justify-between">
              <span>Wallet Credit Amount:</span>
              <span>₹{walletAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST (18%):</span>
              <span>₹{(walletAmount * 0.18).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-100">
              <span>Total Payable:</span>
              <span>₹{(walletAmount * 1.18).toFixed(2)}</span>
            </div>
          </div>
          {checkoutFeedback && (
            <div className={`rounded-xl p-3 text-xs ${checkoutFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : checkoutFeedback.type === 'info' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
              <p>{checkoutFeedback.message}</p>
              {checkoutFeedback.retryPayload && (
                <button onClick={handleRetryPaymentVerification} disabled={checkoutBusy} className="mt-2 font-bold underline">
                  Retry Verification
                </button>
              )}
            </div>
          )}
          <button
            onClick={handleTopupWallet}
            disabled={checkoutBusy}
            className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {checkoutBusy ? 'Processing...' : 'Pay via Razorpay'}
          </button>
        </div>
      </Modal>

      {/* Add Client Modal */}
      <Modal
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
        title="Add New Hiring Client"
        subtitle="Client records are isolated to your agency tenant"
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Client Company Name:</label>
            <input
              type="text"
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              placeholder="e.g. Wipro Digital Enterprise"
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Industry:</label>
              <input
                type="text"
                value={newClientIndustry}
                onChange={(e) => setNewClientIndustry(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City:</label>
              <input
                type="text"
                value={newClientCity}
                onChange={(e) => setNewClientCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person:</label>
              <input
                type="text"
                value={newClientContactPerson}
                onChange={(e) => setNewClientContactPerson(e.target.value)}
                placeholder="Hiring Manager"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email:</label>
              <input
                type="email"
                value={newClientContactEmail}
                onChange={(e) => setNewClientContactEmail(e.target.value)}
                placeholder="contact@client.com"
                className="w-full rounded-xl border border-slate-300 p-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notes / Partnership Terms:</label>
            <textarea
              rows={2}
              value={newClientNotes}
              onChange={(e) => setNewClientNotes(e.target.value)}
              placeholder="e.g. Tier-1 enterprise vendor agreement for cloud engineering roles."
              className="w-full rounded-xl border border-slate-300 p-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submittingClient}
            className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
          >
            {submittingClient ? 'Adding Client...' : 'Save Client'}
          </button>
        </form>
      </Modal>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          loadData();
        }}
        initialRole="agency_admin"
      />
        </div>
      </div>
      </div>
    </div>
  );
};
