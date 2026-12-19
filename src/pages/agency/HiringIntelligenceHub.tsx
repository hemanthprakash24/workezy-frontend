import React, { useEffect, useState } from 'react';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { OrganizationPanel } from '../../components/OrganizationPanel';
import { osApi } from '../../api/osApi';
import { agencyApi } from '../../api/agencyApi';
import { BarChart3, Mail, Target, Dna, IndianRupee, Users, AlertCircle } from 'lucide-react';

interface HubProps {
  mode: 'outcomes' | 'client-dna' | 'revenue' | 'feasibility' | 'mailer' | 'team';
}

export const HiringIntelligenceHub: React.FC<HubProps> = ({ mode }) => {
  const [data, setData] = useState<any>(null);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    if (mode === 'outcomes') {
      setLoading(true);
      osApi.getHiringOutcomes()
        .then((r: any) => setData(r.data))
        .catch((e: any) => setError(e?.response?.data?.message || 'Unable to load hiring outcomes.'))
        .finally(() => setLoading(false));
    } else if (mode === 'revenue') {
      setLoading(true);
      osApi.getRevenueSummary()
        .then((r: any) => setData(r.data))
        .catch((e: any) => setError(e?.response?.data?.message || 'Finance permission required to view revenue intelligence.'))
        .finally(() => setLoading(false));
    } else if (mode === 'feasibility' || mode === 'mailer') {
      agencyApi.getRequirements().then((r) => {
        const list = r.data.requirements || [];
        setRequirements(list);
        if (list[0]?._id) setSelectedId(list[0]._id);
      }).catch(() => {});
    } else if (mode === 'client-dna') {
      agencyApi.getClients().then((r) => {
        const list = r.data.clients || [];
        setClients(list);
        if (list[0]?._id) setSelectedId(list[0]._id);
      }).catch(() => {});
    }
  }, [mode]);

  const runSelection = async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === 'feasibility') {
        const res = await osApi.analyzeFeasibility(id);
        setData(res.data.snapshot);
      } else if (mode === 'mailer') {
        const [refRes, msgRes] = await Promise.all([
          osApi.getMailerForwarding(id),
          osApi.getMailerMessages(id),
        ]);
        setData({ forwarding: refRes.data, messages: msgRes.data.messages || [] });
      } else if (mode === 'client-dna') {
        const res = await osApi.getClientHiringDna(id);
        setData(res.data.dna);
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  const titles: Record<HubProps['mode'], { title: string; subtitle: string; icon: React.ReactNode }> = {
    outcomes: { title: 'Hiring Outcome Intelligence', subtitle: 'Conversion funnels, source effectiveness & rejection analytics.', icon: <BarChart3 className="h-5 w-5 text-[#4F46E5]" /> },
    'client-dna': { title: 'Client Hiring DNA', subtitle: 'Evidence-backed client patterns requiring explicit manager approval.', icon: <Dna className="h-5 w-5 text-[#8B5CF6]" /> },
    revenue: { title: 'Agency Revenue Intelligence', subtitle: 'Contractual placement fees separated into potential, earned, invoiced & collected.', icon: <IndianRupee className="h-5 w-5 text-emerald-600" /> },
    feasibility: { title: 'Requirement Feasibility Intelligence', subtitle: 'Deterministic internal pool funnel, constraint deltas & recommendations.', icon: <Target className="h-5 w-5 text-[#2563EB]" /> },
    mailer: { title: 'Mailer Intelligence', subtitle: 'Requirement-specific forwarding & attachment screening (ingress controlled by feature flag).', icon: <Mail className="h-5 w-5 text-[#4F46E5]" /> },
    team: { title: 'Organization & Team Management', subtitle: 'Manage seats, recruiter roles, invitations & organization verification.', icon: <Users className="h-5 w-5 text-[#4F46E5]" /> },
  };

  const meta = titles[mode];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />
        <main className="flex-1 min-w-0 space-y-6">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
              {meta.icon} {meta.title}
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">{meta.subtitle}</p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {mode === 'team' && <OrganizationPanel />}

          {(mode === 'feasibility' || mode === 'mailer' || mode === 'client-dna') && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center gap-3">
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="flex-1 min-w-[220px] rounded-xl border border-slate-200 px-3 py-2 text-xs"
              >
                <option value="">Select {mode === 'client-dna' ? 'Client' : 'Requirement'}</option>
                {(mode === 'client-dna' ? clients : requirements).map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.title || item.clientName}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedId || loading}
                onClick={() => runSelection(selectedId)}
                className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Analyzing...' : mode === 'feasibility' ? 'Analyze Pool' : mode === 'mailer' ? 'Load Forwarding Ref' : 'Inspect DNA'}
              </button>
            </div>
          )}

          {mode === 'outcomes' && data && (
            <div className="grid sm:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Distinct Associations</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{data.totalDistinctAssociations}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Shortlist Rate</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{data.conversionRates?.screeningToShortlist ?? 0}%</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Interview → Offer</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{data.conversionRates?.interviewToOffer ?? 0}%</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold text-slate-500">Offer → Joining</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{data.conversionRates?.offerToJoining ?? 0}%</p>
              </div>
            </div>
          )}

          {mode === 'revenue' && data && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  ['Potential Fees', data.potentialPlacementFees],
                  ['Expected Pipeline', data.expectedRevenuePipeline],
                  ['Earned Fees', data.earnedPlacementFees],
                  ['Invoiced', data.invoicedRevenue],
                  ['Outstanding', data.outstandingCollections],
                  ['Collected', data.actualCollectedRevenue],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-[11px] font-semibold text-slate-500">{label}</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">₹{Number(val || 0).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                {data.forecastNote}
              </div>
            </div>
          )}

          {mode === 'feasibility' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <p className="text-xs text-slate-500">{data.scopeNote}</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {(data.funnel || []).map((f: any) => (
                  <div key={f.stage} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold text-slate-600">{f.label}</p>
                    <p className="text-lg font-bold text-slate-900 mt-0.5">{f.count}</p>
                    {f.unknownCount > 0 && <p className="text-[10px] text-amber-600">{f.unknownCount} unknown/unconfirmed</p>}
                  </div>
                ))}
              </div>
              {(data.recommendations || []).length > 0 && (
                <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                  {data.recommendations.map((r: string, idx: number) => <li key={idx}>{r}</li>)}
                </ul>
              )}
            </div>
          )}

          {mode === 'mailer' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-slate-900">Requirement Forwarding Address</p>
                  <p className="font-mono text-xs text-[#4F46E5] mt-1">{data.forwarding?.forwardingAddress}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  data.forwarding?.ingressEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {data.forwarding?.ingressEnabled ? 'Live Ingress Active' : 'Coming Soon · Pending Inbound Transport & AV Verification'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                7-day raw email quarantine retention. Forwarded resumes remain strictly private to your organization.
              </p>
            </div>
          )}

          {mode === 'client-dna' && data && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <p className="text-xs font-bold text-slate-900">Suggested Hiring Rules ({data.suggestedRules?.length || 0})</p>
              {(data.suggestedRules || []).length === 0 ? (
                <p className="text-xs text-slate-500">Insufficient repeated requirements for this client yet.</p>
              ) : (
                <div className="space-y-2">
                  {data.suggestedRules.map((rule: any) => (
                    <div key={rule.ruleId} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{rule.label}</p>
                        <p className="text-[11px] text-slate-500">Evidence: {rule.evidenceCount} requirements · Status: {rule.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => osApi.reviewClientDnaRule(selectedId, rule.ruleId, 'approved').then((r: any) => setData(r.data.dna))}
                          className="rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => osApi.reviewClientDnaRule(selectedId, rule.ruleId, 'rejected').then((r: any) => setData(r.data.dna))}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
