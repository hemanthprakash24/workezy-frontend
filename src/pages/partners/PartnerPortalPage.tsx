import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { Link } from 'react-router-dom';
import { Users, Link2, IndianRupee } from 'lucide-react';

export const PartnerPortalPage: React.FC = () => {
  const signedIn = useAuthStore(s => s.isAuthenticated);
  const [dashboard, setDashboard] = useState<any>(null);
  const [category, setCategory] = useState<'b2b_sales' | 'career_partner'>('b2b_sales');
  const [orgName, setOrgName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = () => {
    api
      .get('/growth/partners/dashboard')
      .then((r) => setDashboard(r.data))
      .catch(() => setDashboard(null));
  };

  useEffect(() => {
    if (signedIn) loadDashboard();
    else setDashboard(null);
  }, [signedIn]);

  const registerPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/growth/partners/register', { category, organizationName: orgName });
      loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Sign in first to register as a Workezzy Partner.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="rounded-2xl bg-slate-900 border border-indigo-500/30 p-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="w-7 h-7 text-teal-300" /> Workezzy Distribution &amp; Partner Program
          </h1>
          <p className="text-slate-300 text-sm mt-2">
            B2B Sales Partners and Career Partners earn audited commissions on verified paid conversions.
          </p>
        </div>

        {error && <div className="rounded-xl bg-rose-950/60 border border-rose-500/40 p-4 text-sm">{error}</div>}

        {!signedIn ? (
          <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Sign in to apply or view your partner dashboard</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link className="rounded-lg bg-indigo-600 px-4 py-3 text-white" to="/agency/login">Agency login</Link>
              <Link className="rounded-lg border border-slate-500 px-4 py-3 text-white" to="/candidate/login">Candidate login</Link>
            </div>
          </section>
        ) : !dashboard ? (
          <form onSubmit={registerPartner} className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Apply as a Distribution Partner</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm"
              >
                <option value="b2b_sales">B2B Sales Partner</option>
                <option value="career_partner">Career / Placement Partner</option>
              </select>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Organization or College Name"
                className="px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-sm"
              />
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-lg bg-indigo-600 font-semibold text-sm">
              Submit Partner Application
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="rounded-xl bg-slate-900 border border-teal-500/30 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-400">Partner Status: <strong className="text-white uppercase">{dashboard.partner.status}</strong></div>
                <div className="text-sm font-mono text-teal-300 mt-1 flex items-center gap-2">
                  <Link2 className="w-4 h-4" /> {dashboard.partner.referralLink}
                </div>
              </div>
              <div className="text-xs font-mono bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
                Code: {dashboard.partner.referralCode}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Verified Registrations</div>
                <div className="text-2xl font-bold mt-1">{dashboard.metrics.verifiedRegistrations}</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Paid Customers</div>
                <div className="text-2xl font-bold mt-1">{dashboard.metrics.paidCustomers}</div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Pending Commission</div>
                <div className="text-2xl font-bold text-amber-300 mt-1">
                  <IndianRupee className="w-4 h-4 inline" />{dashboard.metrics.pendingCommissionRupees}
                </div>
              </div>
              <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
                <div className="text-xs text-slate-400">Paid Commission</div>
                <div className="text-2xl font-bold text-teal-300 mt-1">
                  <IndianRupee className="w-4 h-4 inline" />{dashboard.metrics.paidCommissionRupees}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
