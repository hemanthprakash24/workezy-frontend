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
    void load(period);
  }, [period]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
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

  const funnelGroups = pipelineGroups.filter(
    (g: any) => !g.isOutcome && g.group !== 'Closed and Other Outcomes' && g.group !== 'Closed & Other Outcomes'
  );
  const outcomeGroups = pipelineGroups.filter(
    (g: any) => g.isOutcome || g.group === 'Closed and Other Outcomes' || g.group === 'Closed & Other Outcomes'
  );
  const maxFunnelTotal = Math.max(
    1,
    ...funnelGroups.map((g: any) => Number(g.total || 0))
  );

  const targetPct =
    fin && fin.targetAchievementPercent !== null && fin.targetAchievementPercent !== undefined
      ? Math.min(100, Math.max(0, Number(fin.targetAchievementPercent)))
      : 0;

  return (
    <div className="space-y-6">
      {/* Period Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#4F46E5]" />
            {permissions.canViewFinance
              ? 'Business Command Centre'
              : 'Recruitment Operations Overview'}
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Period: <span className="font-semibold text-slate-700">{cmd.period?.periodKey}</span> · Live metrics across requirements, pipeline, team &amp; finance
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {(['monthly', 'quarterly', 'yearly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                period === p
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* A. Business Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[#4F46E5]" /> A. Business Overview
          </h3>
          <Link
            to="/agency?tab=requirements"
            className="text-xs font-semibold text-[#4F46E5] hover:underline"
          >
            View Requirements →
          </Link>
        </div>

        {/* Primary 6 Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            ['Active Requirements', biz.totalActiveRequirements],
            ['Open Positions', biz.totalOpenPositions],
            ['Positions Closed', biz.totalPositionsClosed],
            ['Active Clients', biz.totalActiveClients],
            ['Active Recruiters', biz.totalActiveRecruiters],
            [
              'Fulfillment Rate',
              biz.fulfillmentPercent !== null ? `${biz.fulfillmentPercent}%` : '—',
            ],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
            >
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1.5 text-2xl font-extrabold text-[#0F172A]">{val}</p>
            </div>
          ))}
        </div>

        {/* Operational Indicators */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            ['On Hold', biz.requirementsOnHold],
            ['Unassigned Reqs', biz.unassignedRequirements],
            ['Zero Submissions', biz.requirementsWithoutSubmissions],
            ['Avg Req Age', `${biz.avgRequirementAgeDays ?? 0}d`],
            ['New in Period', biz.newRequirementsReceived],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
            >
              <span className="text-slate-500">{label}:</span>
              <strong className="text-slate-900">{val}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* B. Financial Overview (Authorized Roles Only) */}
      {permissions.canViewFinance && fin && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5 text-emerald-600" /> B. Financial Overview
            </h3>
            <Link
              to="/agency/revenue"
              className="text-xs font-semibold text-[#4F46E5] hover:underline"
            >
              Manage Agreements, Invoices &amp; Collections →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              [
                'Potential Placement Revenue',
                formatINR(fin.maxPotentialPlacementRevenue),
                'text-slate-900',
              ],
              ['Earned Revenue', formatINR(fin.earnedRevenue), 'text-indigo-700'],
              ['Amount Received', formatINR(fin.totalAmountReceived), 'text-emerald-700'],
              ['Outstanding Payments', formatINR(fin.totalOutstandingAmount), 'text-amber-700'],
            ].map(([label, val, color]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => navigate('/agency/revenue')}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left hover:border-indigo-300 transition"
              >
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className={`mt-1.5 text-xl font-extrabold ${color}`}>{val}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2.5">
            {[
              ['Expected Pipeline', formatINR(fin.expectedPipelineRevenue)],
              ['Invoices to Generate', fin.invoicesYetToGenerate],
              ['Invoices Not Sent', fin.invoicesGeneratedNotSent],
              ['Total Invoiced', formatINR(fin.totalInvoicedAmount)],
              ['Overdue Payments', formatINR(fin.overduePayments)],
              ['Expected Collections', formatINR(fin.expectedCollections)],
              ['Credit Notes / Adj.', formatINR(fin.creditNotesAdjustments)],
            ].map(([label, val]) => (
              <button
                key={String(label)}
                type="button"
                onClick={() => navigate('/agency/revenue')}
                className="rounded-xl border border-slate-100 bg-white p-3 text-left hover:border-indigo-300 transition"
              >
                <p className="text-[11px] font-medium text-slate-500">{label}</p>
                <p className="mt-1 text-sm font-bold text-[#0F172A]">{val}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* C. Revenue & Collection Targets */}
      {permissions.canViewFinance && fin && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-[#4F46E5]" /> C. Revenue &amp; Collection Target
            </h3>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-[#4F46E5]">
              {fin.targetAchievementPercent !== null ? `${fin.targetAchievementPercent}% achieved` : 'No target configured'}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-lg font-extrabold text-[#0F172A]">
              {formatINR(fin.earnedRevenue)}{' '}
              <span className="text-sm font-medium text-slate-500">
                / {formatINR(fin.monthlyRevenueTarget)}
              </span>
            </div>
            <div className="text-xs font-medium text-slate-600">
              Remaining target: <strong>{formatINR(fin.remainingRevenueTarget)}</strong>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#4F46E5] transition-all"
              style={{ width: `${targetPct}%` }}
            />
          </div>
        </section>
      )}

      {/* D. Action Centre */}
      <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
          <Bell className="h-3.5 w-3.5 text-amber-600" /> D. Action Centre ({actionCentre.length} alert{actionCentre.length === 1 ? '' : 's'})
        </h3>
        {actionCentre.length === 0 ? (
          <p className="text-xs text-slate-600">
            No pending operational alerts for this period.
          </p>
        ) : (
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
        )}
      </section>

      {/* E. Recruitment Funnel & Clickable Pipeline Snapshot */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <GitBranch className="h-3.5 w-3.5 text-[#4F46E5]" /> E. Recruitment Funnel &amp; Pipeline Snapshot
          </h3>
          <Link to="/agency/pipeline" className="text-xs font-semibold text-[#4F46E5] hover:underline">
            Open Full Pipeline →
          </Link>
        </div>

        {/* Compact Successful Recruitment Funnel Bars */}
        <div className="space-y-2.5">
          {funnelGroups.map((grp: any) => {
            const widthPct = Math.round((Number(grp.total || 0) / maxFunnelTotal) * 100);
            return (
              <div key={grp.group} className="grid grid-cols-[150px_1fr_44px] sm:grid-cols-[180px_1fr_44px] items-center gap-3 text-xs">
                <span className="font-semibold text-slate-700">{grp.group}</span>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${Math.max(grp.total > 0 ? 4 : 0, widthPct)}%` }}
                  />
                </div>
                <span className="text-right font-bold text-slate-900">{grp.total}</span>
              </div>
            );
          })}
        </div>

        {/* Unsuccessful / Closed Outcomes Separated from Funnel */}
        {outcomeGroups.length > 0 && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-900">
                Closed &amp; Unsuccessful Outcomes
              </span>
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                {outcomeGroups.reduce((acc: number, g: any) => acc + Number(g.total || 0), 0)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {outcomeGroups.flatMap((g: any) => g.items || []).map((st: any) => (
                <button
                  key={st.code}
                  type="button"
                  onClick={() => navigate(`/agency/pipeline?status=${encodeURIComponent(st.code)}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs hover:border-rose-400 transition"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
                  <span className="text-slate-700">{st.displayName}</span>
                  <strong className="text-slate-900">{st.count}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Clickable Stage Chips */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
          {pipelineGroups.map((grp: any) => (
            <div key={grp.group} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">{grp.group}</span>
                <span className="text-xs font-bold text-[#4F46E5]">{grp.total}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((st: any) => (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => navigate(`/agency/pipeline?status=${encodeURIComponent(st.code)}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs hover:border-indigo-400 transition"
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

      {/* F. Recruiter & Client Performance Tables */}
      <div className="grid xl:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 overflow-x-auto">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#4F46E5]" /> F. Recruiter Performance
          </h3>
          {recruiterPerformance.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No recruiter activity recorded yet.</p>
          ) : (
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
                    <td className="py-2 pr-3 text-slate-600">
                      {r.assignedRequirements} / {r.openPositionsAssigned}
                    </td>
                    <td className="py-2 pr-3 text-slate-600">
                      {r.cvsSubmitted} / {r.interviewsScheduled + r.interviewsCompleted} /{' '}
                      {r.offersReleased} / {r.candidatesOnboarded}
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
          )}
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
                    <td className="py-2 pr-3 text-slate-600">
                      {c.activeRequirements} / {c.openPositions}
                    </td>
                    <td className="py-2 pr-3 text-slate-600">
                      {c.interviews} / {c.offers} / {c.joinings}
                    </td>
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
