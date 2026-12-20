import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HireSmartSidebar } from '../../components/HireSmartSidebar';
import { osApi } from '../../api/osApi';
import { agencyApi } from '../../api/agencyApi';
import { GitBranch, Filter, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

const PIPELINE_GROUP_ORDER = [
  'Screening',
  'Client Submission',
  'Interviews',
  'Offer Management',
  'Onboarding',
  'Closed and Other Outcomes',
] as const;

function groupStageName(semanticCategory: string, code?: string): string {
  const normalizedCode = String(code || '').toLowerCase();
  if (normalizedCode === 'client_shortlisted') return 'Client Submission';
  if (normalizedCode === 'offer_declined' || semanticCategory === 'offer_declined') {
    return 'Closed and Other Outcomes';
  }
  if (['new', 'screening', 'shortlisted'].includes(semanticCategory)) return 'Screening';
  if (['submitted'].includes(semanticCategory)) return 'Client Submission';
  if (['interview_pending', 'interview_scheduled', 'interview_in_progress', 'interview_passed'].includes(semanticCategory)) {
    return 'Interviews';
  }
  if (['final_selected', 'offered', 'offer_accepted'].includes(semanticCategory)) {
    return 'Offer Management';
  }
  if (['onboarding_pending', 'joined'].includes(semanticCategory)) return 'Onboarding';
  return 'Closed and Other Outcomes';
}

export const HiringPipelinePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [statuses, setStatuses] = useState<any[]>([]);
  const [countsByCode, setCountsByCode] = useState<Record<string, number>>({});
  const [records, setRecords] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [requirements, setRequirements] = useState<any[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>(searchParams.get('status') || '');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [clientFilter, setClientFilter] = useState<string>('');
  const [requirementFilter, setRequirementFilter] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [transitionTarget, setTransitionTarget] = useState<any>(null);
  const [nextStatusCode, setNextStatusCode] = useState('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [interviewRound, setInterviewRound] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [offeredCtcRupees, setOfferedCtcRupees] = useState('');
  const [saving, setSaving] = useState(false);

  const loadDashboard = async (overrides?: Partial<{ status: string; source: string; clientId: string; requirementId: string; start: string; end: string }>) => {
    const st = overrides?.status !== undefined ? overrides.status : selectedStatus;
    const src = overrides?.source !== undefined ? overrides.source : sourceFilter;
    const cid = overrides?.clientId !== undefined ? overrides.clientId : clientFilter;
    const rid = overrides?.requirementId !== undefined ? overrides.requirementId : requirementFilter;
    const sDate = overrides?.start !== undefined ? overrides.start : startDate;
    const eDate = overrides?.end !== undefined ? overrides.end : endDate;

    setLoading(true);
    setError(null);
    try {
      const res = await osApi.getPipelineDashboard({
        ...(st ? { statusCode: st } : {}),
        ...(src ? { sourceType: src } : {}),
        ...(cid ? { clientId: cid } : {}),
        ...(rid ? { requirementId: rid } : {}),
        ...(sDate ? { startDate: sDate } : {}),
        ...(eDate ? { endDate: eDate } : {}),
      });
      setStatuses(res.data.statuses || []);
      setCountsByCode(res.data.countsByCode || {});
      setRecords(res.data.records || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load hiring pipeline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    agencyApi.getClients().then((r) => setClients(r.data.clients || [])).catch(() => {});
    agencyApi.getRequirements().then((r) => setRequirements(r.data.requirements || [])).catch(() => {});
  }, []);

  const handleTransition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitionTarget || !nextStatusCode) return;
    setSaving(true);
    setError(null);
    try {
      await osApi.transitionStatus({
        requirementId: transitionTarget.requirementId,
        candidateAssociationId: transitionTarget.candidateAssociationId,
        sourceType: transitionTarget.sourceType,
        newStatusCode: nextStatusCode,
        reason: reason || undefined,
        notes: notes || undefined,
        ...(interviewRound ? { interviewRound } : {}),
        ...(interviewDate ? { interviewDate } : {}),
        ...(offeredCtcRupees ? { offeredCtcRupees: Number(offeredCtcRupees) } : {}),
      });
      setTransitionTarget(null);
      setReason('');
      setNotes('');
      setInterviewRound('');
      setInterviewDate('');
      setOfferedCtcRupees('');
      await loadDashboard();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Status transition failed.');
    } finally {
      setSaving(false);
    }
  };

  const grouped = new Map<string, any[]>();
  for (const title of PIPELINE_GROUP_ORDER) {
    grouped.set(title, []);
  }
  for (const s of statuses) {
    const g = groupStageName(s.semanticCategory, s.code);
    const list = grouped.get(g) || [];
    list.push(s);
    grouped.set(g, list);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-6">
        <HireSmartSidebar />
        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-[#4F46E5]" />
                Hiring Pipeline
              </h1>
              <p className="text-xs text-[#64748B] mt-0.5">
                Grouped recruitment stages across Talent Search, Applications, Private CVs &amp; Mailer.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadDashboard()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {/* Multi-Dimension Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm grid grid-cols-2 md:grid-cols-5 gap-2.5">
            <select
              value={clientFilter}
              onChange={(e) => {
                setClientFilter(e.target.value);
                loadDashboard({ clientId: e.target.value });
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="">All Clients</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.clientName}</option>)}
            </select>
            <select
              value={requirementFilter}
              onChange={(e) => {
                setRequirementFilter(e.target.value);
                loadDashboard({ requirementId: e.target.value });
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="">All Requirements</option>
              {requirements.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                loadDashboard({ source: e.target.value });
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="">All Sources</option>
              <option value="talent_search">Talent Search</option>
              <option value="job_application">Job Applications</option>
              <option value="private_cv">Private CVs</option>
              <option value="mailer_attachment">Mailer</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                loadDashboard({ start: e.target.value });
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                loadDashboard({ end: e.target.value });
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          {/* Grouped Status Sections (No Truncation) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setSelectedStatus('');
                  loadDashboard({ status: '' });
                }}
                className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  selectedStatus === '' ? 'border-[#4F46E5] bg-indigo-50 text-[#4F46E5]' : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                All Active Stages ({Object.values(countsByCode).reduce((a, b) => a + b, 0)})
              </button>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
              {Array.from(grouped.entries()).map(([groupTitle, groupItems]) => {
                const groupCount = groupItems.reduce(
                  (acc, item) => acc + (countsByCode[item.code] || 0),
                  0
                );
                return (
                  <div key={groupTitle} className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {groupTitle}
                      </h2>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {groupCount}
                      </span>
                    </div>
                    {groupItems.length === 0 ? (
                      <p className="text-xs text-slate-400">No stages configured.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {groupItems.map((s) => (
                          <button
                            key={s.code}
                            type="button"
                            onClick={() => {
                              setSelectedStatus(s.code);
                              loadDashboard({ status: s.code });
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                              selectedStatus === s.code
                                ? 'border-[#4F46E5] bg-indigo-50 shadow-sm'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                            }`}
                          >
                            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color || '#4F46E5' }} />
                            <span className="font-semibold text-slate-700">{s.displayName}</span>
                            <span className="rounded bg-white px-1.5 py-0.5 font-bold text-slate-900 border border-slate-200">
                              {countsByCode[s.code] || 0}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pipeline Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-[#4F46E5]" />
                {selectedStatus ? `Filtered Stage: ${selectedStatus}` : 'All Authorized Pipeline Records'} ({records.length})
              </span>
            </div>
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading pipeline records...</div>
            ) : records.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No candidate pipeline transitions recorded for the selected filters yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Association ID</th>
                      <th className="px-4 py-2.5">Source</th>
                      <th className="px-4 py-2.5">Current Stage</th>
                      <th className="px-4 py-2.5">Semantic Category</th>
                      <th className="px-4 py-2.5">Updated</th>
                      <th className="px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {records.map((rec) => (
                      <tr key={`${rec.requirementId}-${rec.candidateAssociationId}`} className="hover:bg-slate-50/70">
                        <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                          {String(rec.candidateAssociationId).slice(-8)}
                        </td>
                        <td className="px-4 py-2.5 capitalize text-slate-600">
                          {String(rec.sourceType).replace('_', ' ')}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">{rec.currentStatusCode}</td>
                        <td className="px-4 py-2.5 text-slate-600">{rec.semanticCategory}</td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {rec.updatedAt ? new Date(rec.updatedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setTransitionTarget(rec);
                              setNextStatusCode(rec.currentStatusCode);
                            }}
                            className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#4F46E5] hover:bg-indigo-100"
                          >
                            Update Stage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {transitionTarget && (
            <form onSubmit={handleTransition} className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#4F46E5]" /> Update Candidate Stage
                </h2>
                <button type="button" onClick={() => setTransitionTarget(null)} className="text-xs text-slate-500 hover:text-slate-700">
                  Cancel
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Next Status</label>
                  <select
                    value={nextStatusCode}
                    onChange={(e) => setNextStatusCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  >
                    {statuses.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Reason (if rejecting / holding)</label>
                  <input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional or required by stage"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Internal Notes</label>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Private recruiter note"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Interview Round</label>
                  <input
                    value={interviewRound}
                    onChange={(e) => setInterviewRound(e.target.value)}
                    placeholder="e.g. L1 Technical"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Interview Date</label>
                  <input
                    type="datetime-local"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Offered Annual CTC (₹)</label>
                  <input
                    type="number"
                    value={offeredCtcRupees}
                    onChange={(e) => setOfferedCtcRupees(e.target.value)}
                    placeholder="e.g. 1200000"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Transition'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
