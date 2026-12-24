import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart3, Cpu, Settings2, IndianRupee } from 'lucide-react';

export const GrowthCommandCentrePage: React.FC = () => {
  const [commandCentre, setCommandCentre] = useState<any>(null);
  const [costMonitor, setCostMonitor] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    api.get('/growth/partners/admin/command-centre').then((r) => setCommandCentre(r.data)).catch(() => undefined);
    api.get('/growth/admin/cost-monitor').then((r) => setCostMonitor(r.data)).catch(() => undefined);
    api.get('/growth/admin/config').then((r) => setConfig(r.data.growthConfig)).catch(() => undefined);
  }, []);

  const toggleFlag = async (section: string, key: string, value: boolean) => {
    try {
      const res = await api.patch('/growth/admin/config', {
        growthConfig: { [section]: { [key]: value } },
      });
      setConfig(res.data.growthConfig);
      setStatusMsg(`Updated ${section}.${key} = ${String(value)}`);
    } catch (err: any) {
      setStatusMsg(err?.response?.data?.message || 'Failed to update setting.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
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
              <Settings2 className="w-5 h-5 text-teal-300" /> Feature Flags &amp; Commercial Controls
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              {[
                ['membership', 'enabled', 'Recruiter Seat Membership (₹449/seat)'],
                ['recruiterCampaigns', 'challengeEnabled', 'Can You Beat Workezzy?'],
                ['recruiterCampaigns', 'fiveCvTrialEnabled', '5-CV Introductory Trial'],
                ['candidateCampaign', 'enabled', 'Is Your Resume Job-Ready?'],
                ['candidateProducts', 'upgradeEnabled', '₹199 → ₹699 Upgrade Offer'],
                ['partnerProgram', 'enabled', 'Partner Attribution Program'],
              ].map(([sec, key, label]) => {
                const val = Boolean(config?.[sec]?.[key]);
                return (
                  <label key={`${sec}.${key}`} className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-lg cursor-pointer">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={(e) => toggleFlag(sec, key, e.target.checked)}
                      className="h-4 w-4 accent-teal-500"
                    />
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
