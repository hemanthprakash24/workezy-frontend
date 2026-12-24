import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart3, Cpu, Settings2, IndianRupee } from 'lucide-react';

export const GrowthCommandCentrePage: React.FC = () => {
  const [commandCentre, setCommandCentre] = useState<any>(null);
  const [costMonitor, setCostMonitor] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [controls, setControls] = useState<Record<string, boolean>>();
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const load = async (path: string, label: string, apply: (data: any) => void) => {
      try {
        const { data } = await api.get(path);
        if (!data?.success) throw new Error();
        if (active) apply(data);
      } catch {
        if (active) setErrors(prev => [...prev, label]);
      }
    };
    Promise.all([
      load('/growth/partners/admin/command-centre', 'Growth metrics', setCommandCentre),
      load('/growth/admin/cost-monitor', 'AI costs', setCostMonitor),
      load('/growth/admin/config', 'Commercial settings', data => {
        setConfig(data.growthConfig);
        setControls(data.launchControls);
      }),
    ]).then(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const toggleFlag = async (section: string, key: string, value: boolean, label: string) => {
    if (busy || !window.confirm(`${value ? 'Enable' : 'Disable'} ${label} for all users?`)) return;
    setBusy(true);
    try {
      const res = await api.patch('/growth/admin/config', {
        growthConfig: { [section]: { [key]: value } },
      });
      setConfig(res.data.growthConfig);
      setStatusMsg(`Updated ${section}.${key} = ${String(value)}`);
    } catch (err: any) {
      setStatusMsg(err?.response?.data?.message || 'Failed to update setting.');
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <a href="/admin" className="text-teal-300 text-sm">← Workezzy Super Admin Portal</a>
        {loading && <p role="status">Loading dashboard…</p>}
        {!!errors.length && <p role="alert" className="text-amber-300">Could not load {errors.join(', ')}. <button className="underline" onClick={() => window.location.reload()}>Retry</button></p>}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-teal-300" /> Super Admin Growth Command Centre &amp; Cost Monitor
            </h1>
            <p className="text-xs text-slate-400 mt-1">Workezzy 2.1 Commercial Controls, AI Telemetry &amp; Unit Economics</p>
          </div>
          {statusMsg && <div className="text-xs bg-teal-950 border border-teal-500/40 px-3 py-1.5 rounded">{statusMsg}</div>}
        </div>

        {commandCentre && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Verified Organizations</div>
              <div className="text-2xl font-bold mt-1">{commandCentre.recruiterFunnel.verifiedOrganizations}</div>
            </div>
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Registered Candidates</div>
              <div className="text-2xl font-bold mt-1">{commandCentre.candidateFunnel.registeredCandidates}</div>
            </div>
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Gross Collections</div>
              <div className="text-2xl font-bold text-teal-300 mt-1">
                <IndianRupee className="w-4 h-4 inline" />{commandCentre.revenueDashboard.grossCollectionsInr}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Active Jobs / Applications</div>
              <div className="text-2xl font-bold mt-1">
                {commandCentre.jobMarketplaceHealth.activeJobs} / {commandCentre.jobMarketplaceHealth.totalApplications}
              </div>
            </div>
          </div>
        )}

        {controls && <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <h2 className="font-semibold text-lg">Payment settings</h2>
          <div className="grid sm:grid-cols-3 gap-3 my-3">
            {Object.entries({ recruitmentPaymentsEnabled: 'Recruitment payments', paidScreeningEnabled: 'Paid screening', pauseNewPayments: 'Pause new payments' }).map(([key, label]) =>
              <div className="bg-slate-950 rounded-lg p-3 text-sm" key={key}>{label}
                <strong className="block mt-1">{typeof controls[key] !== 'boolean' ? 'Unknown' : controls[key] ? 'On' : 'Off'}</strong>
              </div>)}
          </div>
          <p className="text-xs text-slate-400">These launch settings do not verify Razorpay checkout or webhook delivery.</p>
        </section>}
        {costMonitor?.snapshot && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-400" /> AI Usage &amp; Unit Economics (Last {costMonitor.snapshot.windowDays} Days)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-lg">
                <div className="text-slate-400">AI Requests</div>
                <div className="text-lg font-bold">{costMonitor.snapshot.totals.requests}</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg">
                <div className="text-slate-400">Total Tokens</div>
                <div className="text-lg font-bold">{costMonitor.snapshot.totals.totalTokens}</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg">
                <div className="text-slate-400">Cache Hits</div>
                <div className="text-lg font-bold text-teal-300">{costMonitor.snapshot.totals.cacheHits}</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg">
                <div className="text-slate-400">Cash AI Spend</div>
                <div className="text-lg font-bold">${costMonitor.snapshot.costBreakdown.actualCashExpenditureUsd}</div>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg">
                <div className="text-slate-400">Est. Paid Replacement</div>
                <div className="text-lg font-bold">${costMonitor.snapshot.costBreakdown.estimatedPaidTierReplacementUsd}</div>
              </div>
            </div>
          </div>
        )}

        {config && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-teal-300" /> Membership &amp; campaigns
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              {[
                ['membership', 'enabled', 'Recruiter seat membership'],
                ['recruiterCampaigns', 'challengeEnabled', 'Can You Beat Workezzy?'],
                ['recruiterCampaigns', 'fiveCvTrialEnabled', '5-CV Introductory Trial'],
                ['candidateCampaign', 'enabled', 'Is Your Resume Job-Ready?'],
                ['candidateProducts', 'upgradeEnabled', 'Resume Pro upgrade offer'],
                ['partnerProgram', 'enabled', 'Partner Attribution Program'],
              ].map(([sec, key, label]) => {
                const val = Boolean(config?.[sec]?.[key]);
                return (
                  <label key={`${sec}.${key}`} className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-lg cursor-pointer">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={val}
                      disabled={busy || typeof config?.[sec]?.[key] !== 'boolean'}
                      onChange={(e) => toggleFlag(sec, key, e.target.checked, label)}
                      className="h-4 w-4 accent-teal-500"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}
        <PartnerReview />
      </div>
    </div>
  );
};

type PartnerRow = {
  _id: string; organizationName?: string; collegeName?: string;
  referralCode: string; category: string; status: string;
};

function PartnerReview() {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<PartnerRow[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/growth/partners/admin/list', { params: { page } }).then(({ data }) => {
      if (!active) return;
      if (!Array.isArray(data.partners)) throw new Error();
      setRows(data.partners);
      setMore(data.hasMore);
    }).catch(() => {
      if (active) setError('Unable to load partners.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page]);

  async function review(row: PartnerRow, status: string) {
    if (!window.confirm(`Change partner ${row.referralCode} to ${status}?`)) return;
    setSaving(true);
    try {
      const { data } = await api.patch('/growth/partners/admin/' + row._id + '/approve', { status });
      if (data.partner?.status !== status) throw new Error();
      setRows(prev => prev.map(item => item._id === row._id ? { ...item, status } : item));
    } catch {
      setError('Could not confirm the status change. Refresh before retrying.');
    } finally { setSaving(false); }
  }

  return <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4 text-sm">
    <h2 className="text-lg font-semibold">Partner management</h2>
    {error ? <p role="alert" className="text-amber-300">{error} <button className="underline" onClick={() => window.location.reload()}>Refresh</button></p>
      : loading ? <p>Loading partners…</p> : <>
        {!rows.length && <p>No partner registrations yet.</p>}
        {rows.map(row => <div key={row._id} className="flex flex-wrap justify-between gap-3 border-t border-slate-700 pt-3">
          <div className="break-all">{row.organizationName || row.collegeName || row.category.replace('_', ' ')}
            <p className="text-slate-300">{row.referralCode} · {row.status}</p>
          </div>
          <div className="flex gap-4 text-teal-300">
            {row.status !== 'approved' && <button disabled={saving} onClick={() => review(row, 'approved')}>Approve</button>}
            {row.status === 'pending' && <button disabled={saving} onClick={() => review(row, 'rejected')}>Reject</button>}
            {row.status === 'approved' && <button disabled={saving} onClick={() => review(row, 'suspended')}>Suspend</button>}
          </div>
        </div>)}
        <div className="flex gap-4">
          {page > 1 && <button disabled={saving} onClick={() => setPage(page - 1)}>Previous</button>}
          {more && <button disabled={saving} onClick={() => setPage(page + 1)}>Next</button>}
        </div>
      </>}
  </section>;
}
