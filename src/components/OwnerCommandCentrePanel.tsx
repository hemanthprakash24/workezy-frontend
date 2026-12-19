import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { osApi } from '../api/osApi';
import {
  Briefcase,
  IndianRupee,
  GitBranch,
  Users,
  Building2,
  Bell,
  Target,
  TrendingUp,
} from 'lucide-react';

const formatINR = (val: any) => `₹${Number(val || 0).toLocaleString('en-IN')}`;

export const OwnerCommandCentrePanel: React.FC = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [cmd, setCmd] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async (p = period) => {
    setLoading(true);
    try {
      const res = await osApi.getCommandCentre({ period: p });
      setCmd(res.data);
    } catch {
      setCmd(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(period);
  }, [period]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-500 shadow-sm">
        Loading Business Command Centre...
      </div>
    );
  }
  if (!cmd) return null;

  const {
    businessOverview: biz,
    financialOverview: fin,
    pipelineGroups = [],
    recruiterPerformance = [],
    clientPerformance = [],
    actionCentre = [],
    permissions = {},
  } = cmd;

  return (
    <div className="space-y-6">
      {/* Period Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#4F46E5]" />
            {permissions.canViewFinance ? 'Owner Business Command Centre' : 'Recruitment Operations Overview'}
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Period: {cmd.period?.periodKey} · Connected live metrics across requirements, pipeline, team &amp; finance
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {(['monthly', 'quarterly', 'yearly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                period === p ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* A. Business Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5 text-[#4F46E5]" /> Business Overview
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            ['Active Requirements', biz.totalActiveRequirements],
            ['Open Positions', biz.totalOpenPositions],
            ['Positions Closed', biz.totalPositionsClosed],
            ['On Hold', biz.requirementsOnHold],
            ['Active Clients', biz.totalActiveClients],
            ['Active Recruiters', biz.totalActiveRecruiters],
            ['Unassigned Reqs', biz.unassignedRequirements],
            ['Zero Submissions', biz.requirementsWithoutSubmissions],
            ['Avg Req Age (Days)', biz.avgRequirementAgeDays],
            ['New in Period', biz.newRequirementsReceived],
            ['Fulfillment %', biz.fulfillmentPercent !== null ? `${biz.fulfillmentPercent}%` : '—'],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-lg font-bold text-[#0F172A]">{val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* B & C. Financial Overview (only visible when finance permission is authorized) */}
      {permissions.canViewFinance && fin && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5 text-emerald-600" /> Financial &amp; Revenue Target Overview
            </h3>
            <Link to="/agency/revenue" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              Manage Agreements, Invoices &amp; Collections →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              ['Potential Placement Fees', formatINR(fin.maxPotentialPlacementRevenue)],
              ['Expected Pipeline', formatINR(fin.expectedPipelineRevenue)],
              ['Earned Revenue', formatINR(fin.earnedRevenue)],
              ['Monthly / Period Target', formatINR(fin.monthlyRevenueTarget)],
              ['Target Achievement', fin.targetAchievementPercent !== null ? `${fin.targetAchievementPercent}%` : 'No Target'],
              ['Remaining Target', formatINR(fin.remainingRevenueTarget)],
              ['Invoices to Generate', fin.invoicesYetToGenerate],
              ['Invoices Not Sent', fin.invoicesGeneratedNotSent],
              ['Total Invoiced', formatINR(fin.totalInvoicedAmount)],
              ['Total Received', formatINR(fin.totalAmountReceived)],
              ['Outstanding Balance', formatINR(fin.totalOutstandingAmount)],
              ['Overdue Payments', formatINR(fin.overduePayments)],
              ['Expected Collections', formatINR(fin.expectedCollections)],
              ['Credit Notes / Adj.', formatINR(fin.creditNotesAdjustments)],
            ].map(([label, val]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => navigate('/agency/revenue')}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-left hover:border-indigo-300 transition"
              >
                <p className="text-[11px] font-medium text-slate-500">{label}</p>
                <p className="mt-1 text-base font-bold text-[#0F172A]">{val}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* G. Action Centre */}
      {actionCentre.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <Bell className="h-3.5 w-3.5 text-amber-600" /> Action Centre ({actionCentre.length} alerts)
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {actionCentre.map((alert: any) => (
              <Link
                key={alert.key}
                to={alert.to}
                className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-3.5 py-2.5 text-xs hover:border-indigo-300 transition"
              >
                <span className="font-medium text-slate-800">{alert.label}</span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                  {alert.count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* D. Recruitment Pipeline Overview (Grouped & Clickable) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <GitBranch className="h-3.5 w-3.5 text-[#4F46E5]" /> Recruitment Pipeline Snapshot
          </h3>
          <Link to="/agency/pipeline" className="text-xs font-semibold text-[#4F46E5] hover:underline">
            Open Full Pipeline →
          </Link>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {pipelineGroups.map((grp: any) => (
            <div key={grp.group} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">{grp.group}</span>
                <span className="text-[11px] font-bold text-[#4F46E5]">{grp.total}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((st: any) => (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => navigate(`/agency/pipeline?status=${encodeURIComponent(st.code)}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] hover:border-indigo-400 transition"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
                    <span className="text-slate-700">{st.displayName}</span>
                    <strong className="text-slate-900">{st.count}</strong>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* E & F. Recruiter & Client Performance Tables */}
      <div className="grid xl:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 overflow-x-auto">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#4F46E5]" /> Recruiter Performance
          </h3>
          <table className="w-full text-left text-xs">
            <thead className="text-[11px] text-slate-500 border-b border-slate-100">
              <tr>
                <th className="py-2 pr-3">Recruiter</th>
                <th className="py-2 pr-3">Reqs / Pos</th>
                <th className="py-2 pr-3">Sub / Int / Off / Join</th>
                {permissions.canViewFinance && <th className="py-2 text-right">Earned Fee</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recruiterPerformance.map((r: any) => (
                <tr key={r.recruiterId}>
                  <td className="py-2 pr-3 font-semibold text-slate-900">{r.fullName}</td>
                  <td className="py-2 pr-3 text-slate-600">{r.assignedRequirements} / {r.openPositionsAssigned}</td>
                  <td className="py-2 pr-3 text-slate-600">
                    {r.cvsSubmitted} / {r.interviewsScheduled + r.interviewsCompleted} / {r.offersReleased} / {r.candidatesOnboarded}
                  </td>
                  {permissions.canViewFinance && (
                    <td className="py-2 text-right font-semibold text-emerald-700">
                      {formatINR(r.revenueContribution)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 overflow-x-auto">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-[#8B5CF6]" /> Client Performance
          </h3>
          {clientPerformance.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No clients added yet.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2 pr-3">Client</th>
                  <th className="py-2 pr-3">Reqs / Pos</th>
                  <th className="py-2 pr-3">Int / Off / Join</th>
                  {permissions.canViewFinance && <th className="py-2 text-right">Earned / Outst.</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {clientPerformance.map((c: any) => (
                  <tr
                    key={c.clientId}
                    onClick={() => navigate(`/agency/client-dna?clientId=${c.clientId}`)}
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="py-2 pr-3 font-semibold text-[#4F46E5]">{c.clientName}</td>
                    <td className="py-2 pr-3 text-slate-600">{c.activeRequirements} / {c.openPositions}</td>
                    <td className="py-2 pr-3 text-slate-600">{c.interviews} / {c.offers} / {c.joinings}</td>
                    {permissions.canViewFinance && (
                      <td className="py-2 text-right font-semibold text-slate-900">
                        {formatINR(c.earnedRevenue)} / {formatINR(c.outstandingPayments)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
};
